// Gera site/index.html (PT) e site/en/index.html (EN) a partir de content.mjs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { site, pt, en } from './content.mjs';

const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (items) => `<ul>${items.map((i) => `<li>${e(i)}</li>`).join('')}</ul>`;

function projectLinks(p, t) {
  return `<p class="links">${Object.entries(p.links)
    .map(([kind, href]) => `<a href="${href}" aria-label="${e(`${t.projects[kind]}: ${p.name}`)}">${e(t.projects[kind])}</a>`)
    .join('')}</p>`;
}

function page(t) {
  const isPt = t === pt;
  const root = isPt ? '' : '../';
  const otherHref = isPt ? 'en/index.html' : '../index.html';
  // Na Vercel, o endereço de produção vem do próprio ambiente.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const base = (site.url || (host ? `https://${host}` : '')).replace(/\/$/, '');
  const self = `${base}/${isPt ? '' : 'en/'}`;
  const absolute = base
    ? `<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="pt-BR" href="${base}/">
<link rel="alternate" hreflang="en" href="${base}/en/">
<meta property="og:url" content="${self}">
<meta property="og:image" content="${base}/img/og${isPt ? '' : '-en'}.png">
<meta name="twitter:card" content="summary_large_image">`
    : '';

  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(t.title)}</title>
<meta name="description" content="${e(t.description)}">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(t.title)}">
<meta property="og:description" content="${e(t.description)}">
${absolute}
<link rel="icon" href="${root}img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}fonts/mplus1-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}style.css">
<script src="${root}main.js" defer></script>
<script src="${root}chat.js" defer></script>
<script src="${root}contact.js" defer></script>
<script src="${root}stats.js" defer></script>
</head>
<body>
<a class="skip" href="#main">${e(t.skip)}</a>
<header class="top wrap">
  <a class="brand" href="#main">${e(site.name)}</a>
  <nav>${Object.entries(t.nav).map(([id, label]) => `<a href="#${id}">${e(label)}</a>`).join('')}</nav>
  <a class="lang" href="${otherHref}" lang="${t.other.lang}" hreflang="${t.other.lang}">${e(t.other.label)}</a>
</header>

<main id="main">
<section class="hero">
  <canvas id="rain" aria-hidden="true"></canvas>
  <div class="wrap">
    <div>
      <h1>${e(t.hero.title)}</h1>
      <p>${e(t.hero.text)}</p>
    </div>
    <div class="choice">
      <p>${e(t.hero.choose)}</p>
      <a class="button" href="#experience"><strong>${e(t.hero.job[0])}</strong> <span>${e(t.hero.job[1])}</span></a>
      <a class="button" href="#projects"><strong>${e(t.hero.project[0])}</strong> <span>${e(t.hero.project[1])}</span></a>
    </div>
  </div>
  <button id="toggle" type="button" hidden data-pause="${e(t.pause)}" data-play="${e(t.play)}">${e(t.pause)}</button>
</section>

<section class="wrap profiles" aria-label="${e(t.profiles.title)}">
  <a href="${site.github}"><strong>GitHub</strong><span>${e(t.profiles.github)}</span></a>
  <a href="${site.linkedin}"><strong>LinkedIn</strong><span>${e(t.profiles.linkedin)}</span></a>
  ${(isPt ? ['Pt', 'En'] : ['En', 'Pt']).map((k) => `<a href="${root}${site.cv[k.toLowerCase()]}" download><strong lang="${k === 'Pt' ? 'pt-BR' : 'en'}">${e(t.profiles[`cv${k}`][0])}</strong><span>${e(t.profiles[`cv${k}`][1])}</span></a>`).join('\n  ')}
</section>

<section class="wrap block" id="projects">
  <h2>${e(t.projects.title)}</h2>
  ${t.projects.featured.map((p) => `<article class="featured">
    <a class="shot" href="${p.links.demo}" tabindex="-1" aria-hidden="true"><img src="${root}img/${p.img}" width="${p.size[0]}" height="${p.size[1]}" alt="" loading="lazy"></a>
    <div class="about">
      <h3>${e(p.name)}</h3>
      <p class="context">${e(p.context)}</p>
      <p>${e(p.text)}</p>
      ${projectLinks(p, t)}
    </div>
    <div class="how">
      ${list(p.points)}
      <p class="stack">${e(p.stack)}</p>
    </div>
  </article>`).join('\n  ')}
  <article class="ai-demo">
    <div>
      <h3>${e(t.projects.assistant.name)}</h3>
      <p class="context">${e(t.projects.assistant.context)}</p>
      <p>${e(t.projects.assistant.text)}</p>
      <div class="asks">${t.chat.asks.map((q) => `<button type="button" data-ask>${e(q)}</button>`).join('')}</div>
    </div>
    <div class="how">
      ${list(t.projects.assistant.points)}
      <p class="stack">${e(t.projects.assistant.stack)}</p>
    </div>
  </article>
  <p class="links all"><a href="${site.github}?tab=repositories">${e(t.projects.all)}</a></p>
