import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST as visit } from '../api/visit.js';
import { POST as logs } from '../api/logs.js';
import { POST as chat } from '../api/chat.js';
import { fakeRedis } from './fake-redis.mjs';

const realFetch = globalThis.fetch;
const realError = console.error;
let redis, gemini, ip = 0;
const PASSWORD = 'senha-de-teste-123';
const call = (handler, body, headers = {}) => handler(new Request('http://site.test/api', {
  method: 'POST', body: JSON.stringify(body),
  headers: { host: 'site.test', origin: 'http://site.test', 'x-real-ip': `10.2.0.${ip}`, 'user-agent': 'Mozilla/5.0 (iPhone)', ...headers },
}));
const read = async () => (await call(logs, { password: PASSWORD })).json();

beforeEach(() => {
  ip++; redis = fakeRedis(); console.error = () => {};
  Object.assign(process.env, { KV_REST_API_URL: 'http://redis.test', KV_REST_API_TOKEN: 't', ADMIN_PASSWORD: PASSWORD, GEMINI_API_KEY: 'k' });
  globalThis.fetch = async (url, init) => (String(url).startsWith('http://redis.test') ? redis.handle(init) : gemini());
});
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; for (const k of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'ADMIN_PASSWORD']) delete process.env[k]; });

test('conta a visita com origem, país e aparelho, sem guardar o IP', async () => {
  const from = { event: 'view', lang: 'pt', first: true, referrer: 'https://www.linkedin.com/feed/?x=1' };
  assert.equal((await call(visit, from, { 'x-vercel-ip-country': 'BR' })).status, 204);
  await call(visit, { event: 'view', lang: 'en', first: false });
  await call(visit, { event: 'cv-pt' });
  const { counts } = (await read()).days.at(-1);
  assert.deepEqual(counts, { view: 2, 'lang:pt': 1, visit: 1, 'from:LinkedIn': 1, 'device:celular': 1, 'country:BR': 1, 'lang:en': 1, 'cv-pt': 1 });
  assert.ok(!JSON.stringify([...redis.db]).includes('10.2.0.'));
});

test('ignora robôs e recusa eventos desconhecidos', async () => {
  await call(visit, { event: 'view', first: true }, { 'user-agent': 'LinkedInBot/1.0' });
  assert.equal((await call(visit, { event: 'x:y' })).status, 400);
  assert.equal((await call(visit, { event: 'view' }, { origin: 'http://outro.test' })).status, 403);
  assert.equal(redis.db.size, 0);
});

test('guarda pergunta e resposta por 30 dias, e também as falhas', async () => {
  const line = (o) => `data: ${JSON.stringify(o)}\n\n`;
  gemini = () => new Response(line({ event_type: 'step.delta', delta: { type: 'text', text: 'Olá, ' } }) + line({ event_type: 'step.delta', delta: { type: 'text', text: 'tudo bem' } }) + line({ event_type: 'interaction.completed' }));
  await (await call(chat, { lang: 'pt', messages: [{ role: 'user', text: 'Oi?' }] })).text();
  gemini = () => Response.json({ error: { code: 'quota_exceeded' } }, { status: 429 });
  await call(chat, { lang: 'en', messages: [{ role: 'user', text: 'Hi?' }] });
  const { questions, days } = await read();
  assert.deepEqual(questions.map(({ at, ...q }) => q), [
    { question: 'Hi?', answer: '', lang: 'en', status: 'busy' },
    { question: 'Oi?', answer: 'Olá, tudo bem', lang: 'pt', status: 'ok' },
  ]);
  assert.equal(days.at(-1).counts.question, 2);
  assert.equal([...redis.ttl].find(([k]) => k.includes(':chat:'))[1], 30 * 86400);
});

test('banco fora do ar não atrapalha o visitante', async () => {
  redis.handle = () => { throw new TypeError('rede'); };
  gemini = () => new Response(`data: ${JSON.stringify({ event_type: 'step.delta', delta: { type: 'text', text: 'Oi' } })}\n\ndata: {"event_type":"interaction.completed"}\n\n`);
  assert.equal(await (await call(chat, { messages: [{ role: 'user', text: 'Oi?' }] })).text(), 'Oi');
  assert.equal((await call(visit, { event: 'view', first: true })).status, 204);
  assert.equal((await call(logs, { password: PASSWORD })).status, 502);
});

test('painel exige a senha certa e limita tentativas', async () => {
  for (const password of ['errada', '', null, undefined]) assert.equal((await call(logs, { password })).status, 401);
  process.env.ADMIN_PASSWORD = 'curta';
  assert.equal((await call(logs, { password: 'curta' })).status, 503);
  process.env.ADMIN_PASSWORD = PASSWORD;
  for (let i = 0; i < 16; i++) await call(logs, { password: 'x' });
  assert.equal((await call(logs, { password: PASSWORD })).status, 429);
});

test('acha o banco com prefixo no nome das variáveis', async () => {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  assert.equal((await call(logs, { password: PASSWORD })).status, 503);
  Object.assign(process.env, { PFDB_KV_REST_API_URL: 'http://redis.test', PFDB_KV_REST_API_TOKEN: 't' });
  try { assert.equal((await call(logs, { password: PASSWORD })).status, 200); } finally { delete process.env.PFDB_KV_REST_API_URL; delete process.env.PFDB_KV_REST_API_TOKEN; }
});
