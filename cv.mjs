// Gera os currículos para download em site/cv/. Uso: node cv.mjs (precisa do Chrome ou do Edge).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { site } from './content.mjs';

const stack = 'JavaScript, Node.js, Express, React, Python, Flask, Selenium, SQL, PostgreSQL, SQLite, GitHub Actions.';

const pt = {
  file: 'Curriculo_Enrique_Ribeiro.pdf', lang: 'pt-BR', doc: 'Currículo de Enrique Ribeiro',
  role: 'Software Engineer & AI | Estudante de Engenharia de Computação (IFPB)', place: 'Campina Grande, PB',
  summary: ['Resumo', 'Estudante de Engenharia de Computação no IFPB e estagiário de Desenvolvimento e TI no Colégio Panorama, onde transformo processos manuais em sistemas e automações. Participei do primeiro sistema de rematrícula online da escola, que atende mais de 1.000 alunos, e desenvolvi o SPHEREx Viewer, ferramenta web com dados reais da NASA feita para o NASA Space Apps Challenge 2026. Trabalho com Node.js, React, Python, PostgreSQL, testes automatizados e CI.'],
  sections: [
    ['Experiência profissional', [{
      name: 'Estagiário de Desenvolvimento e TI | Colégio Panorama', side: 'Campina Grande, PB | Maio de 2026 – Presente',
      points: [
        'Participei do desenvolvimento do primeiro sistema de rematrícula online da escola, que atende mais de 1.000 alunos e integra contrato, assinatura eletrônica e pagamento, reduzindo o trabalho da secretaria e da coordenação no período de matrículas.',
        'No sistema de matrículas, implementei a CI no GitHub Actions (testes automatizados com cobertura mínima e lint), o tratamento global de erros e um painel de indicadores com mapa da origem das matrículas por bairro.',
        'Otimizei um pipeline de processamento de notas fiscais, com redução de mais de 50% do tempo de execução por meio da otimização do processamento de dados e de paralelismo.',
        'Projetei a interface, as regras de negócio e as visualizações de um dashboard de Contas a Pagar, com métricas e gráficos interativos para a gestão de grandes volumes de parcelas.',
        'Desenvolvi novas funcionalidades e correções nos módulos financeiro, administrativo e pedagógico dos sistemas internos, ajustando fluxos, validações e regras de negócio.',
      ], note: `Stack: ${stack}`,
    }]],
    ['Projetos', [
      { name: 'SPHEREx Viewer | NASA Space Apps Challenge 2026', side: 'github.com/enriquessribeiro/spherex-viewer', points: [
        'Ferramenta web que exibe imagens infravermelhas reais do telescópio SPHEREx (NASA) época por época, revelando objetos que se movem ou mudam de brilho no céu.',
        'Construí o pipeline de dados em Python (Astropy, NumPy), a API em FastAPI e o frontend em TypeScript, com mais de 170 testes automatizados e validação científica que confirma o movimento de alvos conhecidos com erro abaixo de 0,2 pixel.',
      ] },
      { name: 'Assistente de IA do portfólio', side: 'JavaScript, Node.js, API do Gemini', points: [
        'Chatbot em português e inglês que responde a recrutadores e clientes com base no conteúdo do site, com respostas em tempo real, limite de uso e testes automatizados.',
      ] },
    ]],
    ['Formação acadêmica', [{ name: 'Bacharelado em Engenharia de Computação | IFPB', side: 'Fev. de 2026 – Dez. de 2030 (previsão)', note: 'Certificação: Introduction to Cybersecurity' }]],
  ],
  skills: ['Habilidades', [
    ['Linguagens', 'Python, JavaScript, TypeScript, SQL'], ['Web', 'Node.js, Express, Flask, FastAPI, APIs REST, React, HTML, CSS'],
    ['IA', 'integração com APIs de IA (Gemini), agentes de código (Claude Code, Antigravity, Codex, OpenCode)'],
    ['Dados', 'PostgreSQL, SQLite, Pandas, NumPy, Matplotlib'], ['Ferramentas', 'Git/GitHub, GitHub Actions (CI), pytest, Selenium, Linux, Scrum, Kanban'],
    ['Idiomas', 'Português (nativo), Inglês (profissional: leitura de documentação técnica e comunicação escrita)'],
  ]],
};

