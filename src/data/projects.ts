export type Project = {
  slug: string;
  title: string;
  client: string;
  year: string;
  tagline: string;
  tags: string[];
  stack: string[];
  stat: { value: string; label: string };
  accent: string;
  links: { label: string; href: string }[];
  caseStudy?: CaseStudy;
};

export type OtherProject = { name: string; text: string; stack: string[]; year: string; href: string };

export type CaseStudy = {
  summary: string;
  role: string;
  team: string;
  problem: string[];
  responsibilities: string[];
  architecture: {
    caption: string;
    tiers: { label: string; flow?: string; nodes: { name: string; detail?: string }[] }[];
    delivery: { name: string; detail: string }[];
  };
  decisions: { title: string; text: string }[];
  stackGroups: { label: string; items: string[] }[];
  screens: { title: string; caption: string; src?: string }[];
  /** Objetivo de Desenvolvimento Sustentável (ONU) atendido pelo projeto. */
  sdg?: {
    goal: number;
    target: string;
    name: string;
    color: string;
    targetText: string;
    contribution: string[];
  };
  /** Chamada real à API do projeto (pedido e resposta copiados de uma execução local). */
  apiDemo?: {
    method: string;
    path: string;
    latency: string;
    input: { id: number; title: string; rating: number }[];
    output: string[];
    note: string;
  };
  /** Prints de celular (390x844 @2x), exibidos em molduras de telefone. */
  mobileScreens?: { title: string; src: string }[];
  /** Trace de exemplo para a animação de observabilidade (tempos em ms). */
  trace?: {
    request: string;
    total: number;
    spans: { name: string; start: number; dur: number; depth: number; kind?: "db" | "slow" }[];
    log: string;
  };
  results: { value: string; label: string }[];
  learnings: string[];
  /** Filme de apresentação (motion graphics) no lugar do encarte. Dados vêm de telas reais com dados fictícios. */
  film?: Film;
};

/** Cada cena tem um texto (rótulo + título + linha de apoio) e uma "tela" animada do tipo `kind`. */
type FilmText = { chapter: string; title: string; text: string; seconds: number };
export type FilmIcon = "lock" | "trace" | "cloud" | "edge" | "tenant" | "steps" | "funnel" | "agents" | "chart" | "users" | "angle" | "bolt";
export type FilmScene = FilmText &
  (
    | { kind: "title"; subtitle: string }
    | { kind: "before"; note: string; lines: string[]; /** "csv" = dado bruto em fonte mono, sem riscos */ style?: "note" | "csv" }
    | {
        kind: "kpis";
        /** "brl" = valores em centavos, mostrados como R$ */
        format?: "int" | "brl";
        items: { label: string; value: number; note: string; tone: "plain" | "blue" | "green" | "amber" | "red" }[];
        alert?: string;
        rows?: { product: string; current: number; min: number }[];
        /** Colunas por mês; cada série tem a sua cor (a primeira entra por cima das outras). */
        chart?: { heading: string; note?: string; months: string[]; series: { label: string; color: string; values: number[] }[] };
      }
    | {
        kind: "ledger";
        button: string;
        added: { product: string; category: string; qty: number; from: number; note: string };
        rows: { product: string; category: string; qty: number; from: number; note: string }[];
      }
    | { kind: "quote"; number: string; client: string; status: string; items: { name: string; qty: number; cents: number }[] }
    | { kind: "bars"; heading: string; note?: string; unit?: string; items: { label: string; value: number }[] }
    | {
        kind: "phone";
        /** Celular 1: agenda do mês com o dia de hoje e o evento. */
        month: string; firstWeekday: number; days: number; today: number; marked: number[];
        event: { name: string; time: string; place: string };
        /** Celular 2: versículo do dia, com o botão de compartilhar. */
        verse: { text: string; ref: string; button: string };
      }
    | { kind: "pipeline"; steps: { name: string; detail: string }[]; result: string }
    | {
        kind: "forecast";
        /** Série diária (%); a reta e a faixa de erro são calculadas no componente, por regressão linear. */
        label: string; history: number[]; days: number; limit: number; method: string;
      }
    | {
        kind: "reports";
        button: string;
        agents: string[];
        count: { label: string; from: number; to: number };
        score: { label: string; from: number; to: number };
        added: { period: string; title: string; summary: string; stars: number };
        rows: { period: string; title: string; summary: string; stars: number }[];
      }
    | {
        kind: "matrix";
        /** Amostra da matriz: `cols` × `rows` células, `fill` = fração preenchida. */
        cols: number; rows: number; fill: number;
        stats: { label: string; value: number; format?: "int" | "dec1"; suffix?: string }[];
      }
    | { kind: "ratings"; endpoint: string; items: { title: string; rating: number }[] }
    | { kind: "neighbors"; you: string; count: number; total: number; caption: string }
    | { kind: "ranking"; status: string; latency: number; items: string[]; note: string }
    | { kind: "pillars"; items: { title: string; text: string; icon: FilmIcon }[]; signoff: string }
  );
export type Film = { brand: [string, string]; /** Nota sobre a origem dos dados (padrão: "dados fictícios"). */ source?: string; mark: "box" | "heart" | "screen" | "play"; color: string; scenes: FilmScene[] };

