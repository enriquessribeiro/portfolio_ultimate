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
  const base = site.url.replace(/\/$/, '');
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
      <a class="pill red" href="#experience"><strong>${e(t.hero.job[0])}</strong> <span>${e(t.hero.job[1])}</span></a>
      <a class="pill blue" href="#projects"><strong>${e(t.hero.project[0])}</strong> <span>${e(t.hero.project[1])}</span></a>
    </div>
  </div>
  <button id="toggle" type="button" hidden data-pause="${e(t.pause)}" data-play="${e(t.play)}">${e(t.pause)}</button>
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
  <div class="more">${t.projects.more.map((p) => `<article>
    <h3>${e(p.name)}</h3>
    <p>${e(p.text)}</p>
    <p class="stack">${e(p.stack)}</p>
    ${projectLinks(p, t)}
  </article>`).join('')}</div>
  <p class="links"><a href="${site.github}?tab=repositories">${e(t.projects.all)}</a></p>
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
  <div class="paths">${[['job', 'red'], ['project', 'blue']].map(([k, color]) => `<div>
    <h3>${e(t.contact[k].title)}</h3>
    <p>${e(t.contact[k].text)}</p>
    <a class="pill ${color}" href="mailto:${site.email}?subject=${encodeURIComponent(t.contact[k].subject)}"><strong>${e(t.contact[k].button)}</strong></a>
  </div>`).join('')}</div>
  <div class="reach">
    <p class="mail">${site.email.replace('@', '<wbr>@')}</p>
    <button id="copy" type="button" data-email="${site.email}" data-done="${e(t.contact.copied)}" data-fail="${e(t.contact.copyFail)}">${e(t.contact.copy)}</button>
    <p class="links"><a href="${site.linkedin}">LinkedIn</a><a href="${site.github}">GitHub</a></p>
    <p id="copied" role="status"></p>
  </div>
</section>
</main>

<footer class="wrap"><span>${e(site.name)}</span><span lang="en">There is no spoon.</span></footer>
</body>
</html>
`;
}

mkdirSync(new URL('./site/en/', import.meta.url), { recursive: true });
writeFileSync(new URL('./site/index.html', import.meta.url), page(pt));
writeFileSync(new URL('./site/en/index.html', import.meta.url), page(en));
console.log('OK: site/index.html, site/en/index.html');
