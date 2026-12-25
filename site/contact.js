// Formulário de contato. Fala com /api/contact, que confere o e-mail e envia a mensagem.
{
  const form = document.getElementById('write');
  const t = JSON.parse(document.getElementById('write-text').textContent);
  const { email, message, website } = form.elements;
  const send = form.querySelector('[type=submit]');
  const status = document.getElementById('write-status');
  const hint = document.getElementById('email-hint');
  let topic = '';

  // Provedores comuns, para sugerir a correção de um erro de digitação.
  const COMMON = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.br', 'icloud.com', 'live.com', 'uol.com.br', 'bol.com.br', 'terra.com.br'];
  const REAL = new Set([...COMMON, 'ymail.com', 'email.com', 'mail.com', 'gmx.com', 'aol.com', 'outlook.com.br', 'hotmail.com.br', 'live.com.br']);

  // Quantas letras trocar, pôr, tirar ou inverter para ir de uma palavra à outra.
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  function suggest() {
    hint.replaceChildren();
    const [user, domain] = email.value.trim().toLowerCase().split('@');
    if (!user || !domain || REAL.has(domain)) return;
    const match = COMMON.find((c) => distance(domain, c) === 1);
    if (!match) return;
    const fixed = `${email.value.trim().split('@')[0]}@${match}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = fixed;
    button.addEventListener('click', () => { email.value = fixed; hint.replaceChildren(); clear(); message.focus(); });
    hint.append(`${t.suggest} `, button);
  }

  function clear() {
    status.replaceChildren();
    status.className = '';
    for (const field of [email, message]) field.removeAttribute('aria-invalid');
  }

  function problem(code) {
    clear();
    status.className = 'bad';
    status.append(t.errors[code] || t.errors.unavailable);
    if (code === 'domain') suggest();
    const field = { email, domain: email, message }[code];
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    } else {
      const link = document.createElement('a');
      link.href = `mailto:${t.to}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(message.value)}`;
      link.textContent = t.fallback;
      status.append(' ', link);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.disabled) return;
    if (!email.value.trim() || !email.validity.valid || !/\.[^.]{2,}$/.test(email.value.trim())) return problem('email');
    if (message.value.trim().length < 10) return problem('message');
    clear();
    send.disabled = true;
    send.textContent = t.sending;
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.value, message: message.value, topic, website: website.value }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        problem(error);
        return;
      }
      status.className = 'good';
      status.textContent = t.sent.replace('{email}', email.value.trim());
      message.value = '';
      hint.replaceChildren();
    } catch {
      problem('unavailable');
    } finally {
      send.disabled = false;
      send.textContent = t.send;
    }
  });

  email.addEventListener('blur', suggest);
  form.addEventListener('input', clear);

  // Os botões "vaga" e "projeto" levam ao formulário. Sem JavaScript, abrem o programa de e-mail.
  for (const link of document.querySelectorAll('[data-topic]')) {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      topic = link.dataset.topic;
      message.placeholder = t.placeholders[topic];
      form.scrollIntoView({ block: 'center' });
      email.focus({ preventScroll: true });
    });
  }
  form.hidden = false;
}