</section>

<section class="field" id="experience">
  <div class="wrap">
  <h2>${e(t.experience.title)}</h2>
  ${t.experience.items.map((x) => `<article class="job">
    <h3>${e(x.role)}</h3>
    <p class="context">${e(x.where)}. ${e(x.when)}.</p>
    ${x.wins ? `<div class="wins">${x.wins.map(([h, d]) => `<div><h4>${e(h)}</h4><p>${e(d)}</p></div>`).join('')}</div>` : `<p>${e(x.points[0])}</p>`}
  </article>`).join('\n  ')}
  </div>
</section>

<section class="wrap block" id="skills">
  <h2>${e(t.skills.title)}</h2>
  <dl class="skills">${t.skills.rows.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>
</section>

<section class="wrap block" id="contact">
  <h2>${e(t.contact.title)}</h2>
  <div class="paths">${['job', 'project'].map((k) => `<div>
    <h3>${e(t.contact[k].title)}</h3>
    <p>${e(t.contact[k].text)}</p>
    <a class="button" data-topic="${k}" href="mailto:${site.email}?subject=${encodeURIComponent(t.contact[k].subject)}"><strong>${e(t.contact[k].button)}</strong></a>
  </div>`).join('')}</div>
  <form id="write" novalidate hidden>
    <h3>${e(t.contact.form.title)}</h3>
    <label for="write-email">${e(t.contact.form.email)}</label>
    <input id="write-email" name="email" type="email" autocomplete="email" maxlength="254" required aria-describedby="email-hint write-status">
    <p id="email-hint" aria-live="polite"></p>
    <label for="write-message">${e(t.contact.form.message)}</label>
    <textarea id="write-message" name="message" rows="6" maxlength="3000" required aria-describedby="write-status"></textarea>
    <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <div><button class="button" type="submit">${e(t.contact.form.send)}</button><p>${e(t.contact.form.note)}</p></div>
    <p id="write-status" role="status"></p>
  </form>
  <script type="application/json" id="write-text">${JSON.stringify({ ...t.contact.form, to: site.email }).replace(/</g, '\\u003c')}</script>
  <div class="reach">
    <p class="mail">${site.email.replace('@', '<wbr>@')}</p>
    <button id="copy" type="button" data-email="${site.email}" data-done="${e(t.contact.copied)}" data-fail="${e(t.contact.copyFail)}">${e(t.contact.copy)}</button>
    <p class="links"><a href="${site.linkedin}">LinkedIn</a><a href="${site.github}">GitHub</a></p>
    <p id="copied" role="status"></p>
  </div>
</section>
</main>

<footer class="wrap"><span>${e(site.name)}</span><a href="#top">${e(t.toTop)}</a><span lang="en">There is no spoon.</span><p>${e(t.privacy)}</p></footer>

<div class="float">
<a id="to-top" class="button" href="#top" aria-label="${e(t.toTop)}" title="${e(t.toTop)}" hidden><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M10 18V3M3.5 9.5 10 3l6.5 6.5"/></svg></a>
<button id="chat-open" class="button" type="button" hidden aria-expanded="false" aria-controls="chat" aria-label="${e(t.chat.open.join(' '))}"><strong>${e(t.chat.open[0])}</strong></button>
</div>
<section id="chat" role="dialog" aria-labelledby="chat-title" hidden>
  <header>
    <h2 id="chat-title">${e(t.chat.title)}</h2>
    <button id="chat-reset" type="button" hidden>${e(t.chat.reset)}</button>
    <button id="chat-close" type="button">${e(t.chat.close)}</button>
  </header>
  <div id="chat-log" role="log" aria-live="polite" tabindex="0" aria-label="${e(t.chat.title)}"></div>
  <form id="chat-form">
    <label for="chat-input">${e(t.chat.label)}</label>
    <div><textarea id="chat-input" rows="2" maxlength="500" placeholder="${e(t.chat.placeholder)}"></textarea><button id="chat-send" type="submit">${e(t.chat.send)}</button></div>
    <p>${e(t.chat.note)}</p>
  </form>
</section>
<script type="application/json" id="chat-text">${JSON.stringify(t.chat).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

mkdirSync(new URL('./site/en/', import.meta.url), { recursive: true });
writeFileSync(new URL('./site/index.html', import.meta.url), page(pt));
writeFileSync(new URL('./site/en/index.html', import.meta.url), page(en));
console.log('OK: site/index.html, site/en/index.html');
