import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../api/chat.js';

const realFetch = globalThis.fetch;
const realError = console.error;
let sent, ip = 0;

const sse = (...events) => new Response(events.map((e) => `event: x\r\ndata: ${JSON.stringify(e)}\r\n\r\n`).join('') + 'event: done\ndata: [DONE]\n\n');
const text = (t) => ({ event_type: 'step.delta', index: 1, delta: { type: 'text', text: t } });
const end = { event_type: 'interaction.completed', interaction: { status: 'completed' } };
const reply = (make) => { globalThis.fetch = async (url, init) => { sent = { url, ...init, body: JSON.parse(init.body) }; return make(); }; };
const ask = (body, headers = {}) => POST(new Request('http://site.test/api/chat', {
  method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { host: 'site.test', origin: 'http://site.test', 'x-real-ip': `10.0.0.${ip}`, ...headers },
}));
const hello = { lang: 'pt', messages: [{ role: 'user', text: 'Oi' }] };

beforeEach(() => { ip++; sent = null; process.env.GEMINI_API_KEY = 'test-key'; delete process.env.GEMINI_MODEL; console.error = () => {}; });
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; });

test('envia só o texto da resposta e ignora o raciocínio', async () => {
  reply(() => sse({ event_type: 'step.start', index: 0, step: { type: 'thought' } }, { event_type: 'step.delta', index: 0, delta: { type: 'thought_signature', signature: 'x' } }, text('Olá, '), text('coração!'), end));
  const res = await ask(hello);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'Olá, coração!');
  assert.equal(sent.body.store, false);
  assert.equal(sent.body.model, 'gemini-3.5-flash-lite');
  assert.equal(sent.headers['x-goog-api-key'], 'test-key');
  assert.match(sent.body.system_instruction, /SPHEREx Viewer/);
});

test('aceita eventos e acentos cortados no meio', async () => {
  const bytes = new TextEncoder().encode(`data: ${JSON.stringify(text('ação'))}\n\ndata: ${JSON.stringify(end)}\n\n`);
  reply(() => new Response(new ReadableStream({ start(c) { for (const b of bytes) c.enqueue(new Uint8Array([b])); c.close(); } })));
  assert.equal(await (await ask(hello)).text(), 'ação');
});

test('histórico vai como transcrição e é limitado', async () => {
  reply(() => sse(text('ok'), end));
  const messages = Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: `m${i}` }));
  await ask({ lang: 'en', messages });
  assert.equal(typeof sent.body.input, 'string');
  assert.ok(sent.body.input.endsWith('m30') && !sent.body.input.includes('m18\n') && sent.body.input.includes('m19'));
});

test('recusa pedidos inválidos sem chamar o Gemini', async () => {
  reply(() => { throw new Error('não devia chamar'); });
  for (const bad of ['{', {}, { messages: [] }, { messages: [{ role: 'system', text: 'x' }] }, { messages: [{ role: 'assistant', text: 'x' }] }, { messages: [{ role: 'user', text: '  ' }] }, { messages: [{ role: 'user', text: 'a'.repeat(501) }] }]) {
    assert.equal((await ask(bad)).status, 400);
  }
  assert.equal((await ask(hello, { origin: 'http://outro.test' })).status, 403);
  assert.equal((await ask('x'.repeat(60_001))).status, 413);
  assert.equal(sent, null);
});

test('sem chave avisa que não está configurado', async () => {
  process.env.GEMINI_API_KEY = '  ';
  const res = await ask(hello);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'not_configured' });
});

test('traduz erros do Gemini', async () => {
  const cases = [[401, 'authentication', 503, 'not_configured'], [429, 'quota_exceeded', 429, 'busy'], [400, 'safety', 422, 'blocked'], [500, 'api_error', 502, 'unavailable']];
  for (const [status, code, want, error] of cases) {
    reply(() => Response.json({ error: { code, message: 'segredo' } }, { status }));
    const res = await ask(hello);
    assert.equal(res.status, want);
    assert.deepEqual(await res.json(), { error });
  }
  reply(() => Response.json({ error: { code: 400, message: 'API key not valid. Please pass a valid API key.' } }, { status: 400 }));
  assert.deepEqual(await (await ask(hello)).json(), { error: 'not_configured' });
  reply(() => sse({ event_type: 'error', error: { code: 'safety', message: 'x' } }));
  assert.equal((await ask(hello)).status, 422);
  reply(() => { throw new TypeError('rede'); });
  assert.equal((await ask(hello)).status, 502);
});

test('resposta cortada no meio vira erro, não resposta completa', async () => {
  reply(() => sse(text('Metade')));
  await assert.rejects((await ask(hello)).text());
});

test('limita perguntas por visitante', async () => {
  reply(() => sse(text('ok'), end));
  for (let i = 0; i < 12; i++) assert.equal((await ask(hello)).status, 200);
  const res = await ask(hello);
  assert.equal(res.status, 429);
  assert.deepEqual(await res.json(), { error: 'too_many' });
});
