// Janela de conversa. Fala com /api/chat, que guarda a chave no servidor.
{
  const t = JSON.parse(document.getElementById('chat-text').textContent);
  const open = document.getElementById('chat-open');
  const panel = document.getElementById('chat');
  const log = document.getElementById('chat-log');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const send = document.getElementById('chat-send');
  const reset = document.getElementById('chat-reset');
  const SAVE = 'chat';
  // Só estes endereços viram link: o texto do modelo nunca é tratado como HTML.
  const SAFE = /(https:\/\/(?:github\.com|www\.linkedin\.com|enriquessribeiro\.github\.io|car-battles\.vercel\.app)(?:\/[\w\-./?=&#%]*[\w\-/=#])?|[\w.]+@gmail\.com)/g;

  let messages = [];
  let pending = null;
  try { messages = JSON.parse(sessionStorage.getItem(SAVE)) || []; } catch { /* começa vazio */ }
  const save = () => { try { sessionStorage.setItem(SAVE, JSON.stringify(messages)); } catch { /* sem armazenamento */ } };

  function fill(el, text) {
    el.replaceChildren(...text.split(SAFE).map((part, i) => {
      if (i % 2 === 0) return part;
      const a = document.createElement('a');
      a.href = part.includes('@') ? `mailto:${part}` : part;
      a.textContent = part;
      return a;
    }));
  }

  function add(kind, text) {
    const el = document.createElement('div');
    el.className = `msg ${kind}`;
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = kind === 'user' ? t.you : t.bot;
    const body = document.createElement('p');
    fill(body, text);
    el.append(who, body);
    log.append(el);
    log.scrollTop = log.scrollHeight;
    return body;
  }

  function render() {
    log.replaceChildren();
    add('assistant', t.hello);
    for (const m of messages) add(m.role, m.text);
    if (!messages.length) {
      const box = document.createElement('div');
      box.className = 'asks';
      for (const question of t.asks) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = question;
        b.addEventListener('click', () => ask(question));
        box.append(b);
      }
      log.append(box);
    }
    reset.hidden = !messages.length;
  }

  function showError(code, question) {
    const body = add('assistant', t.errors[code] || t.errors.unavailable);
    body.parentElement.classList.add('error');
    if (['unavailable', 'busy'].includes(code)) {
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'again';
      again.textContent = t.retry;
      again.addEventListener('click', () => { render(); ask(question); });
      body.parentElement.append(again);
    }
    log.scrollTop = log.scrollHeight;
  }

  async function ask(question) {
    if (pending) return;
    const control = new AbortController();
    pending = control;
    send.disabled = true;
    log.querySelector('.asks')?.remove();
    log.querySelectorAll('.error').forEach((el) => el.remove());
    const asked = add('user', question).parentElement;
    const body = add('assistant', t.thinking);
    body.parentElement.classList.add('waiting');
    log.setAttribute('aria-busy', 'true');
    let answer = '';
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: t.lang, messages: [...messages, { role: 'user', text: question }].slice(-20) }),
        signal: control.signal,
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        throw Object.assign(new Error(), { code: error || 'unavailable' });
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += value;
        const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
        // Acompanha o texto só até a pergunta chegar ao topo, para dar para ler desde o começo.
        const stop = asked.offsetTop - log.offsetTop - 18;
        body.parentElement.classList.remove('waiting');
        fill(body, answer);
        if (atEnd) log.scrollTop = Math.min(log.scrollHeight, stop);
      }
      if (!answer.trim()) throw new Error();
      messages.push({ role: 'user', text: question }, { role: 'assistant', text: answer.trim() });
      save();
      reset.hidden = false;
    } catch (error) {
      if (control.signal.aborted) return;
      body.parentElement.remove();
      if (!input.value) input.value = error.code === 'blocked' ? '' : question;
      showError(error.code || 'unavailable', question);
    } finally {
      if (pending === control) {
        pending = null;
        send.disabled = false;
        log.removeAttribute('aria-busy');
      }
    }
  }

  // No celular a conversa cobre a tela, então o resto da página fica inacessível enquanto ela está aberta.
  const small = matchMedia('(max-width: 520px)');
  const narrow = matchMedia('(max-width: 820px)');
  const page = [...document.body.children].filter((el) => el !== panel && el.tagName !== 'SCRIPT');
  const toTop = document.getElementById('to-top');
  let heroVisible = true;

  function sync() {
    const cover = !panel.hidden && small.matches;
    for (const el of page) el.inert = cover;
    document.documentElement.style.overflow = cover ? 'hidden' : '';
    if (cover) panel.setAttribute('aria-modal', 'true'); else panel.removeAttribute('aria-modal');
    // Em telas estreitas, o botão espera os botões da abertura saírem da tela para não cobri-los.
    open.hidden = !panel.hidden || (narrow.matches && heroVisible);
    toTop.hidden = !panel.hidden || heroVisible;
  }

  function toggle(show) {
    panel.hidden = !show;
    sync();
    open.setAttribute('aria-expanded', String(show));
    if (show) { log.scrollTop = log.scrollHeight; input.focus(); } else open.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    input.value = '';
    ask(question);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); }
  });
  reset.addEventListener('click', () => {
    pending?.abort();
    pending = null;
    send.disabled = false;
    log.removeAttribute('aria-busy');
    messages = [];
    save();
    render();
    input.focus();
  });
  open.addEventListener('click', () => toggle(true));
  document.getElementById('chat-close').addEventListener('click', () => toggle(false));
  panel.addEventListener('keydown', (event) => { if (event.key === 'Escape') toggle(false); });

  small.addEventListener('change', sync);
  narrow.addEventListener('change', sync);
  new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; sync(); }).observe(document.querySelector('.hero'));

  // As perguntas do projeto na página abrem a conversa e já perguntam.
  for (const b of document.querySelectorAll('[data-ask]')) {
    b.addEventListener('click', () => { toggle(true); ask(b.textContent); });
  }

  render();
}
