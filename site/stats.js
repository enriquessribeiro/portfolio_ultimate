// Conta acessos e cliques, sem cookies. Quem já entrou no painel não é contado.
{
  const read = (store, name) => { try { return store.getItem(name); } catch { return null; } };
  if (!read(localStorage, 'mine')) {
    const report = (data) => fetch('/api/visit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => {});
    const first = !read(sessionStorage, 'visited');
    try { sessionStorage.setItem('visited', '1'); } catch { /* sem armazenamento */ }
    report({ event: 'view', lang: document.documentElement.lang === 'en' ? 'en' : 'pt', first, referrer: document.referrer });

    const links = [[/Curriculo.*\.pdf$/, 'cv-pt'], [/Resume\.pdf$/, 'cv-en'], [/spherex-viewer/, 'spherex'], [/car-battles/, 'cars'], [/^https:\/\/github\.com/, 'github'], [/linkedin\.com/, 'linkedin']];
    const follow = (event) => {
      const link = event.target.closest?.('a[href]');
      const match = link && event.button < 2 && links.find(([pattern]) => pattern.test(link.href));
      if (match) report({ event: match[1] });
    };
    document.addEventListener('click', follow);
    document.addEventListener('auxclick', follow);
  }
}
