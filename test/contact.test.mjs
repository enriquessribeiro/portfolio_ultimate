import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../api/contact.js';

const realFetch = globalThis.fetch;
const realError = console.error;
let sent, ip = 0;
const good = { email: 'ana@empresa.com.br', message: 'Olá, temos uma vaga de estágio.', topic: 'job' };
const send = (body, { domain = true, headers = {} } = {}) => POST(new Request('http://site.test/api/contact', {
  method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { host: 'site.test', origin: 'http://site.test', 'x-real-ip': `10.1.0.${ip}`, ...headers },
}), async () => domain);
const code = async (res) => [res.status, (await res.json()).error];

beforeEach(() => {
  ip++; sent = null; process.env.RESEND_API_KEY = 'test-key'; console.error = () => {};
  globalThis.fetch = async (url, init) => { sent = { url, ...init, body: JSON.parse(init.body) }; return Response.json({ id: '1' }); };
});
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; });

test('entrega a mensagem com resposta para quem escreveu', async () => {
  assert.equal((await send(good)).status, 200);
  assert.deepEqual(sent.body.to, ['enriquesalesenriquesales@gmail.com']);
  assert.equal(sent.body.reply_to, good.email);
  assert.match(sent.body.subject, /^Vaga/);
  assert.ok(sent.body.text.startsWith(good.message));
});

test('recusa e-mail ou mensagem inválidos sem enviar', async () => {
  for (const email of ['', 'ana', 'ana@empresa', 'a b@c.com', 'a@b.com, c@d.com', 'a@b.com\nBcc: x@y.com', 'ana@@b.com', 5]) assert.deepEqual(await code(await send({ ...good, email })), [400, 'email']);
  for (const message of ['', 'oi', 'a'.repeat(3001), null]) assert.deepEqual(await code(await send({ ...good, message })), [400, 'message']);
  assert.equal((await send('{')).status, 400);
  assert.equal((await send('null')).status, 400);
  assert.deepEqual(await code(await send(good, { domain: false })), [422, 'domain']);
  assert.equal((await send(good, { headers: { origin: 'http://outro.test' } })).status, 403);
  assert.equal(sent, null);
});

test('robô que preenche o campo invisível não envia nada', async () => {
  assert.equal((await send({ ...good, website: 'x' })).status, 200);
  assert.equal(sent, null);
});

test('avisa quando falta a chave ou o Resend falha', async () => {
  globalThis.fetch = async () => Response.json({ name: 'validation_error', message: 'segredo' }, { status: 403 });
  assert.deepEqual(await code(await send(good)), [502, 'unavailable']);
  process.env.RESEND_API_KEY = '';
  assert.deepEqual(await code(await send(good)), [503, 'unavailable']);
});

test('limita mensagens por visitante', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await send(good)).status, 200);
  assert.deepEqual(await code(await send(good)), [429, 'too_many']);
});
