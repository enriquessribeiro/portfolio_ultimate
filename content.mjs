// Todo o texto do site fica aqui. Depois de editar, rode: node build.mjs

export const site = {
  // Preencha com o endereço final (ex.: 'https://enriqueribeiro.vercel.app') para
  // ativar a imagem de prévia no LinkedIn/WhatsApp e a ligação PT/EN no Google.
  url: '',
  name: 'Enrique Ribeiro',
  email: 'enriquesalesenriquesales@gmail.com',
  linkedin: 'https://www.linkedin.com/in/enriquessribeiro',
  github: 'https://github.com/enriquessribeiro',
};

const links = {
  spherex: { demo: 'https://enriquessribeiro.github.io/spherex-viewer/', code: 'https://github.com/enriquessribeiro/spherex-viewer' },
  cars: { demo: 'https://car-battles.vercel.app' },
  nanami: { code: 'https://github.com/enriquessribeiro/nanami-site' },
  navehub: { demo: 'https://navehubfe.vercel.app', front: 'https://github.com/enriquessribeiro/navehub_fe', back: 'https://github.com/enriquessribeiro/navehub_backend' },
};

export const pt = {
  lang: 'pt-BR',
  title: 'Enrique Ribeiro, Software Engineer & AI',
  description: 'Software Engineer & AI em Campina Grande, PB. Sistemas web, automações e dashboards com Node.js, React, Python e PostgreSQL.',
  skip: 'Pular para o conteúdo',
  nav: { projects: 'Projetos', experience: 'Experiência', skills: 'Habilidades', contact: 'Contato' },
  other: { label: 'English', lang: 'en' },
  pause: 'Pausar animação',
  play: 'Retomar animação',
  hero: {
    title: 'Enrique Ribeiro, Software Engineer & AI',
    text: 'Transformo processos manuais em sistemas e automações. Estudo Engenharia de Computação no IFPB e trabalho com desenvolvimento e TI no Colégio Panorama, em Campina Grande, PB.',
    choose: 'O que traz você aqui?',
    job: ['Tenho uma vaga', 'Ver minha experiência'],
    project: ['Tenho um projeto', 'Ver o que já construí'],
  },
  projects: {
    title: 'Projetos',
    demo: 'Abrir site', code: 'Ver código', front: 'Código do frontend', back: 'Código do backend',
    featured: [
      {
        name: 'SPHEREx Viewer', context: 'NASA Space Apps Challenge 2026', img: 'spherex-pt.jpg', size: [1440, 900],
        text: 'Transforma imagens reais do telescópio SPHEREx, da NASA, em um filme curto do céu, para qualquer pessoa ver o que se moveu ou mudou de brilho.',
        points: [
          'Pipeline em Python que consulta o arquivo da NASA, alinha centenas de exposições e as combina por época',
          'Mais de 170 testes automatizados e validação científica com erro abaixo de 0,2 pixel em alvos conhecidos',
          'Atualização automática a cada 3 dias, publicada só quando os testes científicos passam',
        ],
        stack: 'Python, Astropy, NumPy, FastAPI, TypeScript, Vite, GitHub Actions', links: links.spherex,
      },
      {
        name: 'Car Battles', context: 'Projeto de estudo, em produção', img: 'car-battles.jpg', size: [1200, 630],
        text: 'Plataforma de votação em que dois carros reais se enfrentam por 4 dias. O placar só aparece depois do voto.',
        points: [
          'Cena 3D com carros gerados por código a partir de dimensões reais',
          'Regras de votação garantidas no próprio banco, com RLS, triggers e tarefas agendadas',
          'Login sem senha, testes de ponta a ponta na CI, monitoramento e backups diários criptografados',
        ],
        stack: 'React, TypeScript, Three.js, Tailwind, Supabase, PostgreSQL, Playwright', links: links.cars,
      },
    ],
    more: [
      {
        name: 'Nanami', text: 'Loja completa com catálogo, fechamento do pedido pelo WhatsApp e painel administrativo próprio, com login e envio de fotos.',
        stack: 'React, Vite, Tailwind, Express, SQLite, Docker', links: links.nanami,
      },
      {
        name: 'NaveHub', text: 'Plataforma de estudos com questões, redação e painel de desempenho para o aluno.',
        stack: 'React, TypeScript, Supabase, Express, Prisma, PostgreSQL', links: links.navehub,
      },
    ],
    all: 'Ver todos no GitHub',
  },
  experience: {
    title: 'Experiência e formação',
    items: [
      {
        when: 'Maio de 2026 até hoje', role: 'Estagiário de Desenvolvimento e TI', where: 'Colégio Panorama, Campina Grande, PB',
        wins: [
          ['Rematrícula online para mais de 1.000 alunos', 'Participei do desenvolvimento do primeiro sistema de rematrícula online da escola, com contrato, assinatura eletrônica e pagamento integrados, reduzindo o trabalho da secretaria e da coordenação no período de matrículas.'],
          ['Redução de mais de 50% do tempo no pipeline de notas fiscais', 'Otimizei o processamento dos dados e paralelizei as etapas.'],
          ['Testes e indicadores nas matrículas', 'Implementei a CI no GitHub Actions, o tratamento global de erros e um painel com mapa das matrículas por bairro.'],
          ['Dashboard de Contas a Pagar', 'Projetei a interface, as regras de negócio e os gráficos para a gestão de grandes volumes de parcelas.'],
          ['Sistemas internos', 'Desenvolvi funcionalidades e correções nos módulos financeiro, administrativo e pedagógico.'],
        ],
      },
      {
        when: 'Fev. de 2026 a dez. de 2030 (previsão)', role: 'Bacharelado em Engenharia de Computação', where: 'Instituto Federal da Paraíba (IFPB)',
        points: ['Certificação complementar: Introduction to Cybersecurity.'],
      },
    ],
  },
  skills: {
    title: 'Habilidades',
    rows: [
      ['Linguagens', 'Python, JavaScript, TypeScript, SQL'],
      ['Frontend', 'React, Vite, Tailwind CSS, Three.js, HTML, CSS'],
      ['Backend', 'Node.js, Express, FastAPI, Flask, Prisma, APIs REST'],
      ['Dados', 'PostgreSQL, SQLite, Supabase, Pandas, NumPy, Matplotlib'],
      ['Qualidade e deploy', 'GitHub Actions, pytest, Playwright, Selenium, Docker, Vercel, Render, Linux'],
      ['Agentes de código', 'Claude Code, Antigravity, Codex, OpenCode'],
      ['Métodos', 'Scrum, Kanban'],
      ['Idiomas', 'Português (nativo), inglês (profissional)'],
    ],
  },
  contact: {
    title: 'Contato',
    job: {
      title: 'Tem uma vaga?',
      text: 'Procuro estágio ou posição júnior em desenvolvimento de software, em um time onde eu possa resolver problemas reais e continuar evoluindo.',
      button: 'Escrever sobre a vaga', subject: 'Vaga para Enrique Ribeiro',
    },
    project: {
      title: 'Tem um projeto?',
      text: 'Faço freelas de sites e sistemas web, automação de tarefas, integração de APIs, dashboards e análise de dados.',
      button: 'Escrever sobre o projeto', subject: 'Projeto para Enrique Ribeiro',
    },
    copy: 'Copiar e-mail', copied: 'E-mail copiado', copyFail: 'Não foi possível copiar. Selecione o endereço e copie.',
  },
};

