// Entrega os registros ao painel, só com a senha certa.
import { createHash, timingSafeEqual } from 'node:crypto';
import { clientIp, createLimiter, fail, sameOrigin } from '../server.mjs';
import { logReady, readLogs } from '../log.mjs';

const MIN_PASSWORD = 12;
const limited = createLimiter(20, 15 * 60_000);
const hash = (text) => createHash('sha256').update(text).digest();

export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'forbidden');
  const expected = process.env.ADMIN_PASSWORD?.trim() || '';
  if (expected.length < MIN_PASSWORD) {
    console.error(`[painel] ADMIN_PASSWORD precisa ter pelo menos ${MIN_PASSWORD} caracteres.`);
    return fail(503, 'no_password');
  }
  if (limited(clientIp(request))) return fail(429, 'too_many');

  const raw = await request.text();
  let password;
  try { password = raw.length < 2000 ? JSON.parse(raw)?.password : null; } catch { password = null; }
  if (typeof password !== 'string' || !timingSafeEqual(hash(password), hash(expected))) return fail(401, 'wrong');
  if (!logReady()) return fail(503, 'no_database');

  try {
    return Response.json(await readLogs(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[painel] não consegui ler o banco:', error.message);
    return fail(502, 'unavailable');
  }
}