const en = {
  file: 'Enrique_Ribeiro_Resume.pdf', lang: 'en', doc: 'Enrique Ribeiro’s resume',
  role: 'Software Engineer & AI | Computer Engineering Student (IFPB)', place: 'Campina Grande, Brazil',
  summary: ['Summary', 'Computer Engineering student at the Federal Institute of Paraíba (IFPB) and Software Development & IT intern at Colégio Panorama, where I turn manual processes into software and automation. Helped build the school’s first online re-enrollment system, serving more than 1,000 students, and built SPHEREx Viewer, a web tool that uses real NASA data, for the NASA Space Apps Challenge 2026. I work with Node.js, React, Python, PostgreSQL, automated testing and CI.'],
  sections: [
    ['Experience', [{
      name: 'Software Development & IT Intern | Colégio Panorama', side: 'Campina Grande, Brazil | May 2026 – Present',
      points: [
        'Helped develop the school’s first online re-enrollment system, serving more than 1,000 students, with integrated contracts, e-signature and payments, reducing the administrative and academic staff’s workload during enrollment season.',
        'Implemented the enrollment system’s CI pipeline on GitHub Actions (automated tests with minimum coverage and linting), global error handling, and a KPI dashboard mapping enrollments by neighborhood.',
        'Optimized an invoice processing pipeline, cutting runtime by more than 50% through more efficient data processing and parallelization.',
        'Designed the UI, business rules and visualizations of an Accounts Payable dashboard with interactive metrics and charts for managing large volumes of installments.',
        'Built new features and fixes across the financial, administrative and academic modules of internal systems, refining workflows, validations and business rules.',
      ], note: `Stack: ${stack}`,
    }]],
    ['Projects', [
      { name: 'SPHEREx Viewer | NASA Space Apps Challenge 2026', side: 'github.com/enriquessribeiro/spherex-viewer', points: [
        'Web tool that displays real infrared images from NASA’s SPHEREx space telescope epoch by epoch, revealing objects that move or change brightness in the sky.',
        'Built the Python data pipeline (Astropy, NumPy), the FastAPI backend and the TypeScript frontend, with 170+ automated tests and scientific validation confirming the motion of known targets to within 0.2 pixel.',
      ] },
      { name: 'Portfolio AI assistant', side: 'JavaScript, Node.js, Gemini API', points: [
        'Chatbot in Portuguese and English that answers recruiters and clients from the site’s content, with streamed replies, usage limits and automated tests.',
      ] },
    ]],
    ['Education', [{ name: 'B.S. in Computer Engineering | Federal Institute of Paraíba (IFPB)', side: 'Feb 2026 – Dec 2030 (expected)', note: 'Certification: Introduction to Cybersecurity' }]],
  ],
  skills: ['Skills', [
    ['Languages', 'Python, JavaScript, TypeScript, SQL'], ['Web', 'Node.js, Express, Flask, FastAPI, REST APIs, React, HTML, CSS'],
    ['AI', 'AI API integration (Gemini), coding agents (Claude Code, Antigravity, Codex, OpenCode)'],
    ['Data', 'PostgreSQL, SQLite, Pandas, NumPy, Matplotlib'], ['Tools', 'Git/GitHub, GitHub Actions (CI), pytest, Selenium, Linux, Scrum, Kanban'],
    ['Spoken languages', 'Portuguese (native), English (professional working proficiency)'],
  ]],
};

const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const link = (href) => `<a href="${href}">${href.replace(/^(https:\/\/(www\.)?|mailto:)/, '')}</a>`;
const html = (c) => `<!DOCTYPE html><html lang="${c.lang}"><meta charset="utf-8"><title>${e(c.doc)}</title><style>
@page { size: A4; margin: 13mm 16mm; }
* { margin: 0; box-sizing: border-box; }
body { font: 9.7pt/1.4 Calibri, Carlito, Arial, sans-serif; font-variant-ligatures: none; color: #111; }
header { text-align: center; } h1 { font-size: 18pt; line-height: 1.2; } .role { font-size: 11pt; font-weight: 700; }
a { color: inherit; text-decoration: none; }
h2 { margin: 9pt 0 4pt; padding-bottom: 1.5pt; border-bottom: .8pt solid #111; font-size: 11pt; text-transform: uppercase; break-after: avoid; }
.line { display: flex; justify-content: space-between; gap: 12pt; } .line span { flex: none; } h3 { font-size: 10pt; }
article + article { margin-top: 5pt; } ul { padding-left: 13pt; } li { margin-top: 2pt; } .note { margin-top: 3pt; }
</style><header><h1>Enrique dos Santos Sales Ribeiro</h1><p class="role">${e(c.role)}</p>
<p>${e(c.place)} • ${link(`mailto:${site.email}`)}</p><p>${link(site.linkedin)} • ${link(site.github)}</p></header>
<h2>${c.summary[0]}</h2><p>${e(c.summary[1])}</p>
${c.sections.map(([title, items]) => `<h2>${title}</h2>${items.map((x) => `<article><div class="line"><h3>${e(x.name)}</h3><span>${e(x.side)}</span></div>${x.points ? `<ul>${x.points.map((p) => `<li>${e(p)}</li>`).join('')}</ul>` : ''}${x.note ? `<p class="note">${e(x.note)}</p>` : ''}</article>`).join('')}`).join('')}
<h2>${c.skills[0]}</h2>${c.skills[1].map(([k, v]) => `<p><b>${k}:</b> ${e(v)}</p>`).join('')}</html>`;

const browser = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => p && existsSync(p));
if (!browser) throw new Error('Chrome ou Edge não encontrado. Informe o caminho na variável CHROME.');

const temp = mkdtempSync(join(tmpdir(), 'cv-'));
for (const c of [pt, en]) {
  const source = join(temp, `${c.lang}.html`);
  writeFileSync(source, html(c));
  const out = fileURLToPath(new URL(`./site/cv/${c.file}`, import.meta.url));
  execFileSync(browser, ['--headless', '--disable-gpu', `--user-data-dir=${join(temp, 'perfil')}`, '--no-pdf-header-footer', `--print-to-pdf=${out}`, pathToFileURL(source).href], { stdio: 'ignore' });
  console.log('OK:', c.file);
}
rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
