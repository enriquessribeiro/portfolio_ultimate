// Conta acessos e cliques. Não guarda IP, cookie nem nada que identifique a pessoa.
import { clientIp, createLimiter, fail, sameOrigin } from '../server.mjs';
import { count } from '../log.mjs';

const EVENTS = new Set(['view', 'cv-pt', 'cv-en', 'github', 'linkedin', 'spherex', 'cars']);
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;
const limited = createLimiter(60, 10 * 60_000);

function source(referrer, host) {
  if (typeof referrer !== 'string' || !URL.canParse(referrer)) return 'direto';
  const from = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '');
  if (!/^[a-z0-9.-]{3,60}$/.test(from) || from === host.split(':')[0].replace(/^www\./, '')) return 'direto';
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(from) || from.startsWith('com.linkedin.')) return 'LinkedIn';
  if (/(^|\.)google\.[a-z.]+$/.test(from) || from.startsWith('com.google.')) return 'Google';
  if (/(^|\.)github\.com$/.test(from)) return 'GitHub';
  return from;
}

export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'forbidden');
  const raw = await request.text();
  let body;
  try { body = raw.length < 2000 ? JSON.parse(raw) : null; } catch { body = null; }
  if (!body || !EVENTS.has(body.event)) return fail(400, 'invalid');

  const done = () => new Response(null, { status: 204 });
  const agent = request.headers.get('user-agent') || '';
  if (!agent || BOTS.test(agent) || limited(clientIp(request))) return done();

  const fields = [body.event];
  if (body.event === 'view') {
    fields.push(body.lang === 'en' ? 'lang:en' : 'lang:pt');
    // Origem, país e aparelho contam uma vez por visita, não a cada página.
    if (body.first === true) {
      const country = request.headers.get('x-vercel-ip-country') || '';
      fields.push('visit', `from:${source(body.referrer, request.headers.get('host') || '')}`, `device:${/mobi|android|iphone|ipad/i.test(agent) ? 'celular' : 'computador'}`);
      if (/^[A-Z]{2}$/.test(country)) fields.push(`country:${country}`);
    }
  }
  await count(fields);
  return done();
}
