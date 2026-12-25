// Todo o texto do site fica aqui. Depois de editar, rode: node build.mjs

export const site = {
  // Endereço usado na imagem de prévia (LinkedIn/WhatsApp) e na ligação PT/EN no Google.
  // Na Vercel é preenchido sozinho; preencha aqui só para forçar outro domínio.
  url: '',
  name: 'Enrique Ribeiro',
  email: 'enriquesalesenriquesales@gmail.com',
  linkedin: 'https://www.linkedin.com/in/enriquessribeiro',
  github: 'https://github.com/enriquessribeiro',
  // Gerados por cv.mjs
  cv: { pt: 'cv/Curriculo_Enrique_Ribeiro.pdf', en: 'cv/Enrique_Ribeiro_Resume.pdf' },
};

const links = {
  spherex: { demo: 'https://enriquessribeiro.github.io/spherex-viewer/', code: 'https://github.com/enriquessribeiro/spherex-viewer' },
  cars: { demo: 'https://car-battles.vercel.app' },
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
  profiles: { title: 'Perfis e currículo', github: 'Ver meus projetos', linkedin: 'Ver meu perfil', cvPt: ['Currículo', 'Baixar PDF em português'], cvEn: ['Resume', 'Baixar PDF em inglês'] },
  toTop: 'Voltar ao topo',
  privacy: 'Este site conta acessos sem usar cookies nem guardar seu IP.',
  hero: {
    title: 'Enrique Ribeiro, Software Engineer & AI',
    text: 'Transformo processos manuais em sistemas e automações. Estudo Engenharia de Computação no IFPB e trabalho com desenvolvimento e TI no Colégio Panorama, em Campina Grande, PB.',
    choose: 'O que traz você aqui?',
    job: ['Tenho uma vaga', 'Ver minha experiência'],
    project: ['Tenho um projeto', 'Ver o que já construí'],
  },
  projects: {
    title: 'Projetos',
    demo: 'Abrir site', code: 'Ver código',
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
    assistant: {
      name: 'Assistente de IA', context: 'Integrado a este site com a API do Gemini',
      text: 'Um chatbot que responde a recrutadores e clientes sobre meu trabalho, em português e inglês. Escolha uma pergunta e teste agora:',
      points: [
        'Responde com base no conteúdo do site e indica meu e-mail quando não sabe',
        'A chave da API fica só no servidor, e a resposta aparece enquanto é escrita',
        'Limite de uso por visitante, tratamento de erros e testes automatizados',
      ],
      stack: 'JavaScript, Node.js, API do Gemini, Claude Code',
    },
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
      ['Inteligência artificial', 'Integração com APIs de IA (Gemini) e agentes de código: Claude Code, Antigravity, Codex, OpenCode'],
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
    form: {
      title: 'Escreva para mim', email: 'Seu e-mail', message: 'Sua mensagem', send: 'Enviar mensagem', sending: 'Enviando…',
      note: 'Uso seu e-mail só para responder.',
      placeholders: { job: 'Conte sobre a vaga: empresa, atividades, local e horário', project: 'Conte sobre o projeto: o que precisa e para quando' },
      suggest: 'Você quis dizer', fallback: 'Abrir no meu programa de e-mail', subject: 'Contato pelo portfólio',
      sent: 'Mensagem enviada! Vou responder para {email}.',
      errors: {
        email: 'Confira seu e-mail. O formato é nome@empresa.com.',
        domain: 'Esse endereço não recebe e-mails. Confira a parte depois do @.',
        message: 'Escreva uma mensagem de 10 a 3.000 caracteres.',
        too_many: 'Você já enviou várias mensagens. Tente de novo em uma hora ou use seu e-mail.',
        unavailable: 'Não consegui enviar agora, e sua mensagem continua aqui.',
      },
    },
    copy: 'Copiar e-mail', copied: 'E-mail copiado', copyFail: 'Não foi possível copiar. Selecione o endereço e copie.',
  },
  chat: {
    lang: 'pt',
    open: ['Perguntar', 'sobre mim'],
    title: 'Pergunte sobre o Enrique',
    close: 'Fechar', reset: 'Limpar', send: 'Enviar', retry: 'Tentar de novo',
    label: 'Sua pergunta', placeholder: 'Escreva sua pergunta',
    you: 'Você', bot: 'Assistente', thinking: 'Escrevendo…',
    hello: 'Oi! Sou um assistente de IA e respondo com base no que está neste site. Descreva sua vaga ou projeto, ou escolha uma pergunta.',
    asks: ['Com quais tecnologias ele trabalha?', 'O que ele faz no Colégio Panorama?', 'Tenho um projeto. Ele pode ajudar?'],
    note: 'Respostas do Google Gemini, que podem conter erros. A conversa fica salva por 30 dias para eu melhorar o assistente. Não envie dados pessoais.',
    errors: {
      unavailable: `Não consegui responder agora. Tente de novo ou escreva para ${site.email}.`,
      busy: 'O assistente recebeu perguntas demais agora. Tente de novo em um minuto.',
      too_many: `Você chegou ao limite de perguntas por enquanto. Volte em 5 minutos ou escreva para ${site.email}.`,
      not_configured: `O assistente está desligado no momento. Escreva para ${site.email}.`,
      blocked: 'Não posso responder a essa pergunta. Tente outra sobre o trabalho do Enrique.',
      invalid: 'Não entendi a mensagem. Escreva uma pergunta de até 500 caracteres.',
    },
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
  profiles: { title: 'Profiles and resume', github: 'See my projects', linkedin: 'See my profile', cvPt: ['Currículo', 'Download PDF in Portuguese'], cvEn: ['Resume', 'Download PDF in English'] },
  toTop: 'Back to top',
  privacy: 'This site counts visits without cookies and without storing your IP address.',
  hero: {
    title: 'Enrique Ribeiro, Software Engineer & AI',
    text: 'I turn manual processes into software and automation. I study Computer Engineering at IFPB and work in software development and IT at Colégio Panorama, a school in Campina Grande, Brazil.',
    choose: 'What brings you here?',
    job: ['I have a job opening', 'See my experience'],
    project: ['I have a project', 'See what I’ve built'],
  },
  projects: {
    title: 'Projects',
    demo: 'Open site', code: 'View code',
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
    assistant: {
      name: 'AI assistant', context: 'Built into this site with the Gemini API',
      text: 'A chatbot that answers recruiters and clients about my work, in English and Portuguese. Pick a question and try it now:',
      points: [
        'Answers from the site’s content and points to my email when it doesn’t know',
        'The API key stays on the server, and replies appear as they are written',
        'Per-visitor usage limit, error handling and automated tests',
      ],
      stack: 'JavaScript, Node.js, Gemini API, Claude Code',
    },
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
      ['Artificial intelligence', 'AI API integration (Gemini) and coding agents: Claude Code, Antigravity, Codex, OpenCode'],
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
    form: {
      title: 'Write to me', email: 'Your email', message: 'Your message', send: 'Send message', sending: 'Sending…',
      note: 'I only use your email to reply.',
      placeholders: { job: 'Tell me about the job: company, tasks, location and hours', project: 'Tell me about the project: what you need and by when' },
      suggest: 'Did you mean', fallback: 'Open in my email app', subject: 'Contact from your portfolio',
      sent: 'Message sent! I’ll reply to {email}.',
      errors: {
        email: 'Check your email. The format is name@company.com.',
        domain: 'That address can’t receive email. Check the part after the @.',
        message: 'Write a message of 10 to 3,000 characters.',
        too_many: 'You’ve sent several messages already. Try again in an hour or use your email.',
        unavailable: 'I couldn’t send it just now. Your message is still here.',
      },
    },
    copy: 'Copy email', copied: 'Email copied', copyFail: 'Could not copy. Select the address and copy it.',
  },
  chat: {
    lang: 'en',
    open: ['Ask', 'about me'],
    title: 'Ask about Enrique',
    close: 'Close', reset: 'Clear', send: 'Send', retry: 'Try again',
    label: 'Your question', placeholder: 'Type your question',
    you: 'You', bot: 'Assistant', thinking: 'Writing…',
    hello: 'Hi! I’m an AI assistant, and I answer from what’s on this site. Describe your job opening or project, or pick a question.',
    asks: ['Which technologies does he work with?', 'What does he do at Colégio Panorama?', 'I have a project. Can he help?'],
    note: 'Answers come from Google Gemini and may contain mistakes. The chat is saved for 30 days so I can improve the assistant. Don’t send personal data.',
    errors: {
      unavailable: `I couldn’t answer just now. Try again or write to ${site.email}.`,
      busy: 'The assistant is getting too many questions right now. Try again in a minute.',
      too_many: `You’ve reached the question limit for now. Come back in 5 minutes or write to ${site.email}.`,
      not_configured: `The assistant is off at the moment. Write to ${site.email}.`,
      blocked: 'I can’t answer that one. Try another question about Enrique’s work.',
      invalid: 'I didn’t get that. Write a question of up to 500 characters.',
    },
  },
};
