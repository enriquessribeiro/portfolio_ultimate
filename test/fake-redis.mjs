// Redis de mentira, em memória, com só os comandos que log.mjs usa.
export function fakeRedis() {
  const db = new Map();
  const ttl = new Map();
  const run = ([cmd, key, ...args]) => {
    if (cmd === 'HINCRBY') { const h = db.get(key) || {}; h[args[0]] = (h[args[0]] || 0) + args[1]; db.set(key, h); return h[args[0]]; }
    if (cmd === 'LPUSH') { db.set(key, [args[0], ...(db.get(key) || [])]); return db.get(key).length; }
    if (cmd === 'LTRIM') { db.set(key, db.get(key).slice(args[0], args[1] + 1)); return 'OK'; }
    if (cmd === 'EXPIRE') { ttl.set(key, args[0]); return 1; }
    if (cmd === 'HGETALL') return Object.entries(db.get(key) || {}).flat().map(String);
    if (cmd === 'LRANGE') return (db.get(key) || []).slice(args[0], args[1] + 1);
    throw new Error(`comando inesperado: ${cmd}`);
  };
  return { db, ttl, handle: (init) => Response.json(JSON.parse(init.body).map((c) => ({ result: run(c) }))) };
}
