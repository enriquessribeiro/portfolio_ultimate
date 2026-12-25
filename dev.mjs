// Servidor local: entrega a pasta site/ e as funções de api/. Uso: node dev.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { parseEnv } from 'node:util';
import { POST as chat } from './api/chat.js';
import { POST as contact } from './api/contact.js';
import { POST as visit } from './api/visit.js';
import { POST as logs } from './api/logs.js';
import { logReady } from './log.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'site');
const port = Number(process.env.PORT) || 4173;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.pdf': 'application/pdf' };

// Relido a cada pergunta: dá para colar a chave no .env sem reiniciar.
function loadEnv() {
  try { Object.assign(process.env, parseEnv(readFileSync(join(here, '.env'), 'utf8'))); } catch { /* sem .env */ }
}

const routes = { '/api/chat': chat, '/api/contact': contact, '/api/visit': visit, '/api/logs': logs };

async function api(req, res, handler) {
  if (req.method !== 'POST') return res.writeHead(405).end();
  loadEnv();
  const gone = new AbortController();
  res.on('close', () => gone.abort());
  const headers = new Headers(Object.entries(req.headers).filter(([, v]) => typeof v === 'string'));
  const request = new Request(`http://${req.headers.host}${req.url}`, { method: 'POST', headers, body: Readable.toWeb(req), duplex: 'half', signal: gone.signal });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  try {
    for await (const part of response.body || []) res.write(part);
    res.end();
  } catch { res.destroy(); }
}

async function file(req, res) {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const full = normalize(join(root, path));
  if (!full.startsWith(root + sep)) return res.writeHead(403).end();
  try {
    const data = await readFile(full);
    res.writeHead(200, { 'Content-Type': types[extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Não encontrado'); }
}

createServer((req, res) => {
  const handler = routes[req.url.split('?')[0]];
  (handler ? api(req, res, handler) : file(req, res)).catch((error) => { console.error(error); if (!res.headersSent) res.writeHead(500); res.end(); });
}).listen(port, '127.0.0.1', () => {
  loadEnv();
  console.log(`Site em http://localhost:${port}`);
  console.log(process.env.GEMINI_API_KEY ? 'Chat: chave encontrada.' : 'Chat: falta colar a GEMINI_API_KEY no arquivo .env.');
  console.log(process.env.RESEND_API_KEY ? 'Formulário: chave encontrada.' : 'Formulário: falta colar a RESEND_API_KEY no arquivo .env.');
  console.log(logReady() ? `Registros: banco encontrado. Painel em http://localhost:${port}/painel/` : 'Registros: desligados, falta o banco no arquivo .env.');
});
