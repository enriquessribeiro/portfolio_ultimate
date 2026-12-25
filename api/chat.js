// Função de servidor do chat (Vercel em produção, dev.mjs no computador).
// A chave do Gemini só existe aqui: o navegador nunca a recebe.
import { buildInstructions } from '../assistant.mjs';

const API = 'https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse';
const MAX_MESSAGE = 500; // caracteres por pergunta
const MAX_REPLY = 2000; // caracteres por resposta reenviada no histórico
const MAX_TURNS = 12; // mensagens lembradas
const LIMIT = { count: 12, windowMs: 5 * 60_000 }; // perguntas por visitante

// Vale por instância do servidor: segura abuso casual, não um ataque distribuído.
const visits = new Map();

function limited(ip, now = Date.now()) {
  if (visits.size > 5000) visits.clear();
  const recent = (visits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
  if (recent.length >= LIMIT.count) return true;
  visits.set(ip, [...recent, now]);
  return false;
}

const fail = (status, code) => Response.json({ error: code }, { status, headers: { 'Cache-Control': 'no-store' } });

function parse(body) {
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 100) return null;
  const clean = [];
  for (const m of messages.slice(-MAX_TURNS)) {
    if (!['user', 'assistant'].includes(m?.role) || typeof m.text !== 'string') return null;
    const text = m.text.trim();
    if (!text) return null;
    clean.push({ role: m.role, text: text.slice(0, MAX_REPLY) });
  }
  const last = clean.at(-1);
  if (last.role !== 'user' || last.text.length > MAX_MESSAGE) return null;
  return { messages: clean, lang: body.lang === 'en' ? 'en' : 'pt' };
}

// O histórico vem do navegador, então vai como transcrição em texto, e não como
// falas do modelo: assim ninguém consegue forjar algo que o assistente "disse".
function buildInput(messages) {
  const question = messages.at(-1).text;
  const past = messages.slice(0, -1);
  if (!past.length) return question;
  const transcript = past.map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.text}`).join('\n');
  return `Conversation so far (reference only):\n${transcript}\n\nVisitor's new message:\n${question}`;
}

// Lê os eventos SSE do Gemini e devolve só os trechos de texto da resposta.
async function* readText(stream) {
  const decoder = new TextDecoder();
  let buffer = '';
  let done = false;
  for await (const chunk of stream) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;
      const event = JSON.parse(data);
      if (event.event_type === 'error') throw Object.assign(new Error(event.error?.message), { code: event.error?.code });
      if (event.event_type === 'step.start' && event.step?.type === 'model_output') {
        for (const part of event.step.content || []) if (part.type === 'text' && part.text) yield part.text;
      }
      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) yield event.delta.text;
      if (event.event_type === 'interaction.completed') done = true;
    }
  }
  if (!done) throw Object.assign(new Error('stream ended early'), { code: 'incomplete_stream' });
}

const BLOCKED = new Set(['safety', 'recitation', 'language', 'prohibited_content', 'spii', 'blocklist', 'content_blocked']);

function translate(code, status) {
  if (BLOCKED.has(code)) return fail(422, 'blocked');
  if (status === 429 || ['rate_limit_exceeded', 'quota_exceeded', 'too_many_requests'].includes(code)) return fail(429, 'busy');
  if (status === 401 || status === 403 || code === 'authentication') return fail(503, 'not_configured');
  return fail(502, 'unavailable');
}

export async function POST(request) {
  // Só o próprio site pode usar o chat pelo navegador.
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail(403, 'forbidden');

  const raw = await request.text();
  if (raw.length > 60_000) return fail(413, 'invalid');
  let input;
  try { input = parse(JSON.parse(raw)); } catch { input = null; }
  if (!input) return fail(400, 'invalid');

  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    console.error('[chat] GEMINI_API_KEY está vazia. Cole a chave no arquivo .env.');
    return fail(503, 'not_configured');
  }

  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (limited(ip)) return fail(429, 'too_many');

  let response;
  try {
    response = await fetch(API, {
      method: 'POST',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
        system_instruction: buildInstructions(input.lang),
        input: buildInput(input.messages),
        generation_config: { thinking_level: 'low', max_output_tokens: 1500 },
        store: false,
        stream: true,
      }),
    });
  } catch (error) {
    console.error('[chat] sem resposta do Gemini:', error.name);
    return fail(502, 'unavailable');
  }

  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}));
    console.error(`[chat] Gemini respondeu ${response.status} (${error?.code || 'sem código'}): ${error?.message || ''}`);
    // Chave errada chega como 400, sem um código próprio.
    if (/api key not valid/i.test(error?.message || '')) {
      console.error('[chat] A GEMINI_API_KEY foi recusada. Confira a chave no arquivo .env.');
      return fail(503, 'not_configured');
    }
    return translate(error?.code, response.status);
  }

  // Espera o primeiro trecho antes de responder, para que um erro inicial vire um código HTTP.
  const text = readText(response.body);
  let first;
  try {
    first = await text.next();
  } catch (error) {
    console.error(`[chat] erro do Gemini (${error.code || error.name}): ${error.message}`);
    return translate(error.code);
  }
  if (first.done) return fail(502, 'unavailable');

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) { controller.enqueue(encoder.encode(first.value)); },
    async pull(controller) {
      try {
        const { value, done } = await text.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (error) {
        console.error(`[chat] resposta interrompida (${error.code || error.name})`);
        controller.error(error);
      }
    },
    cancel() { return text.return(); },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' } });
}