export const en = {
  lang: 'en',
  title: 'Enrique Ribeiro, Software Engineer & AI',
  description: 'Software Engineer & AI in Campina Grande, Brazil. Web systems, automation and dashboards with Node.js, React, Python and PostgreSQL.',
  skip: 'Skip to content',
  nav: { projects: 'Projects', experience: 'Experience', skills: 'Skills', contact: 'Contact' },
  other: { label: 'Português', lang: 'pt-BR' },
  pause: 'Pause animation',
  play: 'Resume animation',
  hero: {
    title: 'Enrique Ribeiro, Software Engineer & AI',
    text: 'I turn manual processes into software and automation. I study Computer Engineering at IFPB and work in software development and IT at Colégio Panorama, a school in Campina Grande, Brazil.',
    choose: 'What brings you here?',
    job: ['I have a job opening', 'See my experience'],
    project: ['I have a project', 'See what I’ve built'],
  },
  projects: {
    title: 'Projects',
    demo: 'Open site', code: 'View code', front: 'Frontend code', back: 'Backend code',
    featured: [
      {
        name: 'SPHEREx Viewer', context: 'NASA Space Apps Challenge 2026', img: 'spherex-en.jpg', size: [1440, 900],
        text: 'Turns real images from NASA’s SPHEREx telescope into a short movie of the sky, so anyone can see what moved or changed brightness.',
        points: [
          'Python pipeline that queries NASA’s archive, aligns hundreds of exposures and stacks them by epoch',
          'More than 170 automated tests, and scientific validation to within 0.2 pixel on known targets',
          'Updates itself every 3 days and publishes only when the science tests pass',
        ],
        stack: 'Python, Astropy, NumPy, FastAPI, TypeScript, Vite, GitHub Actions', links: links.spherex,
      },
      {
        name: 'Car Battles', context: 'Study project, live in production', img: 'car-battles.jpg', size: [1200, 630],
        text: 'A voting platform where two real cars face off for 4 days. The score is revealed only after you vote.',
        points: [
          '3D scene with cars generated in code from real dimensions',
          'Voting rules enforced in the database itself, with RLS, triggers and scheduled jobs',
          'Passwordless login, end-to-end tests in CI, monitoring and encrypted daily backups',
        ],
        stack: 'React, TypeScript, Three.js, Tailwind, Supabase, PostgreSQL, Playwright', links: links.cars,
      },
    ],
    more: [
      {
        name: 'Nanami', text: 'Full-stack store with a product catalog, WhatsApp checkout and its own admin dashboard, with login and photo uploads.',
        stack: 'React, Vite, Tailwind, Express, SQLite, Docker', links: links.nanami,
      },
      {
        name: 'NaveHub', text: 'Study platform with practice questions, essay writing and a performance dashboard for students.',
        stack: 'React, TypeScript, Supabase, Express, Prisma, PostgreSQL', links: links.navehub,
      },
    ],
    all: 'See everything on GitHub',
  },
  experience: {
    title: 'Experience and education',
    items: [
      {
        when: 'May 2026 to present', role: 'Software Development and IT Intern', where: 'Colégio Panorama, Campina Grande, Brazil',
        wins: [
          ['Online re-enrollment for more than 1,000 students', 'Helped develop the school’s first online re-enrollment system, with integrated contracts, e-signature and payments, reducing the administrative and academic staff’s workload during enrollment season.'],
          ['Invoice pipeline runtime cut by more than 50%', 'Made the data processing more efficient and ran its steps in parallel.'],
          ['Tests and metrics for enrollment', 'Set up CI on GitHub Actions, global error handling and a dashboard that maps enrollments by neighborhood.'],
          ['Accounts Payable dashboard', 'Designed the UI, business rules and charts for managing large volumes of installments.'],
          ['Internal systems', 'Built features and fixes across the financial, administrative and academic modules.'],
        ],
      },
      {
        when: 'Feb 2026 to Dec 2030 (expected)', role: 'B.S. in Computer Engineering', where: 'Federal Institute of Paraíba (IFPB)',
        points: ['Additional certification: Introduction to Cybersecurity.'],
      },
    ],
  },
  skills: {
    title: 'Skills',
    rows: [
      ['Languages', 'Python, JavaScript, TypeScript, SQL'],
      ['Frontend', 'React, Vite, Tailwind CSS, Three.js, HTML, CSS'],
      ['Backend', 'Node.js, Express, FastAPI, Flask, Prisma, REST APIs'],
      ['Data', 'PostgreSQL, SQLite, Supabase, Pandas, NumPy, Matplotlib'],
      ['Quality and deployment', 'GitHub Actions, pytest, Playwright, Selenium, Docker, Vercel, Render, Linux'],
      ['Coding agents', 'Claude Code, Antigravity, Codex, OpenCode'],
      ['Methods', 'Scrum, Kanban'],
      ['Spoken languages', 'Portuguese (native), English (professional)'],
    ],
  },
  contact: {
    title: 'Contact',
    job: {
      title: 'Have a job opening?',
      text: 'I’m looking for an internship or junior role in software development, on a team where I can solve real problems and keep growing.',
      button: 'Write about the job', subject: 'Job opening for Enrique Ribeiro',
    },
    project: {
      title: 'Have a project?',
      text: 'I freelance on websites and web systems, task automation, API integration, dashboards and data analysis.',
      button: 'Write about the project', subject: 'Project for Enrique Ribeiro',
    },
    copy: 'Copy email', copied: 'Email copied', copyFail: 'Could not copy. Select the address and copy it.',
  },
};