export const projects: Project[] = [
  {
    slug: "stockflow",
    title: "StockFlow",
    client: "Pezão Sound",
    year: "2026",
    tagline:
      "Gestão de estoque para uma loja real de som automotivo, com observabilidade própria na AWS.",
    tags: ["Full stack", "Cloud", "Observabilidade"],
    stack: ["Java Spring", "React", "Terraform", "Ansible", "RabbitMQ", "Grafana"],
    stat: { value: "5", label: "módulos para a loja" },
    accent: "#ff5b2e",
    links: [{ label: "GitHub", href: "https://github.com/pezao-sound-projeto-de-extensao" }],
    caseStudy: {
      summary:
        "Sistema de gestão de estoque para a Pezão Sound, uma loja real de som automotivo. Projeto de extensão da SPTECH, construído do zero: API, interface, infraestrutura na AWS e uma plataforma de observabilidade própria.",
      role: "Desenvolvedor full stack",
      team: "5 pessoas · projeto de extensão · sprints",
      problem: [
        "A loja controlava produtos, orçamentos e encomendas de forma manual. Faltava uma visão confiável do que havia em estoque, do que entrava e do que saía.",
        "O objetivo era entregar um sistema que a equipe usasse no dia a dia e que o time conseguisse operar em produção, sabendo o que acontece em cada requisição.",
      ],
      responsibilities: [
        "Front-end em React: autor principal das telas de estoque, orçamentos, encomendas, permissões e relatórios",
        "Autenticação na API Spring com cookies HttpOnly e origem de CORS configurável",
        "Alertas de estoque baixo no back-end: view no MySQL, serviço, endpoint e testes",
        "Correções de movimentação e segurança na API, junto com o time",
        "Stack de logs da observabilidade: Loki, Alloy, dashboard no Grafana e leitor próprio de logs do RDS e do WAF",
        "Infraestrutura na AWS (Terraform, Ansible, Docker Swarm) e traces: feitos pelo time",
      ],
      architecture: {
        caption:
          "Produção em duas zonas de disponibilidade. O ALB envia /api para o back-end e o resto para o front. Cada zona roda o próprio Docker Swarm.",
        tiers: [
          { label: "Cliente", nodes: [{ name: "Navegador", detail: "React + Vite" }] },
          {
            label: "Borda",
            flow: "HTTPS",
            nodes: [
              { name: "WAF", detail: "filtra requisições" },
              { name: "ALB", detail: "/api → app · / → web" },
            ],
          },
          {
            label: "Aplicação · 2 AZs",
            flow: "Docker Swarm",
            nodes: [
              { name: "nginx", detail: "proxy do back-end" },
              { name: "API Spring", detail: "2 réplicas por AZ" },
              { name: "RabbitMQ", detail: "mensageria" },
              { name: "Front-end", detail: "worker do swarm" },
            ],
          },
          {
            label: "Dados",
            flow: "JDBC · SDK",
            nodes: [
              { name: "RDS MySQL", detail: "multi-AZ" },
              { name: "S3", detail: "arquivos e logs" },
            ],
          },
          {
            label: "Observabilidade",
            flow: "trace_id",
            nodes: [
              { name: "Fluent Bit", detail: "coleta de logs" },
              { name: "Alloy", detail: "OpenTelemetry" },
              { name: "Loki · Tempo · Mimir", detail: "logs · traces · métricas" },
              { name: "Grafana", detail: "dashboards e live tail" },
            ],
          },
        ],
        delivery: [
          { name: "terraform apply", detail: "rede, EC2, RDS e ECR" },
          { name: "GitHub Actions", detail: "build das imagens → ECR" },
          { name: "Ansible · db.yml", detail: "script do banco no RDS" },
          { name: "Ansible · deploy.yml", detail: "Docker, swarms e stack" },
        ],
      },
      decisions: [
        {
          title: "Tokens fora do JavaScript",
          text: "A sessão vive em cookies HttpOnly. Quando a API responde 401, o cliente chama /auth/refresh uma única vez e compartilha a renovação entre chamadas simultâneas. Nada de token no localStorage.",
        },
        {
          title: "Um comando sobe produção",
          text: "O terraform apply cria a infraestrutura, grava os secrets no GitHub, dispara o build das imagens e chama o Ansible para preparar o banco e fazer o deploy. Destruir é tão simples quanto criar.",
        },
        {
          title: "Observabilidade própria",
          text: "Em vez de uma ferramenta SaaS, uma stack open source na AWS. Cada linha de log carrega o trace_id da requisição: do erro no Loki se chega à trace no Tempo e à etapa que falhou.",
        },
        {
          title: "Dev igual a prod",
          text: "Docker Compose com MySQL, RabbitMQ, S3 local e Mailpit. O Swagger usa a mesma origem da página, então funciona igual em dev e em produção, sem endereço fixo.",
        },
      ],
      stackGroups: [
        { label: "Back-end", items: ["Java", "Spring Boot", "Swagger / OpenAPI", "RabbitMQ", "MySQL"] },
        { label: "Front-end", items: ["React", "Vite", "Tailwind CSS", "React Router", "Axios"] },
        { label: "Infra", items: ["AWS (EC2, ALB, WAF, RDS, S3, ECR)", "Terraform", "Ansible", "Docker Swarm", "GitHub Actions"] },
        { label: "Observabilidade", items: ["Grafana", "Loki", "Tempo", "Mimir", "Alloy", "Fluent Bit"] },
      ],
      screens: [
        { title: "Dashboard", caption: "Resumo do estoque e produtos abaixo do mínimo, com entrada rápida.", src: "/projetos/stockflow/dashboard.png" },
        { title: "Produtos", caption: "Catálogo com foto, preço, nível de estoque e situação.", src: "/projetos/stockflow/produtos.png" },
        { title: "Movimentações", caption: "Entradas e saídas com o saldo antes e depois de cada uma.", src: "/projetos/stockflow/movimentacoes.png" },
        { title: "Relatórios", caption: "Indicadores, itens críticos e os produtos mais movimentados.", src: "/projetos/stockflow/relatorios.png" },
        { title: "Orçamento", caption: "Orçamento por cliente, com itens, subtotais e status.", src: "/projetos/stockflow/orcamento.png" },
      ],
      film: {
        brand: ["Stock", "Flow"],
        mark: "box",
        color: "#4ea4f4",
        scenes: [
          {
            kind: "title",
            chapter: "Apresentação",
            title: "Estoque sob controle.",
            text: "Gestão de estoque feita para uma loja real de som automotivo.",
            subtitle: "Pezão Sound · 2026",
            seconds: 4.5,
          },
          {
            kind: "before",
            chapter: "Antes",
            title: "O estoque vivia no papel.",
            text: "Produtos, orçamentos e encomendas anotados à mão, sem saber ao certo o que havia na prateleira.",
            note: "estoque — conferir",
            lines: ["bateria moto 7Ah — 2?", "lâmpada H7 — acabou??", "capa câmbio — ver c/ fornecedor", "orç. Auto Center — R$ 1.1.."],
            seconds: 4.5,
          },
          {
            kind: "kpis",
            chapter: "Visão geral",
            title: "A loja inteira num relance.",
            text: "O dashboard mostra o que está ok, o que está acabando e o que zerou, com entrada rápida ali mesmo.",
            items: [
              { label: "Produtos ativos", value: 21, note: "no catálogo", tone: "blue" },
              { label: "Estoque OK", value: 18, note: "acima do mínimo", tone: "green" },
              { label: "Em alerta", value: 3, note: "abaixo do mínimo", tone: "amber" },
              { label: "Zerados", value: 0, note: "sem estoque", tone: "red" },
            ],
            alert: "3 produtos estão com estoque abaixo do mínimo",
            rows: [
              { product: "Bateria de Moto 7 Ah", current: 2, min: 3 },
              { product: "Lâmpada LED H7", current: 4, min: 5 },
              { product: "Capa para Alavanca de Câmbio", current: 1, min: 2 },
            ],
            seconds: 6.5,
          },
          {
            kind: "ledger",
            chapter: "Movimentações",
            title: "Cada entrada e saída, com o saldo.",
            text: "Toda movimentação guarda o estoque antes e depois. Dá para saber quando e por que algo mudou.",
            button: "Registrar entrada",
            added: { product: "Suporte de Fusíveis", category: "Acessórios elétricos", qty: 6, from: 0, note: "Compra inicial" },
            rows: [
              { product: "Capa para Alavanca de Câmbio", category: "Materiais de capa", qty: -3, from: 4, note: "Venda balcão" },
              { product: "Kit Abraçadeiras Plásticas", category: "Outros", qty: -1, from: 21, note: "Venda para cliente" },
              { product: "Relé Automotivo 12 V", category: "Acessórios elétricos", qty: -2, from: 14, note: "Reposição" },
            ],
            seconds: 6.5,
          },
          {
            kind: "quote",
            chapter: "Orçamentos",
            title: "Orçamento montado no balcão.",
            text: "Itens do catálogo, quantidades e subtotais. O total sai calculado e pronto para imprimir.",
            number: "#7",
            client: "Oficina Auto Center Sul",
            status: "Pendente",
            items: [
              { name: "Central Multimídia 7 Polegadas", qty: 1, cents: 89990 },
              { name: "Alto-falante Triaxial 6 Polegadas", qty: 2, cents: 12990 },
              { name: "Conector ISO para Rádio", qty: 1, cents: 2990 },
            ],
            seconds: 6,
          },
          {
            kind: "bars",
            chapter: "Relatórios",
            title: "Decidir com dados.",
            text: "Indicadores do período, itens críticos e o que mais gira, para comprar na hora certa.",
            heading: "Produtos mais movimentados",
            note: "no período",
            items: [
              { label: "Cabo para Alto-falante 2 × 1,5 mm", value: 47 },
              { label: "Fusível Lâmina 10 A", value: 40 },
              { label: "Cabo de Alimentação 10 mm", value: 26 },
              { label: "Cabo RCA 5 Metros", value: 24 },
              { label: "Kit Abraçadeiras Plásticas", value: 22 },
            ],
            seconds: 5.5,
          },
          {
            kind: "pillars",
            chapter: "Por trás",
            title: "Seguro, observável, na nuvem.",
            text: "Por baixo da interface, a mesma atenção: sessão protegida, cada requisição rastreável e produção redundante na AWS.",
            items: [
              { title: "Sessão em cookies HttpOnly", text: "refresh automático, nenhum token no JavaScript", icon: "lock" },
              { title: "trace_id em cada log", text: "do erro no Loki à etapa lenta no Tempo", icon: "trace" },
              { title: "2 zonas na AWS", text: "Terraform + Ansible: um comando sobe produção", icon: "cloud" },
            ],
            signoff: "StockFlow · Pezão Sound",
            seconds: 7,
          },
        ],
      },
      trace: {
        request: "GET /api/itens?ativo=true",
        total: 142,
        spans: [
          { name: "nginx", start: 0, dur: 142, depth: 0 },
          { name: "ItemController.listar", start: 4, dur: 136, depth: 1 },
          { name: "ItemService.listar", start: 7, dur: 128, depth: 2 },
          { name: "ItemRepository.findAll", start: 10, dur: 41, depth: 3 },
          { name: "SELECT itens WHERE ativo = ?", start: 12, dur: 36, depth: 4, kind: "db" },
          { name: "ImagemService.urls", start: 54, dur: 58, depth: 3, kind: "slow" },
          { name: "AlertaService.verificar", start: 115, dur: 17, depth: 3 },
        ],
        log: 'level=info trace_id=4bf92f3577b34da6 msg="GET /api/itens 200" duration=142ms',
      },
      sdg: {
        goal: 8,
        target: "8.3",
        name: "Trabalho decente e crescimento econômico",
        color: "#a21942",
        targetText: "Apoiar a formalização e o crescimento de micro e pequenas empresas.",
        contribution: [
          "Leva gestão de estoque digital a uma pequena empresa real, a Pezão Sound, que controlava produtos, orçamentos e encomendas à mão.",
          "Movimentações registradas, alertas de estoque baixo e relatórios dão à loja base para decidir com dados e crescer com organização.",
          "Como projeto de extensão, aplica o que é produzido na universidade a um negócio local do bairro.",
        ],
      },
      results: [
        { value: "2", label: "zonas de disponibilidade em produção" },
        { value: "4", label: "repositórios: back, front, devops e observabilidade" },
        { value: "5", label: "módulos: estoque, orçamentos, encomendas, relatórios e usuários" },
        { value: "1", label: "comando para subir produção" },
      ],
      learnings: [
        "Observabilidade precisa nascer junto com o código. Instrumentar depois custa mais e mostra menos.",
        "Automatizar o deploy de ponta a ponta mudou a forma de testar: subir e destruir o ambiente virou rotina.",
        "Segurança de sessão é detalhe de produto: o usuário só percebe quando dá errado.",
      ],
    },
  },
  {
    slug: "igreja-athus",
    title: "Athus App",
    client: "Igreja Cristã Athus",
    year: "2026",
    tagline:
      "Plataforma de gestão ministerial em produção: membros, agenda, devocional, grupos, financeiro e louvor.",
    tags: ["Full stack", "Serverless"],
    stack: ["Next.js", "TypeScript", "Cloudflare Workers", "D1", "Drizzle"],
    stat: { value: "11", label: "módulos em produção" },
    accent: "#e5243b",
    links: [{ label: "App em produção", href: "https://app.igrejaathus.workers.dev/" }],
    caseStudy: {
      summary:
        "Plataforma web da Igreja Cristã Athus para a vida da comunidade: o membro acompanha agenda, avisos e devocional pelo celular, e a liderança cuida de cadastros, grupos, financeiro e louvor em um painel próprio.",
      role: "Desenvolvedor full stack",
      team: "3 pessoas · repositório privado",
      problem: [
        "A igreja organizava agenda, avisos, cadastros e finanças em ferramentas soltas, e o repertório do louvor ficava em outro app. Faltava um lugar único para o membro e uma visão clara para a liderança.",
        "As restrições eram reais: custo de infraestrutura perto de zero, manutenção por um time pequeno e dados pessoais tratados com cuidado (LGPD), já que o autocadastro é aberto.",
      ],
      responsibilities: [
        "Autor de 25 dos 33 pull requests do projeto",
        "Separação dos ambientes DEV e PRD e migração para Next.js 16",
        "Home e página institucional, com abertura animada e efeitos de rolagem",
        "Dashboard administrativo com gráficos e criação rápida em modais",
        "Agenda, Avisos e Devocional repaginados, com compartilhamento",
        "Boas-vindas a visitantes e integração com a API do LouveApp",
      ],
      architecture: {
        caption:
          "Tudo roda na borda da Cloudflare: o Next.js vira um Worker com o OpenNext, o banco é o D1 (SQLite serverless) e não há servidor para manter.",
        tiers: [
          { label: "Cliente", nodes: [{ name: "Web app responsivo", detail: "instalável (manifest)" }] },
          {
            label: "Borda",
            flow: "HTTPS",
            nodes: [
              { name: "Cloudflare Workers", detail: "Next.js 16 via OpenNext" },
              { name: "Server Actions", detail: "formulários sem API extra" },
            ],
          },
          {
            label: "Dados",
            flow: "Drizzle ORM",
            nodes: [
              { name: "Cloudflare D1", detail: "SQLite serverless" },
              { name: "Cloudinary", detail: "imagens e arquivos" },
            ],
          },
          {
            label: "Integrações",
            flow: "APIs",
            nodes: [
              { name: "Google OAuth", detail: "login social" },
              { name: "Web Push", detail: "aviso de novo devocional" },
              { name: "LouveApp", detail: "repertório e escalas" },
              { name: "Bible API", detail: "versículo do dia" },
            ],
          },
        ],
        delivery: [
          { name: "feat/* → develop", detail: "PR com lint, build e smoke test" },
          { name: "develop → main", detail: "revisão e merge" },
          { name: "Migrações D1", detail: "aplicadas no CI" },
          { name: "wrangler deploy", detail: "smoke test em produção" },
        ],
      },
      decisions: [
        {
          title: "Serverless para caber no orçamento",
          text: "Workers e D1 trocam servidor e banco gerenciado por algo que escala sozinho e fica no plano gratuito. O app inteiro é um Worker, sem máquina para atualizar.",
        },
        {
          title: "White-label desde o primeiro dia",
          text: "Toda tabela tem church_id e nomes, ícones e cores dos módulos vêm do banco. A Athus é só a primeira igreja: o mesmo código pode atender outras sem retrabalho.",
        },
        {
          title: "Acesso por etapas",
          text: "Quem se cadastra entra como visitante e vê o que é público. A liderança promove para membro, e cargos com permissões por módulo liberam o resto. Nada de booleano de admin espalhado.",
        },
        {
          title: "Produção protegida por fluxo",
          text: "Ninguém publica direto: feature em branch, PR para develop com CI, e só o merge na main faz deploy. O banco local nasce do seed, então desenvolver nunca toca dados reais.",
        },
      ],
      stackGroups: [
        { label: "Front-end", items: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Radix UI"] },
        { label: "Back-end", items: ["Server Actions", "Drizzle ORM", "PBKDF2 + sessões", "Web Push"] },
        { label: "Infra", items: ["Cloudflare Workers", "Cloudflare D1", "OpenNext", "Cloudinary"] },
        { label: "Qualidade", items: ["GitHub Actions", "ESLint", "Smoke tests", "DEV/PRD separados"] },
      ],
      screens: [
        { title: "Início", caption: "Página pública da igreja, com horários, agenda e convite para visitar.", src: "/projetos/athus/home.png" },
        { title: "Dashboard", caption: "Visão da liderança: cadastros, visitantes, eventos e crescimento mês a mês.", src: "/projetos/athus/admin.png" },
        { title: "Financeiro", caption: "Entradas e saídas por mês, origem das receitas e despesas por categoria.", src: "/projetos/athus/financeiro.png" },
        { title: "Agenda", caption: "Calendário de cultos e eventos, com o que acontece hoje em destaque.", src: "/projetos/athus/agenda.png" },
        { title: "Avisos", caption: "Mural oficial com o aviso mais recente em destaque e selo de novo.", src: "/projetos/athus/avisos.png" },
        { title: "Devocional", caption: "Versículo do dia para compartilhar e planos de leitura com progresso.", src: "/projetos/athus/devocional.png" },
      ],
      film: {
        brand: ["Athus", " App"],
        mark: "heart",
        color: "#ef3346",
        scenes: [
          {
            kind: "title",
            chapter: "Apresentação",
            title: "A igreja num só lugar.",
            text: "Agenda, avisos, devocional, grupos, financeiro e louvor, em produção para uma comunidade real.",
            subtitle: "Igreja Cristã Athus · 2026",
            seconds: 4.5,
          },
          {
            kind: "before",
            chapter: "Antes",
            title: "Cada coisa num canto.",
            text: "Agenda, avisos, cadastros e finanças em ferramentas soltas, e o repertório do louvor em outro app.",
            note: "onde está cada coisa?",
            lines: ["agenda → grupo do WhatsApp", "avisos → print no grupo", "cadastros → planilha", "louvor → outro app"],
            seconds: 4.5,
          },
          {
            kind: "phone",
            chapter: "Para o membro",
            title: "Feito primeiro para o celular.",
            text: "O membro vê o culto de hoje na agenda e compartilha o versículo do dia, direto do telefone.",
            month: "Novembro 2026",
            firstWeekday: 0,
            days: 30,
            today: 29,
            marked: [29],
            event: { name: "Culto de Celebração", time: "08:00 – 10:00", place: "Templo" },
            verse: { text: "Posso todas as coisas naquele que me fortalece.", ref: "Filipenses 4:13", button: "Compartilhar" },
            seconds: 7,
          },
          {
            kind: "kpis",
            chapter: "Para a liderança",
            title: "Quem chegou, o que vem aí.",
            text: "O painel mostra cadastros, visitantes, eventos e avisos, e o crescimento da igreja mês a mês.",
            items: [
              { label: "Cadastros", value: 13, note: "+3 nos últimos 30 dias", tone: "plain" },
              { label: "Visitantes", value: 3, note: "ainda não são membros", tone: "plain" },
              { label: "Próximos eventos", value: 7, note: "próximo: 02/12", tone: "plain" },
              { label: "Avisos ativos", value: 4, note: "último hoje", tone: "plain" },
            ],
            chart: {
              heading: "Crescimento de cadastros",
              note: "+13 pessoas em 12 meses",
              months: ["mai", "jun", "jul", "ago", "set", "out", "nov"],
              series: [
                { label: "Membro", color: "#e2582b", values: [1, 2, 2, 1, 2, 2, 0] },
                { label: "Visitante", color: "#3b82f6", values: [0, 0, 0, 0, 0, 0, 3] },
              ],
            },
            seconds: 6.5,
          },
          {
            kind: "kpis",
            chapter: "Financeiro",
            title: "As contas à vista da tesouraria.",
            text: "Entradas, saídas e saldo do mês, com a evolução lado a lado. Visível só para quem cuida das finanças.",
            format: "brl",
            items: [
              { label: "Entradas em nov", value: 458500, note: "+31% vs out", tone: "plain" },
              { label: "Saídas em nov", value: 283000, note: "+29% vs out", tone: "plain" },
              { label: "Saldo de nov", value: 175500, note: "entradas menos saídas", tone: "green" },
            ],
            chart: {
              heading: "Entradas e saídas por mês",
              months: ["jun", "jul", "ago", "set", "out", "nov"],
              series: [
                { label: "Entradas", color: "#3b82f6", values: [2500, 2750, 2950, 2900, 3500, 4585] },
                { label: "Saídas", color: "#e2582b", values: [2200, 2250, 2100, 2200, 2200, 2830] },
              ],
            },
            seconds: 6,
          },
          {
            kind: "pipeline",
            chapter: "Entrega",
            title: "Ninguém publica direto.",
            text: "Cada mudança passa por PR com CI e smoke test. Só o merge na main faz deploy, várias vezes por semana.",
            steps: [
              { name: "feat/* → develop", detail: "PR com lint, build e smoke test" },
              { name: "develop → main", detail: "revisão e merge" },
              { name: "Migrações D1", detail: "aplicadas no CI" },
              { name: "wrangler deploy", detail: "smoke test em produção" },
            ],
            result: "No ar, sem servidor para manter",
            seconds: 6,
          },
          {
            kind: "pillars",
            chapter: "Por trás",
            title: "Pequeno no custo, pronto para crescer.",
            text: "Roda na borda da Cloudflare no plano gratuito, e o mesmo código já está pronto para atender outras igrejas.",
            items: [
              { title: "Serverless na borda", text: "Next.js num Worker e banco D1: nenhuma máquina para atualizar", icon: "edge" },
              { title: "White-label", text: "church_id em toda tabela: a Athus é só a primeira igreja", icon: "tenant" },
              { title: "Acesso por etapas", text: "visitante → membro → cargos com permissão por módulo", icon: "steps" },
            ],
            signoff: "Athus App · Igreja Cristã Athus",
            seconds: 7,
          },
        ],
      },
      mobileScreens: [
        { title: "Início", src: "/projetos/athus/home-mobile.png" },
        { title: "Agenda", src: "/projetos/athus/agenda-mobile.png" },
        { title: "Devocional", src: "/projetos/athus/devocional-mobile.png" },
      ],
      results: [
        { value: "11", label: "módulos em produção" },
        { value: "25", label: "dos 33 pull requests são meus" },
        { value: "2", label: "ambientes: DEV local e PRD" },
        { value: "0", label: "servidores para manter" },
      ],
      learnings: [
        "Produto para uma comunidade real muda as prioridades: clareza no celular vale mais que funcionalidade nova.",
        "Pensar em multi-tenant cedo custa pouco no banco e evita uma reescrita inteira depois.",
        "Um fluxo de PR com CI e smoke test deixa o time pequeno publicar com confiança, várias vezes por semana.",
      ],
    },
  },
  {
    slug: "black-screen",
    title: "Black Screen",
    client: "Projeto SPTECH",
    year: "2025",
    tagline:
      "Monitoramento de caixas eletrônicos com relatórios gerados por agentes de IA, do dado capturado ao PDF.",
    tags: ["Dados", "IA", "Full stack"],
    stack: ["Node.js", "Express", "MySQL", "Gemini", "AWS S3", "Puppeteer"],
    stat: { value: "3", label: "agentes de IA por relatório" },
    accent: "#14b87a",
    links: [{ label: "GitHub", href: "https://github.com/Black-Screenn" }],
    caseStudy: {
      summary:
        "Plataforma de monitoramento de caixas eletrônicos (ATMs): coleta métricas de hardware das máquinas, mostra a frota num mapa e gera relatórios com IA, com previsão para os próximos dias. Projeto em equipe na SPTECH.",
      role: "Desenvolvedor full stack · plataforma web e relatórios com IA",
      team: "7 pessoas · projeto SPTECH",
      problem: [
        "Um caixa eletrônico parado é dinheiro e atendimento perdidos. Quem opera a frota precisa saber antes que a máquina falhe: CPU, memória, disco e rede saindo do normal.",
        "Os dados existiam, mas como CSVs brutos no bucket: muita medição e pouca leitura. Faltava transformar isso em algo que um gestor entendesse em poucos minutos.",
      ],
      responsibilities: [
        "Relatórios com IA: pipeline de três agentes, previsão e PDF",
        "Histórico de relatórios com período e avaliação de 1 a 5",
        "Dashboard do administrador, com cargos e funcionários",
        "Cadastro de ATMs e associação dos componentes monitorados",
        "Mapa de ATMs no dashboard, junto com o time",
        "Maior contribuidor do repositório da plataforma (49 commits)",
      ],
      architecture: {
        caption:
          "A captura em Python, o ETL em Java e a infraestrutura foram feitos pelo time. Minha parte foi a plataforma web e o pipeline de relatórios, que lê os dados do bucket e entrega um PDF pronto.",
        tiers: [
          { label: "Máquinas", nodes: [{ name: "Captura em Python", detail: "CPU, RAM, disco e rede (time)" }] },
          {
            label: "Dados",
            flow: "CSV",
            nodes: [
              { name: "AWS S3", detail: "leituras por máquina" },
              { name: "ETL em Java", detail: "validação contra o MySQL (time)" },
            ],
          },
          {
            label: "Plataforma",
            flow: "API",
            nodes: [
              { name: "Node.js + Express", detail: "rotas por recurso" },
              { name: "MySQL", detail: "caixas, componentes, relatórios" },
              { name: "Dashboards web", detail: "mapa, ATMs, admin" },
            ],
          },
          {
            label: "IA",
            flow: "Gemini API",
            nodes: [
              { name: "Agente de análise", detail: "só fatos, formato estrito" },
              { name: "Agente de recomendações", detail: "ações a partir da análise" },
              { name: "Agente de resumo", detail: "visão executiva" },
            ],
          },
        ],
        delivery: [
          { name: "Agregar por hora", detail: "médias e picos por máquina" },
          { name: "Prever 7 dias", detail: "regressão linear com faixa de erro" },
          { name: "3 agentes Gemini", detail: "análise → recomendações → resumo" },
          { name: "PDF com Puppeteer", detail: "gráficos Chart.js, salvo no banco" },
        ],
      },
      decisions: [
        {
          title: "Agregar antes de mandar para a IA",
          text: "As leituras viram médias e picos por hora e por máquina antes de chegar ao modelo. Ele recebe menos dados, gasta menos tokens e trabalha com números que batem com o banco.",
        },
        {
          title: "Um agente para cada tarefa",
          text: "Um agente só descreve os fatos, num formato estrito; outro só recomenda; o último resume. Separar evita que a análise invente opinião e deixa cada prompt simples de ajustar.",
        },
        {
          title: "Previsão no código, não no modelo",
          text: "A tendência dos próximos 7 dias sai de uma regressão linear com faixa de erro, calculada em JavaScript. A IA comenta números que ela não inventou.",
        },
        {
          title: "Relatório como documento",
          text: "O resultado vira um PDF com gráficos, guardado com o período e uma nota de 1 a 5. O gestor tem um histórico para comparar, e a nota dá um sinal de qualidade para ajustar os prompts.",
        },
      ],
      stackGroups: [
        { label: "Back-end", items: ["Node.js", "Express", "MySQL", "express-session"] },
        { label: "IA e dados", items: ["Gemini 2.0 Flash-Lite", "Regressão linear", "csv-parse", "Puppeteer", "Chart.js"] },
        { label: "Front-end", items: ["HTML", "CSS", "JavaScript", "Leaflet", "ApexCharts"] },
        { label: "Time", items: ["Python (captura)", "Java (ETL)", "AWS S3", "Docker"] },
      ],
      screens: [
        { title: "Relatórios IA", caption: "Histórico de relatórios gerados pelos agentes, com período, resumo e nota.", src: "/projetos/black-screen/relatorios.png" },
        { title: "Mapa de ATMs", caption: "A frota no mapa, com os caixas que mais consomem RAM e rede (tela feita com o time).", src: "/projetos/black-screen/mapa.png" },
        { title: "ATMs", caption: "Cadastro dos caixas e dos componentes monitorados em cada um.", src: "/projetos/black-screen/atm.png" },
        { title: "Administração", caption: "Visão do administrador: funcionários por cargo e status.", src: "/projetos/black-screen/adm.png" },
        { title: "Funcionários", caption: "Gestão de funcionários com filtros por cargo e status.", src: "/projetos/black-screen/funcionarios.png" },
      ],
      film: {
        brand: ["Black", " Screen"],
        mark: "screen",
        color: "#35c2e3",
        scenes: [
          {
            kind: "title",
            chapter: "Apresentação",
            title: "Saber antes de o caixa parar.",
            text: "Monitoramento de caixas eletrônicos com relatórios escritos por agentes de IA, do dado capturado ao PDF.",
            subtitle: "Projeto SPTECH · 2025",
            seconds: 4.5,
          },
          {
            kind: "before",
            chapter: "Antes",
            title: "Muita medição, pouca leitura.",
            text: "As máquinas mandavam CSVs brutos para o bucket. Faltava transformar isso em algo que um gestor entendesse em minutos.",
            style: "csv",
            note: "leituras/ATM-0388.csv",
            lines: [
              "hora,cpu,ram,disco,rede",
              "08:00,41.2,82.0,73.1,45.0",
              "08:01,43.8,81.6,73.1,44.2",
              "08:02,39.5,82.4,73.2,46.1",
              "08:03,44.1,82.9,73.2,43.7",
              "… +10.080 linhas por semana",
            ],
            seconds: 4.5,
          },
          {
            kind: "bars",
            chapter: "A frota · com o time",
            title: "Quem está no limite.",
            text: "O painel da frota (feito com o time) mostra no mapa os caixas que mais consomem memória e rede.",
            heading: "Top 3 ATMs por consumo mediano de RAM",
            unit: "%",
            items: [
              { label: "ATM-0388", value: 82 },
              { label: "ATM-0512", value: 77 },
              { label: "ATM-0142", value: 71 },
            ],
            seconds: 5,
          },
          {
            kind: "pipeline",
            chapter: "Meu pipeline",
            title: "Do CSV ao relatório.",
            text: "Agrego as leituras, calculo a previsão no código e passo os números por três agentes Gemini, um para cada tarefa.",
            steps: [
              { name: "Agregar por hora", detail: "médias e picos por máquina" },
              { name: "Prever 7 dias", detail: "regressão linear com faixa de erro" },
              { name: "Agente de análise", detail: "só fatos, em formato estrito" },
              { name: "Agente de recomendações", detail: "ações a partir da análise" },
              { name: "Agente de resumo", detail: "visão executiva" },
            ],
            result: "PDF com gráficos, salvo no histórico",
            seconds: 7,
          },
          {
            kind: "forecast",
            chapter: "Previsão",
            title: "A tendência vem do código.",
            text: "A reta dos próximos 7 dias sai de uma regressão linear com faixa de erro. A IA comenta números que ela não inventou.",
            label: "ATM-0512 · uso de disco",
            history: [70.2, 71.9, 72.3, 74.1, 74.6, 76.6, 77.2, 78.9, 79.6, 81.4, 82.0, 83.9, 84.4, 86.0],
            days: 7,
            limit: 90,
            method: "regressão linear · intervalo de previsão de ~95%",
            seconds: 6.5,
          },
          {
            kind: "reports",
            chapter: "Relatórios IA",
            title: "Um clique, um relatório.",
            text: "O gestor pede um relatório novo, os três agentes trabalham em sequência e o resultado entra no histórico com uma nota de 1 a 5.",
            button: "Novo relatório IA",
            agents: ["análise", "recomendações", "resumo"],
            count: { label: "Relatórios gerados", from: 4, to: 5 },
            score: { label: "Nota média", from: 4, to: 4.2 },
            added: {
              period: "16 → 22/11",
              title: "Relatório semanal · 17 a 23/11",
              summary: "A CPU média ficou em 41% e dois caixas passaram do limite de disco.",
              stars: 5,
            },
            rows: [
              { period: "09 → 15/11", title: "Relatório semanal · 10 a 16/11", summary: "Semana estável: 96% das leituras dentro dos parâmetros.", stars: 4 },
              { period: "31/10 → 14/11", title: "Incidentes de rede · novembro", summary: "Latência acima de 150 ms em três caixas da zona leste.", stars: 4 },
              { period: "02 → 08/11", title: "Relatório semanal · 03 a 09/11", summary: "O disco do ATM-0512 cresce cerca de 1,2% ao dia.", stars: 3 },
            ],
            seconds: 7,
          },
          {
            kind: "pillars",
            chapter: "Por trás",
            title: "IA com os pés no dado.",
            text: "Três decisões deixaram o relatório confiável e barato de gerar.",
            items: [
              { title: "Agregar antes da IA", text: "médias e picos por hora: menos tokens, números que batem com o banco", icon: "funnel" },
              { title: "Um agente por tarefa", text: "análise, recomendações e resumo separados, cada prompt simples de ajustar", icon: "agents" },
              { title: "Previsão no código", text: "regressão em JavaScript; o modelo só comenta", icon: "chart" },
            ],
            signoff: "Black Screen · Projeto SPTECH",
            seconds: 7,
          },
        ],
      },
      results: [
        { value: "3", label: "agentes de IA por relatório" },
        { value: "7", label: "dias de previsão por máquina" },
        { value: "49", label: "commits meus na plataforma" },
        { value: "7", label: "pessoas no time" },
      ],
      learnings: [
        "Com IA, o dado que entra pesa tanto quanto o prompt: agregar e limpar antes deixa o relatório mais confiável.",
        "Dividir um prompt grande em agentes com uma tarefa cada deixa o resultado mais previsível e mais fácil de corrigir.",
        "Num time de sete, combinar cedo o formato dos dados e das rotas evita retrabalho na hora de integrar.",
      ],
    },
  },
  {
    slug: "recomenda-filme",
    title: "RecomendaFilme",
    client: "Projeto pessoal",
    year: "2025",
    tagline:
      "Sistema de recomendação de filmes de ponta a ponta: do notebook à API.",
    tags: ["Dados", "Machine Learning"],
    stack: ["Python", "Pandas", "scikit-learn", "FastAPI"],
    stat: { value: "ML", label: "filtragem colaborativa" },
    accent: "#9b6bff",
    links: [{ label: "GitHub", href: "https://github.com/DanL0pes/RecomendaFilmeML" }],
    caseStudy: {
      summary:
        "Sistema de recomendação de filmes de ponta a ponta: um notebook que estuda os dados e monta o modelo de filtragem colaborativa, e uma API em FastAPI que recebe as notas de um usuário novo e devolve dez filmes para ele.",
      role: "Desenvolvedor · projeto individual",
      team: "Projeto pessoal",
      problem: [
        "Recomendação é dado virando produto: o mesmo princípio que decide o que aparece numa plataforma de streaming. O objetivo era entender esse caminho inteiro, não só treinar um modelo num notebook.",
        "O desafio prático é o usuário novo (cold start): ele não está na base, então o sistema precisa encontrar quem tem gosto parecido a partir de poucas notas.",
      ],
      responsibilities: [
        "Download e preparo do dataset MovieLens Small",
        "Matriz usuário × filme com pandas",
        "Similaridade de cosseno entre usuários",
        "Recomendação pela média dos 10 vizinhos mais parecidos",
        "Avaliação com precisão, recall e F1",
        "Modelo exportado e servido numa API FastAPI",
      ],
      architecture: {
        caption:
          "O notebook faz o trabalho pesado uma vez e exporta a matriz. A API só carrega o resultado e calcula a similaridade do usuário novo a cada pedido.",
        tiers: [
          { label: "Dados", nodes: [{ name: "MovieLens Small", detail: "100.836 notas · GroupLens" }] },
          {
            label: "Estudo",
            flow: "pandas",
            nodes: [
              { name: "Notebook", detail: "limpeza e exploração" },
              { name: "Matriz usuário × filme", detail: "610 × 9.719" },
              { name: "Cosseno + métricas", detail: "scikit-learn" },
            ],
          },
          {
            label: "Modelo",
            flow: "pickle",
            nodes: [
              { name: "matriz_filmes.pkl", detail: "matriz pivotada" },
              { name: "tabela_filmes.pkl", detail: "id → título" },
            ],
          },
          {
            label: "API",
            flow: "HTTP",
            nodes: [
              { name: "FastAPI + Uvicorn", detail: "POST /recomendar" },
              { name: "Pydantic", detail: "notas de 0 a 5 validadas" },
            ],
          },
        ],
        delivery: [
          { name: "Notas do usuário", detail: "ids de filmes + nota" },
          { name: "Vetor no formato da matriz", detail: "filmes fora da base são ignorados" },
          { name: "10 vizinhos", detail: "maior similaridade de cosseno" },
          { name: "Ranking", detail: "média dos vizinhos, sem o que ele já viu" },
        ],
      },
      decisions: [
        {
          title: "Filtragem colaborativa por usuário",
          text: "Em vez de comparar gêneros ou sinopses, o sistema procura pessoas com notas parecidas e recomenda o que elas gostaram. Funciona com os dados que já existem, sem descrever cada filme.",
        },
        {
          title: "Cosseno numa matriz esparsa",
          text: "Cada usuário avaliou uma fração mínima dos filmes: 98,3% da matriz é vazia. A similaridade de cosseno compara a direção das notas e lida bem com essa esparsidade.",
        },
        {
          title: "Treinar uma vez, servir rápido",
          text: "A matriz é montada no notebook e exportada. A API só carrega o arquivo e faz uma multiplicação por pedido, o que deixa a resposta em torno de 0,3 s.",
        },
        {
          title: "Entrada validada e tolerante",
          text: "O Pydantic recusa notas fora de 0 a 5. Filmes que não estão na base são ignorados e devolvidos no campo de debug, em vez de derrubar o pedido.",
        },
      ],
      stackGroups: [
        { label: "Dados", items: ["Python", "pandas", "NumPy", "MovieLens"] },
        { label: "Machine Learning", items: ["scikit-learn", "Similaridade de cosseno", "Precisão / Recall / F1"] },
        { label: "API", items: ["FastAPI", "Uvicorn", "Pydantic"] },
        { label: "Estudo", items: ["Jupyter / Colab", "pickle"] },
      ],
      screens: [],
      apiDemo: {
        method: "POST",
        path: "/recomendar",
        latency: "0,28 s",
        input: [
          { id: 1, title: "Toy Story (1995)", rating: 5 },
          { id: 2571, title: "Matrix, The (1999)", rating: 4.5 },
          { id: 5618, title: "Spirited Away (2001)", rating: 5 },
          { id: 4993, title: "Lord of the Rings: The Fellowship of the Ring (2001)", rating: 4 },
          { id: 296, title: "Pulp Fiction (1994)", rating: 3.5 },
        ],
        output: [
          "Fight Club (1999)",
          "Forrest Gump (1994)",
          "Shawshank Redemption, The (1994)",
          "Schindler's List (1993)",
          "Braveheart (1995)",
          "Lord of the Rings: The Two Towers (2002)",
          "Lord of the Rings: The Return of the King (2003)",
          "Usual Suspects, The (1995)",
          "Star Wars: Episode IV - A New Hope (1977)",
          "Silence of the Lambs, The (1991)",
        ],
        note: "Resposta real da API rodando localmente, com o modelo do repositório. Tempo medido depois da primeira chamada.",
      },
      film: {
        brand: ["Recomenda", "Filme"],
        source: "dados reais do MovieLens e da API",
        mark: "play",
        color: "#a47bff",
        scenes: [
          {
            kind: "title",
            chapter: "Apresentação",
            title: "Cinco notas, dez filmes.",
            text: "Um sistema de recomendação de ponta a ponta: do notebook que estuda os dados à API que responde em menos de meio segundo.",
            subtitle: "Projeto pessoal · 2025",
            seconds: 4.5,
          },
          {
            kind: "matrix",
            chapter: "Os dados",
            title: "Uma matriz quase vazia.",
            text: "No MovieLens, cada pessoa avaliou uma fração mínima dos filmes. Recomendar é preencher esses buracos.",
            cols: 48,
            rows: 18,
            fill: 0.017,
            stats: [
              { label: "usuários", value: 610 },
              { label: "filmes", value: 9719 },
              { label: "notas", value: 100836 },
              { label: "da matriz vazia", value: 98.3, format: "dec1", suffix: "%" },
            ],
            seconds: 6,
          },
          {
            kind: "ratings",
            chapter: "Usuário novo",
            title: "Quem acabou de chegar.",
            text: "Ele não está na base (o famoso cold start). Bastam algumas notas para o sistema achar gente com gosto parecido.",
            endpoint: "POST /recomendar",
            items: [
              { title: "Toy Story (1995)", rating: 5 },
              { title: "Matrix, The (1999)", rating: 4.5 },
              { title: "Spirited Away (2001)", rating: 5 },
              { title: "Lord of the Rings: The Fellowship of the Ring (2001)", rating: 4 },
              { title: "Pulp Fiction (1994)", rating: 3.5 },
            ],
            seconds: 5.5,
          },
          {
            kind: "neighbors",
            chapter: "Vizinhos",
            title: "Achar quem pensa parecido.",
            text: "A similaridade de cosseno compara a direção das notas. Os 10 usuários mais próximos viram a base da recomendação.",
            you: "você",
            count: 10,
            total: 26,
            caption: "similaridade de cosseno · ilustração",
            seconds: 6,
          },
          {
            kind: "ranking",
            chapter: "Resposta",
            title: "Dez filmes, em 0,28 s.",
            text: "A média das notas dos vizinhos vira um ranking, sem repetir o que a pessoa já viu.",
            status: "200 OK",
            latency: 0.28,
            items: [
              "Fight Club (1999)",
              "Forrest Gump (1994)",
              "Shawshank Redemption, The (1994)",
              "Schindler's List (1993)",
              "Braveheart (1995)",
              "Lord of the Rings: The Two Towers (2002)",
              "Lord of the Rings: The Return of the King (2003)",
              "Usual Suspects, The (1995)",
              "Star Wars: Episode IV - A New Hope (1977)",
              "Silence of the Lambs, The (1991)",
            ],
            note: "resposta real da API rodando localmente",
            seconds: 6.5,
          },
          {
            kind: "pillars",
            chapter: "Por trás",
            title: "Simples de propósito.",
            text: "Treinar uma vez no notebook e servir rápido na API. E um próximo passo assumido: avaliar com treino e teste separados.",
            items: [
              { title: "Filtragem colaborativa", text: "recomenda pelo gosto de pessoas parecidas, sem descrever cada filme", icon: "users" },
              { title: "Cosseno na matriz esparsa", text: "compara a direção das notas e lida bem com 98,3% de vazio", icon: "angle" },
              { title: "Treinar uma vez, servir rápido", text: "a API carrega a matriz exportada e responde em ~0,3 s", icon: "bolt" },
            ],
            signoff: "RecomendaFilme · Projeto pessoal",
            seconds: 7,
          },
        ],
      },
      results: [
        { value: "610", label: "usuários na base" },
        { value: "9719", label: "filmes avaliados" },
        { value: "10", label: "vizinhos por recomendação" },
        { value: "1", label: "endpoint: POST /recomendar" },
      ],
      learnings: [
        "Levar o modelo do notebook para uma API mostra o que importa em produção: formato de entrada, erros e tempo de resposta.",
        "Com dados tão esparsos, poucos filmes em comum já mudam muito quem é considerado parecido.",
        "Avaliar com dados que o modelo já viu infla a precisão; o próximo passo é separar treino e teste de verdade.",
      ],
    },
  },
];

export const otherProjects: OtherProject[] = [
  {
    name: "Lagotto",
    text: "IoT para monitorar a umidade do solo: sensor, coleta dos dados e painel web. Projeto em equipe.",
    stack: ["IoT", "JavaScript"],
    year: "2025",
    href: "https://github.com/gustamuniz7/lagotto-v2",
  },
];

export type Experience = {
  org: string;
  role: string;
  period: string;
  text: string;
  stack: string[];
  current?: boolean;
  href?: string;
};

export const experience: Experience[] = [
  {
    org: "CI&T",
    role: "Estagiário de desenvolvimento",
    period: "Atual",
    text: "Desenvolvimento em times ágeis, organizados em sprints, entre back-end, dados e mobile.",
    stack: ["Java Spring", "Node.js", "MySQL", "Power BI", "Swift"],
    current: true,
  },
  {
    org: "SPTECH · Projeto de extensão",
    role: "Desenvolvedor full stack · StockFlow",
    period: "2026",
    text: "Sistema de estoque para a Pezão Sound, uma loja real, num time de 5. Liderei o front-end, fiz a autenticação e os alertas de estoque na API e a stack de logs na AWS.",
    stack: ["React", "Java Spring", "MySQL", "AWS", "Grafana"],
    href: "/projetos/stockflow",
  },
  {
    org: "SPTECH",
    role: "Bacharelado em Ciência da Computação",
    period: "Em curso",
    text: "Projetos práticos a cada semestre, do banco de dados à nuvem.",
    stack: [],
  },
];

/** Competências com prova: cada uma aponta para onde aparece no trabalho real. */
export const capabilities: { title: string; text: string; proof: { label: string; href: string } }[] = [
  {
    title: "Back-end e APIs",
    text: "APIs REST em Java Spring e Node.js, com autenticação por cookies HttpOnly e documentação no Swagger.",
    proof: { label: "StockFlow", href: "/projetos/stockflow" },
  },
  {
    title: "Produto web",
    text: "Interfaces em React e Next.js que vão para produção e são usadas pela comunidade toda semana.",
    proof: { label: "Athus App", href: "/projetos/igreja-athus" },
  },
  {
    title: "Dados",
    text: "ETL com validação, análise em Python e Power BI e recomendação com scikit-learn, do notebook à API.",
    proof: { label: "RecomendaFilme", href: "https://github.com/DanL0pes/RecomendaFilmeML" },
  },
  {
    title: "Cloud e operação",
    text: "Infra como código na AWS e na Cloudflare, CI/CD e observabilidade com logs, traces e métricas.",
    proof: { label: "Observabilidade do StockFlow", href: "/projetos/stockflow" },
  },
];

/**
 * Contato. Campos vazios não aparecem no site: preencha para publicar.
 * resume: caminho de um PDF em public/ (ex.: "/daniel-lopes-cv.pdf").
 */
export const profile = {
  email: "dev.daniellopes@gmail.com",
  linkedin: "https://www.linkedin.com/in/lopes-dan/",
  resume: "",
  github: "https://github.com/DanL0pes",
};

/**
 * Trilha do site (tocada só quando o visitante aperta play; o fundo reage a ela).
 * "Rainy Day", de Yunior Arronte, licença gratuita da Bensound com atribuição obrigatória:
 * a atribuição abaixo aparece no player e no rodapé.
 * Pendente: confirmar nos termos da Bensound que a licença gratuita cobre uso em site.
 */
export const soundtrack = {
  src: "/audio/rainy-day.mp3",
  title: "Rainy Day",
  artist: "Yunior Arronte",
  credit: {
    source: "Bensound",
    url: "https://www.bensound.com",
    license: "UX03EK9CUGPWPGD3",
  },
};
