// O que as funções de api/ têm em comum.
export const fail = (status, code) => Response.json({ error: code }, { status, headers: { 'Cache-Control': 'no-store' } });

// Só o próprio site pode chamar as funções pelo navegador.
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  return !!origin && URL.canParse(origin) && new URL(origin).host === host;
}

export const clientIp = (request) => request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';

// Vale por instância do servidor: segura abuso casual, não um ataque distribuído.
export function createLimiter(count, windowMs) {
  const visits = new Map();
  return (ip, now = Date.now()) => {
    if (visits.size > 5000) visits.clear();
    const recent = (visits.get(ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= count) return true;
    visits.set(ip, [...recent, now]);
    return false;
  };
}
