// Chuva de código: as gotas revelam o nome "ENRIQUE" ao passar por ele.
{
  const canvas = document.getElementById('rain');
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const toggle = document.getElementById('toggle');
  const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネハヒフヘホマミムメモヤユヨラリルレロワ0123456789:=<>';
  const pick = () => glyphs[Math.floor(Math.random() * glyphs.length)];
  const FRAME = 1000 / 18;
  const WORD = 'ENRIQUE';

  let cell, cols, rows, narrow, chars, light, lit, mask, drops, limit;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  let raf = 0;
  let last = 0;

  function newDrop(start) {
    return { y: start ? Math.random() * limit : -Math.random() * limit * 0.5, speed: (0.25 + Math.random() * 0.45) * (narrow ? 1.6 : 1) };
  }

  // Desenha o nome em um canvas com 1 pixel por célula para saber quais fazem parte das letras.
  function buildMask() {
    const m = document.createElement('canvas');
    m.width = cols;
    m.height = rows;
    const c = m.getContext('2d', { willReadFrequently: true });
    const w = hero.clientWidth;
    const gutter = Math.max(w * 0.05, 18, (w - 1240) / 2 + Math.max(w * 0.05, 18));
    const area = { x: gutter / cell, y: (narrow ? 124 : 104) / cell, w: (w - gutter * 2) / cell, h: nameHeight(w) / cell };
    c.font = '700 100px Arial, sans-serif';
    if ('letterSpacing' in c) c.letterSpacing = '5px';
    const box = c.measureText(WORD);
    const width = box.actualBoundingBoxRight + box.actualBoundingBoxLeft;
    const height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
    c.setTransform(area.w / width, 0, 0, area.h / height, area.x, area.y);
    c.fillText(WORD, box.actualBoundingBoxLeft, box.actualBoundingBoxAscent);
    const data = c.getImageData(0, 0, cols, rows).data;
    mask = new Uint8Array(cols * rows);
    for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 120 ? 1 : 0;
  }

  const nameHeight = (w) => parseFloat(getComputedStyle(hero).getPropertyValue('--name')) * Math.min(w, 1240) / 100;

  function step() {
    for (let i = 0; i < light.length; i++) {
      light[i] = Math.max(light[i] * 0.93, mask[i] && lit[i] ? 0.5 : 0);
      if (Math.random() < 0.006) chars[i] = pick();
    }
    for (let x = 0; x < cols; x++) {
      const d = drops[x];
      const from = Math.floor(d.y);
      d.y += d.speed;
      for (let y = from + 1; y <= Math.floor(d.y); y++) {
        if (y >= 0 && y < limit) {
          light[y * cols + x] = 1;
          lit[y * cols + x] = 1;
          chars[y * cols + x] = pick();
        }
      }
      if (d.y > limit + 6) drops[x] = newDrop(false);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const l = light[i];
        if (l < 0.06) continue;
        // Fora das letras a chuva é discreta e some antes de chegar ao texto.
        const fade = Math.max(0, 1 - y / limit);
        const alpha = mask[i] ? 0.5 + l * 0.5 : l * 0.5 * fade;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = mask[i] && l > 0.9 ? '#dcffe3' : '#00ff41';
        ctx.fillText(chars[i], x * cell + cell / 2, y * cell + cell / 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Na primeira visita o nome surge com a chuva; depois disso, já aparece pronto.
  const revealed = () => paused || performance.now() > 6000;

  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    narrow = w <= 820;
    cell = narrow ? 5 : 10;
    cols = Math.ceil(w / cell);
    rows = Math.ceil(h / cell);
    limit = Math.min(rows, Math.ceil(((narrow ? 124 : 104) + nameHeight(w) * 1.7) / cell));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `700 ${cell * 1.08}px "M PLUS 1 Code", "MS Gothic", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    chars = Array.from({ length: cols * rows }, pick);
    light = new Float32Array(cols * rows);
    drops = Array.from({ length: cols }, () => newDrop(revealed()));
    lit = new Uint8Array(cols * rows).fill(revealed() ? 1 : 0);
    buildMask();
    if (revealed()) for (let i = 0; i < 40; i++) step();
    draw();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < FRAME) return;
    last = now;
    step();
    draw();
  }

  function sync() {
    cancelAnimationFrame(raf);
    if (!paused && visible) raf = requestAnimationFrame(loop);
    toggle.textContent = paused ? toggle.dataset.play : toggle.dataset.pause;
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
  resize();
  document.fonts?.load('700 12px "M PLUS 1 Code"', 'ア0').then(() => { if (paused) draw(); });
  sync();
}

// Copiar e-mail
{
  const button = document.getElementById('copy');
  const status = document.getElementById('copied');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      status.textContent = button.dataset.done;
    } catch {
      status.textContent = button.dataset.fail;
    }
  });
}
