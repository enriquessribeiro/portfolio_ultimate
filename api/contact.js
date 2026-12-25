// Formulário de contato: confere o e-mail de quem escreve e entrega a mensagem pelo Resend.
import { Resolver } from 'node:dns/promises';
import { domainToASCII } from 'node:url';
import { site } from '../content.mjs';
import { clientIp, createLimiter, fail, sameOrigin } from '../server.mjs';
import { count } from '../log.mjs';

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:".]{2,}$/;
const TOPICS = { job: 'Vaga', project: 'Projeto' };
const limited = createLimiter(5, 60 * 60_000); // mensagens por visitante, por hora

// O domínio recebe e-mail? Não dá para saber se a caixa em si existe: os provedores não informam.
async function acceptsMail(domain) {
  const ascii = domainToASCII(domain);
  if (!ascii) return false;
  try {
    const records = await new Resolver({ timeout: 2000, tries: 2 }).resolveMx(ascii);
    return records.some((r) => r.exchange);
  } catch (error) {
    // Só recusa quando o DNS afirma que não existe; numa falha de rede, deixa passar.
    return !['ENOTFOUND', 'ENODATA', 'EBADNAME'].includes(error.code);
  }
}

export async function POST(request, checkDomain = acceptsMail) {
  if (!sameOrigin(request)) return fail(403, 'forbidden');

  const raw = await request.text();
  if (raw.length > 20_000) return fail(413, 'message');
  let body;
  try { body = JSON.parse(raw); } catch { body = null; }
  if (!body || typeof body !== 'object') return fail(400, 'message');

  // Campo invisível: só robôs preenchem. Finge que deu certo.
  if (body.website) return Response.json({ ok: true });

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (email.length > 254 || !EMAIL.test(email)) return fail(400, 'email');
  if (message.length < 10 || message.length > 3000) return fail(400, 'message');

  if (!(await (typeof checkDomain === 'function' ? checkDomain : acceptsMail)(email.split('@').pop()))) return fail(422, 'domain');

  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    console.error('[contato] RESEND_API_KEY está vazia.');
    return fail(503, 'unavailable');
  }
  if (limited(clientIp(request))) return fail(429, 'too_many');

  const topic = Object.hasOwn(TOPICS, body.topic) ? TOPICS[body.topic] : 'Contato';
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio' },
      body: JSON.stringify({
        from: 'Portfólio <onboarding@resend.dev>',
        to: [site.email],
        reply_to: email,
        subject: `${topic} pelo portfólio: ${email}`,
        text: `${message}\n\n---\nDe: ${email}\nEnviado pelo formulário do portfólio. Responda este e-mail para falar com a pessoa.`,
      }),
    });
    if (response.ok) {
      await count(['message']);
      return Response.json({ ok: true });
    }
    const error = await response.json().catch(() => ({}));
    console.error(`[contato] Resend respondeu ${response.status} (${error.name || 'sem código'}): ${error.message || ''}`);
  } catch (error) {
    console.error('[contato] sem resposta do Resend:', error.name);
  }
  return fail(502, 'unavailable');
}
