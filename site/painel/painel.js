// Painel de registros. Todo texto de visitante entra com textContent, nunca como HTML.
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const x = document.createElement(tag); if (text !== undefined) x.textContent = text; if (cls) x.className = cls; return x; };
const number = new Intl.NumberFormat('pt-BR');
const region = new Intl.DisplayNames('pt-BR', { type: 'region' });
const when = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Fortaleza', dateStyle: 'short', timeStyle: 'short' });
const label = (day) => day.split('-').reverse().slice(0, 2).join('/');
const plural = (n, one, many) => `${number.format(n)} ${n === 1 ? one : many}`;

const ERRORS = {
  wrong: 'Senha incorreta.',
  too_many: 'Muitas tentativas. Espere 15 minutos.',
  no_password: 'O painel está sem senha. Defina ADMIN_PASSWORD com 12 caracteres ou mais e publique de novo.',
  no_database: 'O banco ainda não está ligado. Preencha KV_REST_API_URL e KV_REST_API_TOKEN e publique de novo.',
  unavailable: 'Não consegui ler o banco agora. Tente de novo.',
};
const STATUS = { interrupted: 'Resposta interrompida', busy: 'Sem resposta: limite do Gemini', blocked: 'Bloqueada pelo Gemini', unavailable: 'Sem resposta: falha do Gemini', not_configured: 'Sem resposta: chave do Gemini recusada' };
const CLICKS = { 'cv-pt': 'Currículo em português', 'cv-en': 'Currículo em inglês', github: 'GitHub', linkedin: 'LinkedIn', spherex: 'SPHEREx Viewer', cars: 'Car Battles' };
const LANGS = { pt: 'Português', en: 'Inglês' };

let password = '';
let data = null;
let range = 7;
try { password = sessionStorage.getItem('painel') || ''; } catch { /* sem armazenamento */ }

function list(title, counts, name = (k) => k) {
  const box = el('div');
  box.append(el('h2', title));
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  if (!rows.length) box.append(el('p', 'Nada neste período.', 'empty'));
  else {
    const dl = el('dl');
    for (const [k, n] of rows) { const row = el('div'); row.append(el('dt', name(k)), el('dd', number.format(n))); dl.append(row); }
    box.append(dl);
  }
  return box;
}

function show() {
  const days = data.days.slice(-range);
  const total = {};
  for (const { counts } of days) for (const [k, n] of Object.entries(counts)) total[k] = (total[k] || 0) + n;
  const group = (prefix) => Object.fromEntries(Object.entries(total).filter(([k]) => k.startsWith(prefix)).map(([k, n]) => [k.slice(prefix.length), n]));

  for (const b of document.querySelectorAll('#range button')) b.setAttribute('aria-pressed', String(Number(b.dataset.days) === range));

  $('totals').replaceChildren(...[
    ['Visitas', total.visit], ['Páginas vistas', total.view], ['Perguntas', total.question],
    ['Currículos baixados', (total['cv-pt'] || 0) + (total['cv-en'] || 0)], ['Mensagens recebidas', total.message],
  ].map(([k, n]) => { const box = el('div'); box.append(el('dt', k), el('dd', number.format(n || 0))); return box; }));

  $('daily').hidden = range === 1;
  const max = Math.max(1, ...days.map((d) => d.counts.visit || 0));
  const idle = `Maior dia: ${plural(Math.max(0, ...days.map((d) => d.counts.visit || 0)), 'visita', 'visitas')}`;
  $('readout').textContent = idle;
  $('chart').replaceChildren(...days.map(({ day, counts }) => {
    const n = counts.visit || 0;
    const text = `${label(day)}: ${plural(n, 'visita', 'visitas')}, ${plural(counts.question || 0, 'pergunta', 'perguntas')}`;
    const b = el('button');
    b.type = 'button';
    b.dataset.label = label(day);
    b.setAttribute('aria-label', text);
    const bar = el('i');
    bar.style.height = `${(n / max) * 100}%`;
    b.append(bar);
    for (const type of ['pointerenter', 'focus']) b.addEventListener(type, () => { $('readout').textContent = text; });
    for (const type of ['pointerleave', 'blur']) b.addEventListener(type, () => { $('readout').textContent = idle; });
    return b;
  }), el('span', number.format(max)));
  $('table').replaceChildren(...[...days].reverse().map(({ day, counts }) => {
    const row = el('tr');
    row.append(el('td', label(day)), ...['visit', 'view', 'question'].map((k) => el('td', number.format(counts[k] || 0))));
    return row;
  }));

  const clicks = Object.fromEntries(Object.entries(total).filter(([k]) => CLICKS[k]));
  $('lists').replaceChildren(
    list('De onde vieram', group('from:'), (k) => (k === 'direto' ? 'Direto ou não informado' : k)),
    list('Cliques', clicks, (k) => CLICKS[k]),
    list('País', group('country:'), (k) => region.of(k)),
    list('Aparelho', group('device:'), (k) => k[0].toUpperCase() + k.slice(1)),
    list('Idioma da página', group('lang:'), (k) => LANGS[k] || k),
  );

  const first = days[0].day;
  const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' });
  const questions = data.questions.filter((q) => calendar.format(q.at) >= first);
  $('questions').replaceChildren(...(questions.length ? questions.map((q) => {
    const box = el('article');
    const meta = el('p', `${when.format(q.at)}, ${LANGS[q.lang] || q.lang}`, 'meta');
    if (STATUS[q.status]) meta.append('. ', el('span', `${STATUS[q.status]}.`, 'problem'));
    box.append(meta, el('h3', q.question));
    if (q.answer) box.append(el('p', q.answer, 'answer'));
    return box;
  }) : [el('p', 'Nenhuma pergunta neste período.', 'empty')]));
}

async function load() {
  $('notice').textContent = 'Carregando…';
  let code = 'unavailable';
  try {
    const response = await fetch('/api/logs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    const body = await response.json();
    if (response.ok) { data = body; code = ''; } else code = body.error;
  } catch { /* mostra o aviso abaixo */ }
  $('notice').textContent = code ? ERRORS[code] || ERRORS.unavailable : '';
  if (code) {
    if (code === 'wrong') leave();
    return;
  }
  try {
    sessionStorage.setItem('painel', password);
    localStorage.setItem('mine', '1'); // suas visitas neste navegador deixam de ser contadas
  } catch { /* sem armazenamento */ }
  $('enter').hidden = true;
  for (const id of ['data', 'refresh', 'leave']) $(id).hidden = false;
  show();
}

function leave() {
  password = '';
  data = null;
  try { sessionStorage.removeItem('painel'); } catch { /* sem armazenamento */ }
  $('enter').hidden = false;
  for (const id of ['data', 'refresh', 'leave']) $(id).hidden = true;
  for (const id of ['questions', 'lists', 'totals', 'chart', 'table']) $(id).replaceChildren();
  $('password').value = '';
  $('password').focus();
}

$('enter').addEventListener('submit', (event) => { event.preventDefault(); password = $('password').value.trim(); load(); });
$('refresh').addEventListener('click', load);
$('leave').addEventListener('click', leave);
for (const b of document.querySelectorAll('#range button')) b.addEventListener('click', () => { range = Number(b.dataset.days); show(); });
if (password) load();
