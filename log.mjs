// Registro de perguntas e acessos em um Redis da Upstash, pela API REST.
// Sem IP, cookie ou identificador de visitante: acessos viram só contagens por dia.
const DAY = 86_400;
export const QUESTION_DAYS = 30; // perguntas e respostas são apagadas depois disso
const COUNT_DAYS = 400;
const MAX_QUESTIONS = 300; // por dia

// A Vercel pode pôr um prefixo no nome das variáveis (ex.: PFDB_KV_REST_API_URL).
function database() {
  for (const [name, value] of Object.entries(process.env)) {
    if (!/(^|_)(KV_REST_API|UPSTASH_REDIS_REST)_URL$/.test(name) || !value?.trim()) continue;
    const token = process.env[name.replace(/_URL$/, '_TOKEN')]?.trim();
    if (token) return { url: value.trim().replace(/\/$/, ''), token };
  }
  return null;
}
export const logReady = () => !!database();

// Testes no computador ficam separados dos acessos de verdade.
const key = (kind, day) => `${process.env.VERCEL_ENV === 'production' ? 'log' : 'log-dev'}:${kind}:${day}`;
const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' });
export const dayOf = (time) => calendar.format(time);

async function redis(commands) {
  const { url, token } = database();
  const response = await fetch(`${url}/pipeline`, {
    method: 'POST',
    signal: AbortSignal.timeout(3000),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const results = await response.json();
  const bad = results.find((r) => r.error);
  if (bad) throw new Error(bad.error);
  return results.map((r) => r.result);
}

// Uma falha no registro nunca pode atrapalhar o visitante.
async function write(commands) {
  if (!logReady()) return;
  try { await redis(commands); } catch (error) { console.error('[log] não consegui registrar:', error.message); }
}

export function count(fields) {
  const k = key('count', dayOf(Date.now()));
  return write([...fields.map((f) => ['HINCRBY', k, f, 1]), ['EXPIRE', k, COUNT_DAYS * DAY]]);
}

export function saveQuestion({ question, answer, lang, status }) {
  const now = Date.now();
  const k = key('chat', dayOf(now));
  const c = key('count', dayOf(now));
  return write([
    ['LPUSH', k, JSON.stringify({ at: now, question, answer: answer.slice(0, 1500), lang, status })],
    ['LTRIM', k, 0, MAX_QUESTIONS - 1],
    ['EXPIRE', k, QUESTION_DAYS * DAY],
    ['HINCRBY', c, 'question', 1],
    ['EXPIRE', c, COUNT_DAYS * DAY],
  ]);
}

export async function readLogs() {
  const now = Date.now();
  const days = Array.from({ length: QUESTION_DAYS }, (_, i) => dayOf(now - i * DAY * 1000));
  const results = await redis([
    ...days.map((d) => ['HGETALL', key('count', d)]),
    ...days.map((d) => ['LRANGE', key('chat', d), 0, MAX_QUESTIONS - 1]),
  ]);
  const pairs = (flat) => {
    const counts = {};
    for (let i = 0; i < (flat?.length || 0); i += 2) counts[flat[i]] = Number(flat[i + 1]);
    return counts;
  };
  return {
    days: days.map((day, i) => ({ day, counts: pairs(results[i]) })).reverse(),
    questions: results.slice(days.length).flat().filter(Boolean).map((q) => JSON.parse(q)),
  };
}
