/* CM Collaborator – "empresa modelo" para apresentações: VerdePay, uma fintech FICTÍCIA (conta digital PJ para MEIs e pequenas empresas).
 * Run on /admin/ signed in as a platform administrator:
 *   const s = document.createElement("script"); s.src = "../tools/demo-fintech.js?v=" + Date.now(); document.body.appendChild(s);
 *   then: await CMDemoFintech({ member: "digitalagiletechnology@gmail.com" })
 * Creates (or recreates) workspace "demo-fintech-verdepay", end to end, from the idea to the service:
 *   boards 0 roteiro · 1 concepção · 2 persona · 3 story map · 4 retrospectivas e planos de ação · 5 big numbers e capacidade · 6 do projeto ao serviço
 *   planning "VerdePay · App Conta PJ" (Scrum): OKRs, roadmap, backlog, 13 sprints fechadas + 1 ativa + 1 planejada, impedimentos,
 *            ações das retrospectivas, indicadores e aba Serviço (ligada à central ITSM)
 *   ITSM "VerdePay · Central de operações" (infraestrutura, aplicação e cibersegurança), com vínculos aos itens do planejamento
 *   company "VerdePay (empresa modelo · fictícia)" em Administração → Empresas
 * Team members other than the two real accounts use the reserved domain verdepay.example (fictional people, never delivered).
 * Everything is fictional sample data. */
(function () {
  "use strict";
  const WS = "demo-fintech-verdepay", PID = "demo-verdepay-app", IID = "demo-verdepay-ops", ORG = "verdepay-modelo";
  const WSNAME = "Empresa modelo · VerdePay (fintech fictícia)";
  const DAY = 864e5;
  function key(e) { return String(e || "").trim().toLowerCase().replace(/\./g, ","); }
  function ts(d, h) { return Date.parse(d + "T" + String(h == null ? 12 : h).padStart(2, "0") + ":00:00-03:00"); }
  function iso(t) { return new Date(t - 3 * 3600e3).toISOString().slice(0, 10); }
  function addDays(d, n) { return iso(ts(d) + n * DAY); }
  function br(d) { return d.slice(8, 10) + "/" + d.slice(5, 7); }
  function nf(n, d) { return Number(n).toLocaleString("pt-BR", { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); }
  function load(src) { return new Promise(function (res, rej) { if (window.ITSM) return res(); const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

  /* ================= team ================= */
  let T = {};
  function team(owner, member) {
    const x = function (u) { return u + "@verdepay.example"; };
    T = {
      pm: { email: owner, name: "Carlos Alexandre", role: "pm", title: "Gerente de Projeto" },
      po: { email: member, name: "Digital Agile", role: "po", title: "Product Owner" },
      sm: { email: x("rafael.lima"), name: "Rafael Lima", role: "sm", title: "Scrum Master" },
      marina: { email: x("marina.souza"), name: "Marina Souza", role: "dev", title: "Desenvolvedora mobile" },
      bruno: { email: x("bruno.teixeira"), name: "Bruno Teixeira", role: "dev", title: "Desenvolvedor back-end" },
      camila: { email: x("camila.rocha"), name: "Camila Rocha", role: "dev", title: "Desenvolvedora back-end (Pix)" },
      patricia: { email: x("patricia.nunes"), name: "Patrícia Nunes", role: "dev", title: "Desenvolvedora de segurança" },
      lucas: { email: x("lucas.ferreira"), name: "Lucas Ferreira", role: "dev", title: "SRE / DevOps" },
      diego: { email: x("diego.martins"), name: "Diego Martins", role: "dev", title: "Analista de qualidade (QA)" }
    };
    return T;
  }

  /* ================= board kit ================= */
  const C = { yellow: "#F2D585", orange: "#FFAE45", red: "#FF8577", pink: "#FF8CC6", purple: "#AE8FFF", blue: "#5FAEFF", teal: "#3FD3B0", green: "#9BDD5C", gray: "#DDE3EC", mint: "#8FE3D8" };
  const BG = { white: "#ffffff", gray: "#F2F4F8", green: "#E6F8D6", red: "#FFE4E0", blue: "#DCEEFF", yellow: "#FFF5C8", purple: "#EEE6FF", orange: "#FFEBD3", teal: "#D7F7EE", navy: "#E6ECF7" };
  function kit(owner) {
    let n = 0; const out = [];
    function push(o) { n++; o.id = "o" + n; o.z = o.type === "frame" ? n : 1000 + n; o.by = owner; o.byName = "Carlos Alexandre"; o.t = Date.now(); out.push(o); return o.id; }
    return {
      out: out,
      F: function (x, y, w, h, title, color) { return push({ type: "frame", x: x, y: y, w: w, h: h, title: title || "", color: color || BG.white }); },
      S: function (x, y, text, color, w, h) { return push({ type: "sticky", x: x, y: y, w: w || 190, h: h || 130, text: text, color: color || C.yellow }); },
      T: function (x, y, text, fs, w, color) { return push({ type: "text", x: x, y: y, w: w || 600, fs: fs || 22, text: text, color: color || "#1c2033" }); },
      Sh: function (x, y, w, h, shape, text, color, tcolor) { return push({ type: "shape", shape: shape || "rect", x: x, y: y, w: w, h: h, text: text || "", color: color || "#ffffff", tcolor: tcolor || "#1c2033" }); },
      SL: function (x, y, w, h, text, color, fs) { const o = { type: "shape", shape: "rect", align: "left", x: x, y: y, w: w, h: h, text: text || "", color: color || "#ffffff", tcolor: "#1c2033" }; if (fs) o.fs = fs; return push(o); },
      A: function (from, to) { return push({ type: "arrow", from: from, to: to, x1: 0, y1: 0, x2: 0, y2: 0, color: "#3B4A6B", route: "elbow", head: true }); },
      H: function (x, y, w, title, sub) {
        const hh = sub ? (sub.length > 160 ? 140 : 112) : 84;
        push({ type: "shape", shape: "rect", x: x, y: y, w: w, h: hh, text: "", color: "#0E1A33", tcolor: "#ffffff", brand: true });
        push({ type: "shape", shape: "rect", x: x, y: y + hh, w: w, h: 6, text: "", color: "#2CC4B3", tcolor: "#0E1A33", brand: true });
        push({ type: "text", x: x + 36, y: y + 20, w: Math.min(w - 72, 1300), fs: 34, text: title, color: "#ffffff" });
        if (sub) push({ type: "text", x: x + 36, y: y + 66, w: Math.min(w - 72, 1500), fs: 17, text: sub, color: "#C9D2E3" });
        return y + hh + 6;
      }
    };
  }
  function toData(out) { const st = {}; out.forEach(function (o) { st[o.id] = o; }); return { stickies: st, meta: { template: "blank-v1", bg: "light", created: Date.now() } }; }

  /* ================= planning data ================= */
  const S1 = "2026-06-01";
  function sStart(n) { return addDays(S1, (n - 1) * 14); }
  function sEnd(n) { return addDays(sStart(n), 11); }
  const GOALS = ["", "Cadastro inicial e login seguro", "Abertura de conta com KYC", "Conta aberta com saldo e extrato", "Comprovantes, notificações e sócios", "MVP: enviar Pix (beta fechado)", "Receber Pix e conciliar", "Pix completo: QR, limites e devolução", "Cobrança com boleto e Pix QR", "Link de pagamento e lembretes", "Pronto para as lojas", "Cartão virtual: solicitação", "Cartão seguro e passagem para operação", "Compras online e fluxo de caixa", "Carteira digital e antifraude com ML", "Conciliação com ERP e previsão de saldo"];
  // epics: [id, title, initiative, start, end, owner]
  const EPICS = [
    ["E1", "Onboarding e abertura de conta (KYC/KYB)", "I1", "2026-06-01", "2026-08-21", "marina"],
    ["E2", "Conta, saldo e extrato", "I1", "2026-06-15", "2026-08-07", "marina"],
    ["E3", "Pix: enviar, receber e chaves", "I2", "2026-07-27", "2026-09-18", "camila"],
    ["E4", "Cobrança: boleto, Pix QR e link de pagamento", "I2", "2026-09-07", "2026-10-30", "bruno"],
    ["E5", "Segurança e antifraude", "I3", "2026-06-01", "2026-12-11", "patricia"],
    ["E6", "Cartão de débito virtual", "I1", "2026-10-19", "2026-12-25", "marina"],
    ["E7", "Painel financeiro e conciliação", "I2", "2026-11-16", "2027-01-29", "camila"],
    ["E8", "Antecipação de recebíveis", "I2", "2027-01-11", "2027-03-19", "bruno"],
    ["E9", "Open Finance: agregação de contas e pagamentos", "I1", "2027-02-01", "2027-04-30", "camila"],
    ["E10", "Plataforma, observabilidade e SRE", "I3", "2026-06-01", "2026-12-11", "lucas"]
  ];
  // stories: [epic, type, title, points, sprint, flag, who]  flag: co = carried over from the previous sprint · todo/doing/review/done = status in the active sprint
  const STORIES = [
    ["E1", "story", "Cadastro inicial com CNPJ e e-mail", 5, 1], ["E1", "story", "Validação automática do CNPJ na Receita Federal", 5, 1], ["E1", "story", "Captura do documento do sócio (RG ou CNH)", 8, 1], ["E5", "story", "Login com senha e biometria do celular", 5, 1], ["E10", "task", "Pipeline de CI/CD e ambientes (desenvolvimento, homologação e produção)", 5, 1], ["", "task", "Acordo de trabalho do time e Definição de Pronto", 1, 1, "", "sm"],
    ["E1", "story", "Prova de vida com selfie (liveness)", 8, 2], ["E1", "story", "Análise KYC/KYB com bureau parceiro", 8, 2, "", "bruno"], ["E2", "story", "Abertura automática da conta após a aprovação", 5, 2, "", "bruno"], ["E5", "story", "Cadastro de dispositivo confiável", 5, 2], ["E1", "bug", "Câmera não abre no Android 13 na captura do documento", 2, 2],
    ["E1", "story", "Acompanhar o status da abertura da conta", 3, 3], ["E1", "story", "Termos de uso e política de privacidade (LGPD)", 3, 3, "", "patricia"], ["E2", "story", "Tela inicial com saldo", 5, 3], ["E2", "story", "Extrato com filtros por período", 8, 3, "", "bruno"], ["E10", "task", "Logs centralizados e rastreamento distribuído", 5, 3], ["E5", "story", "Limite de tentativas e bloqueio de senha", 3, 3],
    ["E2", "story", "Comprovantes em PDF para compartilhar", 5, 4], ["E2", "story", "Exportar o extrato em CSV e OFX", 5, 4, "", "bruno"], ["E2", "story", "Notificação push de movimentação", 5, 4, "", "camila"], ["E1", "story", "Convidar sócios e definir permissões", 8, 5, "co", "marina"], ["E2", "bug", "Saldo desatualizado ao voltar do segundo plano", 3, 4], ["E5", "task", "Pentest do onboarding (fornecedor externo)", 5, 4],
    ["E3", "story", "Cadastro de chaves Pix (CNPJ, e-mail, celular e aleatória)", 8, 5], ["E3", "story", "Enviar Pix por chave", 8, 5, "", "bruno"], ["E2", "story", "Busca no extrato", 3, 5, "", "marina"], ["E10", "task", "Painéis de monitoramento de latência e erros", 5, 5],
    ["E3", "story", "Receber Pix e conciliar no extrato", 8, 6], ["E3", "story", "Pix copia e cola", 5, 6, "", "marina"], ["E3", "story", "Agendamento de Pix", 5, 6, "", "bruno"], ["E1", "story", "Abertura de conta em menos de 10 minutos (otimização do fluxo)", 5, 6], ["E3", "bug", "Notificação duplicada de Pix recebido", 3, 6], ["E5", "story", "Antifraude: regras por valor e horário", 5, 6],
    ["E3", "story", "Pix por QR Code estático", 5, 7, "", "marina"], ["E3", "story", "Limites de Pix noturno e personalizado", 5, 7], ["E3", "story", "Devolução de Pix (MED)", 8, 7, "", "bruno"], ["E5", "story", "Alerta de transação suspeita para o cliente", 5, 7], ["E10", "task", "Alertas automáticos para o plantão", 3, 7],
    ["E4", "story", "Emissão de boleto com registro", 8, 8], ["E4", "story", "Pix QR dinâmico para cobrança", 8, 8, "", "camila"], ["E4", "story", "Cadastro de clientes pagadores", 5, 8, "", "marina"], ["E3", "story", "Portabilidade de chaves Pix", 5, 8], ["E4", "bug", "Erro ao ler QR Code com pouca luz", 2, 8, "", "marina"],
    ["E4", "story", "Link de pagamento compartilhável", 8, 9, "", "marina"], ["E4", "story", "Lembrete automático de cobrança vencida", 5, 9, "", "camila"], ["E4", "story", "Baixa automática do boleto pago", 5, 9], ["E10", "task", "Teste de carga com 5 mil Pix por minuto", 5, 10, "co"], ["E5", "story", "Gestão de sessões e dispositivos conectados", 3, 9],
    ["E4", "story", "Cobrança recorrente (assinaturas)", 8, 10], ["E4", "story", "Relatório de recebimentos por cliente", 5, 10, "", "camila"], ["E5", "story", "Autenticação reforçada para Pix acima do limite", 5, 10], ["E10", "task", "Runbooks dos incidentes críticos", 3, 10], ["", "task", "Publicação nas lojas (App Store e Google Play)", 5, 10, "", "marina"],
    ["E6", "story", "Solicitar o cartão de débito virtual", 8, 11], ["E4", "story", "Juros e multa configuráveis no boleto", 3, 11], ["E5", "story", "Bloqueio preventivo por dispositivo desconhecido", 5, 11], ["E4", "bug", "Falha intermitente ao gerar boletos em lote", 5, 11], ["", "task", "Plano de lançamento público e comunicação", 3, 11, "", "po"],
    ["E6", "story", "Bloquear e desbloquear o cartão no app", 5, 12], ["E6", "story", "Senha do cartão e CVV dinâmico", 8, 12, "", "bruno"], ["E10", "story", "Passagem para operação: SLAs, escalonamento e plantão", 5, 12], ["E5", "story", "Score de fraude em tempo real", 8, 13, "co"],
    ["E6", "story", "Compras on-line com o cartão virtual", 8, 13], ["E6", "story", "Gastos do cartão no extrato", 5, 13, "", "bruno"], ["E7", "story", "Painel de fluxo de caixa (entradas e saídas)", 8, 13], ["E5", "task", "Revisão de segurança (OWASP MASVS)", 5, 13, "", "diego"], ["E6", "bug", "Push de compra no cartão chega atrasado", 3, 13],
    ["E6", "story", "Cartão virtual na carteira digital (Apple Pay e Google Pay)", 8, 14, "doing", "marina"], ["E7", "story", "Categorização automática de despesas", 5, 14, "doing", "camila"], ["E5", "story", "Antifraude com aprendizado de máquina (piloto)", 8, 14, "review", "patricia"], ["E10", "task", "SLOs e orçamento de erro por serviço", 3, 14, "done", "lucas"], ["E2", "bug", "Extrato não carrega em contas com mais de 5 mil lançamentos", 3, 14, "doing", "bruno"], ["E10", "task", "Correções do hypercare e suporte N3 à operação", 5, 14, "doing", "bruno"],
    ["E7", "story", "Conciliação de recebimentos com o ERP (API)", 8, 15, "", "bruno"], ["E7", "story", "Previsão de saldo para 30 dias", 5, 15, "", "camila"], ["E7", "story", "Meta de faturamento mensal", 3, 15, "", "camila"], ["E6", "story", "Limite de gasto por cartão virtual", 5, 15, "", "marina"], ["E10", "story", "Réplica de leitura do banco do Pix e conciliação separada", 5, 15, "", "lucas"],
    ["E8", "story", "Simulação de antecipação de recebíveis", 8, 0], ["E8", "story", "Contratar a antecipação no app", 13, 0], ["E8", "story", "Registro dos recebíveis na registradora", 8, 0], ["E9", "story", "Consentimento do Open Finance", 8, 0], ["E9", "story", "Saldo de outros bancos no app", 8, 0], ["E9", "story", "Iniciação de pagamento via Open Finance", 13, 0], ["E7", "story", "Exportar relatório para o contador", 5, 0], ["E5", "story", "MFA por aplicativo autenticador", 5, 0], ["E5", "task", "Programa de bug bounty", 3, 0], ["E1", "story", "Abertura para empresas com dois ou mais sócios", 8, 0]
  ];
  const DESC = {
    "Cadastro inicial com CNPJ e e-mail": "Como dona de um MEI, quero começar o cadastro só com o CNPJ e o e-mail, para abrir a conta sem ir à agência.\n\nCritérios de aceite:\n- CNPJ validado em tempo real\n- E-mail confirmado por código\n- Retomar o cadastro de onde parou",
    "Enviar Pix por chave": "Como dono de negócio, quero enviar Pix por chave, para pagar fornecedores na hora.\n\nCritérios de aceite:\n- Confirmação com o nome e o banco do recebedor\n- Biometria para confirmar\n- Comprovante em PDF",
    "Pix QR dinâmico para cobrança": "Como dono de oficina, quero gerar um QR dinâmico com valor e vencimento, para o cliente pagar sem erro.\n\nCritérios de aceite:\n- QR com valor, juros e multa\n- Baixa automática no pagamento\n- Aviso ao cliente por WhatsApp",
    "Passagem para operação: SLAs, escalonamento e plantão": "Entregar o produto à operação antes do lançamento.\n\nCritérios de aceite:\n- SLAs de P1 a P4 configurados na central de operações (ITSM)\n- Matriz de escalonamento N1, N2 e N3 e plantão 24×7\n- Runbooks publicados na base de conhecimento\n- Aceite formal da operação",
    "Cartão virtual na carteira digital (Apple Pay e Google Pay)": "Como analista financeira, quero colocar o cartão virtual na carteira do celular, para pagar por aproximação.\n\nCritérios de aceite:\n- Tokenização aprovada pela bandeira\n- Confirmação por biometria\n- Aviso push a cada compra",
    "Antifraude com aprendizado de máquina (piloto)": "Piloto do modelo de score em 10% das transações Pix.\n\nCritérios de aceite:\n- Falsos positivos abaixo de 1%\n- Decisão em menos de 150 ms\n- Comparação com as regras atuais no relatório",
    "Extrato não carrega em contas com mais de 5 mil lançamentos": "Aberto a partir do incidente da central de operações (ITSM).\n\nCorreção: paginação no servidor e índice por data.",
    "Réplica de leitura do banco do Pix e conciliação separada": "Solução definitiva do problema “Picos de latência no banco do Pix às segundas, 9h” (central de operações).\n\nCritérios de aceite:\n- Conciliação lê só da réplica\n- p95 do Pix abaixo de 800 ms às segundas",
    "MFA por aplicativo autenticador": "Ação do problema “Tentativas recorrentes de credential stuffing” (central de operações)."
  };
  // retrospectives: sprint, went well, to improve, ideas, actions [text, who, due sprint, status]
  const RETROS = [
    { s: 4, good: ["Prova de vida aprovada no primeiro teste com 50 usuários", "Pentest do onboarding sem falha crítica"], bad: ["“Convidar sócios” (8 SP) era grande demais e não coube na sprint", "Duas histórias chegaram sem critérios de aceite completos"], ideas: ["Fatiar histórias pelo fluxo do usuário", "Exemplos reais nos critérios de aceite"],
      actions: [["Quebrar histórias acima de 5 SP no refinamento", "sm", 5, "done"], ["Critérios de aceite com exemplos antes do planejamento da sprint", "po", 5, "done"]] },
    { s: 9, good: ["Link de pagamento entregue com dois dias de folga", "Primeiros mil boletos emitidos no beta"], bad: ["O teste de carga não terminou: o ambiente foi reservado tarde", "O QA entrou tarde no refinamento"], ideas: ["Calendário de ambientes compartilhado", "QA como par do PO no refinamento"],
      actions: [["Reservar o ambiente de carga com uma sprint de antecedência", "lucas", 10, "done"], ["Incluir o QA no refinamento semanal", "diego", 10, "done"]] },
    { s: 12, good: ["Passagem para operação aceita sem pendências", "Cartão bloqueia e desbloqueia em menos de 2 segundos"], bad: ["Muitos itens em paralelo: o score de fraude não terminou", "Chamados do hypercare interromperam o time"], ideas: ["Limite de WIP no quadro", "Uma pessoa por semana dedicada ao hypercare"],
      actions: [["Limitar o WIP do time a 5 itens em andamento", "sm", 13, "done"], ["Escala semanal de hypercare com uma pessoa dedicada", "lucas", 13, "done"]] },
    { s: 13, good: ["Entrada em serviço sem incidente P1 aberto", "Painel de fluxo de caixa elogiado pelos clientes do beta"], bad: ["A dependência da bandeira do cartão não tinha um dono claro", "Os testes de regressão do cartão ainda são manuais"], ideas: ["Ponto semanal com a bandeira", "Automatizar a regressão no pipeline"],
      actions: [["Ponto semanal com a bandeira do cartão (dono da dependência)", "pm", 14, "doing"], ["Automatizar os testes de regressão do cartão", "diego", 15, "todo"]] }
  ];
  const ENTRY = "2026-11-27"; // entrada em serviço: 6 meses após o início do projeto (fim da Sprint 13)

  function buildPlanning(owner, member, nowTs) {
    const PI = window.PLAN_INITIAL, base = PI("scrum", "VerdePay · App Conta PJ", {});
    const items = {}, sprints = {};
    let n = 0;
    function add(o) { n++; const id = "i" + n; o.order = n; o.key = "VP-" + n; items[id] = o; return id; }
    const today = iso(nowTs), refs = {};
    const ini = {
      I1: add({ type: "initiative", title: "Conta digital PJ completa", status: "doing", start: "2026-06-01", end: "2027-04-30", krs: { "o1|k1": true, "o1|k2": true }, progress: 55, assignee: T.po.email }),
      I2: add({ type: "initiative", title: "Recebimentos e cobrança: ser o caixa do pequeno negócio", status: "doing", start: "2026-07-27", end: "2027-03-19", krs: { "o2|k1": true, "o2|k2": true }, progress: 60, assignee: T.po.email }),
      I3: add({ type: "initiative", title: "Segurança, antifraude e operação confiável", status: "doing", start: "2026-06-01", end: "2026-12-11", krs: { "o3|k1": true, "o3|k2": true, "o3|k3": true }, progress: 80, assignee: T.pm.email })
    };
    const ep = {};
    EPICS.forEach(function (e) {
      const done = e[4] < today, doing = !done && e[3] <= today;
      ep[e[0]] = add({ type: "epic", title: e[1], parent: ini[e[2]], status: done ? "done" : doing ? "doing" : "todo", start: e[3], end: e[4], progress: done ? 100 : doing ? 45 : 0, assignee: T[e[5]].email });
      if (done) items[ep[e[0]]].doneAt = ts(e[4], 17);
    });
    ep.E11 = add({ type: "epic", title: "Melhoria contínua: ações das retrospectivas", parent: ini.I3, status: "doing", start: "2026-07-24", end: "2026-12-25", progress: 75, assignee: T.sm.email });
    [["MVP em beta fechado (500 MEIs)", "2026-08-07", "I1"], ["Lançamento público nas lojas", "2026-10-16", "I1"], ["Entrada em serviço: a operação assume o produto", ENTRY, "I3"], ["Cartão virtual liberado para todos", "2026-12-18", "I1"], ["Antecipação de recebíveis no ar", "2027-03-19", "I2"]].forEach(function (m) {
      const done = m[1] < today, id = add({ type: "milestone", title: m[0], parent: ini[m[2]], status: done ? "done" : "todo", start: m[1], end: m[1] });
      if (done) { items[id].doneAt = ts(m[1], 18); items[id].progress = 100; }
      if (m[1] === ENTRY) { items[id].desc = "Seis meses após o início do projeto, depois de 6 semanas de hypercare (16/10 a 27/11), a central “VerdePay · Central de operações” assume incidentes, problemas e mudanças do produto. O time de produto segue na evolução e no suporte N3."; refs.entry = id; }
    });
    const rep = {};
    STORIES.forEach(function (s, i) {
      const sp = s[4], o = { type: s[1], title: s[2], points: s[3], status: "todo" };
      if (s[0]) o.parent = ep[s[0]];
      if (DESC[s[2]]) o.desc = DESC[s[2]];
      const who = s[6] || (s[1] === "bug" ? "bruno" : s[0] ? EPICS.find(function (e) { return e[0] === s[0]; })[5] : "sm");
      if (sp) o.assignee = T[who].email;
      if (i % 5 === 1) o.prio = true;
      if (sp >= 1 && sp <= 13) {
        const from = s[5] === "co" ? sp - 1 : sp, a = sStart(from);
        o.created = ts(a, 10) - (4 + (i * 3) % 18) * DAY;
        o.startedAt = ts(a, 9) + ((i % 4) + 1) * DAY;
        o.doneAt = s[5] === "co" ? ts(sStart(sp), 15) + ((i % 3) + 2) * DAY : Math.min(o.startedAt + (2 + (i * 7) % 6) * DAY + 5 * 3600e3, ts(sEnd(sp), 17));
        o.status = "done"; o.progress = 100; o.sprint = "s" + sp;
        [from, sp].filter(function (v, k, arr) { return arr.indexOf(v) === k; }).forEach(function (x) {
          rep[x] = rep[x] || { items: 0, done: 0, sp: 0, spDone: 0, noSp: 0 };
          rep[x].items++; rep[x].sp += s[3]; if (x === sp) { rep[x].done++; rep[x].spDone += s[3]; }
        });
        if (s[2] === "Emissão de boleto com registro") o.blocks = { b1: { type: "external", desc: "Aguardando a homologação do banco liquidante para o registro de boletos.", since: ts(sStart(8), 10) + DAY, until: ts(sStart(8), 10) + 4 * DAY, by: owner, party: "Banco liquidante", resolution: "Homologação concluída e ambiente liberado." } };
      } else if (sp === 14) {
        o.sprint = "s14"; o.created = ts(sStart(14), 10) - (5 + i % 10) * DAY; o.status = s[5];
        if (s[5] !== "todo") o.startedAt = ts(sStart(14), 9) + (i % 2) * 3600e3;
        if (s[5] === "done") { o.doneAt = nowTs - 3 * 3600e3; o.progress = 100; } else if (s[5] === "doing") o.progress = 40; else if (s[5] === "review") o.progress = 85;
        if (s[2].indexOf("carteira digital") > 0) o.blocks = { b1: { type: "external", desc: "Aguardando a bandeira liberar o ambiente de tokenização para a carteira digital.", since: ts(sStart(14), 9) - 2 * DAY, by: owner, party: "Bandeira do cartão", contact: "Gerente de parcerias da bandeira", eta: addDays(sStart(14), 5) } };
      } else if (sp === 15) {
        o.sprint = "s15"; o.created = nowTs - (3 + i % 12) * DAY;
      } else {
        o.created = nowTs - (20 + (i * 5) % 60) * DAY;
      }
      const id = add(o);
      if (/Extrato não carrega/.test(s[2])) refs.bugExtrato = id;
      if (/Réplica de leitura/.test(s[2])) refs.replica = id;
      if (/MFA por aplicativo/.test(s[2])) refs.mfa = id;
      if (/Passagem para operação/.test(s[2])) refs.handover = id;
    });
    // retrospective actions → planning items (plano de ação)
    RETROS.forEach(function (r) {
      r.actions.forEach(function (a) {
        const st = a[3], start = sEnd(r.s), end = sEnd(a[2]);
        const o = { type: "task", title: a[0], parent: ep.E11, status: st, start: start, end: end, assignee: T[a[1]].email, created: ts(start, 16), desc: "Ação da retrospectiva da Sprint " + r.s + ". Prazo: fim da Sprint " + a[2] + " (" + br(end) + ")." };
        if (st !== "todo") o.startedAt = ts(sStart(r.s + 1), 10);
        if (st === "done") { o.doneAt = ts(addDays(end, -2), 15); o.progress = 100; } else if (st === "doing") o.progress = 50;
        add(o);
      });
    });
    for (let s = 1; s <= 15; s++) {
      const S = { name: "Sprint " + s, start: sStart(s), end: sEnd(s), weeks: 2, goal: GOALS[s], order: s, state: s <= 13 ? "closed" : s === 14 ? "active" : "planned" };
      if (s <= 13) { S.closedAt = ts(sEnd(s), 18); S.report = rep[s]; }
      sprints["s" + s] = S;
    }
    Object.keys(items).forEach(function (k) { const it = items[k]; if (!it.created) it.created = ts(it.start || S1, 9) - 10 * DAY; it.updated = it.doneAt || nowTs - (Number(k.slice(1)) % 7) * DAY; Object.keys(it).forEach(function (f) { if (it[f] === undefined) delete it[f]; }); });
    const roles = {}; Object.keys(T).forEach(function (r) { roles[key(T[r].email)] = T[r].role; });
    const okrs = {
      o1: { title: "Ser a conta PJ preferida dos MEIs", period: "2026-Q4", owner: T.po.email, order: 1, created: ts("2026-10-01", 9), by: owner, krs: {
        k1: { title: "Contas ativas: de 0 para 15 mil", start: 0, target: 15000, current: 11200, unit: "", order: 1 },
        k2: { title: "Contas abertas em até 10 minutos: de 40% para 90%", start: 40, target: 90, current: 78, unit: "%", order: 2 } } },
      o2: { title: "Ser o caixa do pequeno negócio", period: "2026-Q4", owner: T.po.email, order: 2, created: ts("2026-10-01", 9), by: owner, krs: {
        k1: { title: "Pix recebido por mês: de R$ 20 milhões para R$ 120 milhões", start: 20, target: 120, current: 86, unit: "R$ mi", order: 1 },
        k2: { title: "Clientes que usam a cobrança: de 10% para 40%", start: 10, target: 40, current: 31, unit: "%", order: 2 } } },
      o3: { title: "Operar com a segurança e a estabilidade de um banco", period: "2026-Q4", owner: T.pm.email, order: 3, created: ts("2026-10-01", 9), by: owner, krs: {
        k1: { title: "Disponibilidade do Pix: de 99,5% para 99,95%", start: 99.5, target: 99.95, current: 99.91, unit: "%", order: 1 },
        k2: { title: "Incidentes P1 resolvidos dentro do SLA: de 70% para 95%", start: 70, target: 95, current: 88, unit: "%", order: 2 },
        k3: { title: "Perdas com fraude: de 0,08% para 0,03% do volume", start: 0.08, target: 0.03, current: 0.04, unit: "%", order: 3 } } }
    };
    const months = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
    const kpis = {
      k1: { name: "Contas ativas", kind: "value", a: "Contas ativas no fim do mês", unit: "", dir: "up", target: 15000, dec: 0, order: 1 },
      k2: { name: "Disponibilidade do Pix", kind: "percent", a: "Minutos disponíveis", b: "Minutos no mês", unit: "%", dir: "up", target: 99.95, dec: 2, order: 2 },
      k3: { name: "Incidentes P1 no mês", kind: "value", a: "Incidentes P1", unit: "", dir: "down", target: 1, dec: 0, order: 3 }
    };
    const kv = { k1: [0, 0, 480, 2600, 7400, 11200], k2: [[43170, 43200], [44590, 44640], [44590, 44640], [43170, 43200], [44610, 44640], [43170, 43200]], k3: [0, 1, 3, 2, 2, 1] };
    const kpiv = { k1: {}, k2: {}, k3: {} };
    months.forEach(function (m, i) { kpiv.k1[m] = { a: kv.k1[i] }; kpiv.k2[m] = { a: kv.k2[i][0], b: kv.k2[i][1] }; kpiv.k3[m] = { a: kv.k3[i] }; });
    const settings = Object.assign({}, base.settings, { prefix: "VP", seq: n, useSP: true, sprintWeeks: 2, roles: roles, itsm: IID, kpiTab: true });
    // big numbers (for the board)
    const all = Object.keys(items).map(function (k) { return items[k]; }), leaf = all.filter(function (i) { return ["story", "task", "bug"].indexOf(i.type) >= 0 && i.status === "done" && i.doneAt; });
    const closed = []; for (let s = 1; s <= 13; s++) closed.push(rep[s]);
    const spDone = closed.reduce(function (t, r) { return t + r.spDone; }, 0), spCom = closed.reduce(function (t, r) { return t + r.sp; }, 0);
    const last6 = closed.slice(-6).map(function (r) { return r.spDone; });
    const lead = leaf.map(function (i) { return (i.doneAt - i.created) / DAY; }), cyc = leaf.filter(function (i) { return i.startedAt; }).map(function (i) { return (i.doneAt - i.startedAt) / DAY; });
    const avg = function (a) { return a.reduce(function (t, x) { return t + x; }, 0) / (a.length || 1); };
    const s14 = all.filter(function (i) { return i.sprint === "s14"; });
    const stats = {
      sprints: 13, spDone: spDone, spCom: spCom, predict: spDone / spCom * 100, vel: spDone / 13, vel6: avg(last6),
      best: closed.reduce(function (b, r, i) { return r.spDone > b.v ? { v: r.spDone, s: i + 1 } : b; }, { v: 0, s: 0 }),
      stories: leaf.filter(function (i) { return i.type === "story"; }).length, bugs: leaf.filter(function (i) { return i.type === "bug"; }).length, tasks: leaf.filter(function (i) { return i.type === "task"; }).length,
      lead: avg(lead), cycle: avg(cyc), s13: rep[13].spDone, s14: s14.reduce(function (t, i) { return t + (i.points || 0); }, 0),
      perSprint: closed.map(function (r) { return r.spDone; }), committed: closed.map(function (r) { return r.sp; })
    };
    return { data: { settings: settings, items: items, sprints: sprints, okrs: okrs, kpis: kpis, kpiv: kpiv }, refs: refs, stats: stats };
  }

  /* ================= boards ================= */
  const STEPS = [
    ["1. Abertura · 2 min", "Onde: Meus quadros → workspace “" + WSNAME + "”.", "Fale: “Vou mostrar uma fintech fictícia, a VerdePay, da ideia até a operação, sem sair do CM Collaborator.”", ["Workspace aberto em português", "Mostrar os 7 quadros, o planejamento e a central de operações"]],
    ["2. Concepção · 3 min", "Onde: quadro “1 · Concepção – visão e Lean Canvas”.", "Fale: o problema do MEI (banco caro e burocrático), a proposta de valor e as hipóteses validadas antes de construir.", ["Ler a visão do produto", "Percorrer o Lean Canvas", "Mostrar hipóteses validadas, em teste e descartadas"]],
    ["3. Persona · 2 min", "Onde: quadro “2 · Mapa de persona”.", "Fale: para quem construímos — Juliana (MEI), Ricardo (oficina) e Fernanda (financeiro de PME).", ["Apontar a principal dor de cada persona", "Ligar uma dor a uma funcionalidade do backlog"]],
    ["4. Construção do backlog · 2 min", "Onde: quadro “3 · Construção do backlog – story map”.", "Fale: a jornada do cliente vira atividades e histórias, fatiadas em MVP, Release 2 e Release 3.", ["Mostrar a faixa do MVP", "Explicar o corte de escopo"]],
    ["5. OKRs · 2 min", "Onde: planejamento “VerdePay · App Conta PJ” → aba OKRs.", "Fale: três objetivos do trimestre, com KRs de valor inicial, meta e atual, ligados às iniciativas.", ["Abrir um objetivo e mostrar o progresso", "Mostrar a iniciativa ligada ao KR"]],
    ["6. Roadmap · 2 min", "Onde: aba Roadmap.", "Fale: épicos de junho/26 a abril/27 e os marcos — MVP, lançamento nas lojas, entrada em serviço, cartão virtual e antecipação.", ["Mostrar o que já foi entregue e o que vem depois"]],
    ["7. Sprints em execução · 3 min", "Onde: abas Backlog e Quadros → Sprint 14 (em andamento).", "Fale: seis meses de execução e 13 sprints fechadas. A sprint atual tem um impedimento externo: a bandeira do cartão.", ["Abrir o item bloqueado e mostrar o impedimento", "Mostrar papéis: PM, PO, Scrum Master e desenvolvedores"]],
    ["8. Big numbers e relatórios · 3 min", "Onde: aba Relatórios e quadro “5 · Big numbers e capacidade da equipe”.", "Fale: velocidade, previsibilidade, lead time, cycle time e fluxo acumulado (CFD) das 13 sprints.", ["Filtrar uma sprint e fazer drill-down por épico", "Mostrar a aba Indicadores (contas ativas, disponibilidade e P1)"]],
    ["9. Retrospectivas e planos de ação · 2 min", "Onde: quadro “4 · Retrospectivas e planos de ação”.", "Fale: cada retrospectiva gerou ações com dono e prazo, e elas são acompanhadas no planejamento.", ["Mostrar uma retrospectiva completa", "No planejamento, abrir o épico “Melhoria contínua”"]],
    ["10. Capacidade da equipe · 2 min", "Onde: quadro “5 · Big numbers e capacidade da equipe”.", "Fale: a capacidade da Sprint 14 por pessoa (férias, plantão e foco) comparada ao compromisso e à média histórica.", ["Mostrar a decisão de tirar a conciliação com ERP da sprint"]],
    ["11. Do projeto ao serviço · 3 min", "Onde: quadro “6 · Do projeto ao serviço” e aba Serviço do planejamento.", "Fale: lançamento em 16/10, hypercare de 6 semanas e entrada em serviço em 27/11, seis meses após o início.", ["Mostrar a matriz de escalonamento e os SLAs", "Na aba Serviço, mostrar chamados ligados a itens do planejamento"]],
    ["12. Central de operações (ITSM) · 3 min", "Onde: central “VerdePay · Central de operações”.", "Fale: incidentes de infraestrutura, aplicação e cibersegurança, com prioridade, SLA, problema, mudança, CMDB e base de conhecimento.", ["Na Fila, clicar em “Todos abertos”", "Abrir um incidente de cada tipo", "Mostrar o problema, a mudança ligada, o CMDB e um runbook"]],
    ["13. Fechamento · 1 min", "Onde: volte a Meus quadros.", "Fale: “Da ideia à execução, organize o trabalho em um só lugar.” Proponha um piloto de 30 dias com um caso real do cliente.", ["Combinar o próximo passo e a data"]]
  ];
  function boardRoteiro(owner) {
    const k = kit(owner);
    const y = k.H(0, 0, 1900, "Roteiro da apresentação – VerdePay (fintech fictícia)", "Siga os passos na ordem e marque cada item. Tempo total: cerca de 30 minutos. Antes de começar: entre na conta, confirme o idioma PT-BR e deixe o planejamento e a central de operações abertos em outras abas.") + 70;
    STEPS.forEach(function (s, i) {
      const x = (i % 2) * 960, yy = y + Math.floor(i / 2) * 330;
      k.F(x, yy, 920, 270, s[0], i >= 6 && i <= 11 ? BG.teal : BG.navy);
      k.SL(x + 24, yy + 50, 872, 56, s[1], "#ffffff", 16);
      k.SL(x + 24, yy + 114, 872, 70, s[2], BG.yellow, 16);
      k.T(x + 28, yy + 194, s[3].map(function (c) { return "☐ " + c; }).join("\n"), 16, 860, "#1c2033");
    });
    return toData(k.out);
  }
  function boardConcepcao(owner) {
    const k = kit(owner);
    let y = k.H(0, 0, 2000, "Concepção – visão do produto e Lean Canvas", "A VerdePay é uma fintech FICTÍCIA, usada para demonstração: conta digital PJ para MEIs e pequenas empresas. Discovery em maio de 2026.") + 70;
    k.SL(0, y, 2000, 90, "Visão: “Ser o caixa do pequeno negócio brasileiro: abrir a conta em minutos, receber por Pix e boleto sem tarifa escondida e saber, todos os dias, quanto sobra no fim do mês.”", BG.teal, 22);
    y += 120;
    const W = 380, H = 420, gap = 25;
    [["Problema", BG.red, ["Bancos tradicionais cobram tarifas altas do MEI", "Abrir conta PJ leva dias e exige ida à agência", "O dono mistura a conta pessoal e a da empresa"], C.red],
      ["Solução", BG.green, ["Conta PJ 100% digital, aberta em menos de 10 minutos", "Pix, boleto e link de pagamento no mesmo app", "Painel de fluxo de caixa automático"], C.green],
      ["Proposta de valor única", BG.yellow, ["“Sua empresa no bolso, sem tarifa surpresa.”", "Abre em minutos, recebe na hora e mostra quanto sobra"], C.yellow],
      ["Vantagem injusta", BG.purple, ["Antifraude próprio, treinado com dados de MEIs", "Parceria com três associações comerciais"], C.purple],
      ["Segmentos de clientes", BG.blue, ["MEIs de serviços e alimentação", "Pequenas empresas com até 10 funcionários", "Primeiros clientes: confeitarias, oficinas e salões"], C.blue]
    ].forEach(function (c, i) {
      const x = i * (W + gap);
      k.F(x, y, W, H, c[0], c[1]);
      c[2].forEach(function (t, j) { k.S(x + 20 + (j % 2) * 175, y + 50 + Math.floor(j / 2) * 150, t, c[3], 165, 135); });
    });
    y += H + 60;
    [["Métricas-chave", BG.orange, ["Contas ativas", "Volume de Pix recebido", "Ativação em 7 dias", "Taxa de fraude"], C.orange, 1], ["Canais", BG.teal, ["Indicação com bônus", "Associações comerciais", "Lojas de aplicativos e redes sociais"], C.teal, 3]].forEach(function (c) {
      const x = c[4] * (W + gap);
      k.F(x, y, W, 330, c[0], c[1]);
      c[2].forEach(function (t, j) { k.S(x + 20 + (j % 2) * 175, y + 50 + Math.floor(j / 2) * 140, t, c[3], 165, 125); });
    });
    y += 390;
    const half = 985;
    k.F(0, y, half, 260, "Estrutura de custos", BG.gray);
    ["Nuvem e processamento", "Parceiros: emissor do cartão e bureau de KYC", "Time de produto e tecnologia", "Marketing de aquisição"].forEach(function (t, j) { k.S(20 + j * 240, y + 60, t, C.gray, 220, 130); });
    k.F(half + 30, y, 2000 - half - 30, 260, "Fontes de receita", BG.green);
    ["Tarifa por boleto pago (R$ 1,90)", "Intercâmbio do cartão de débito", "Antecipação de recebíveis (2027)", "Plano Pro com relatórios avançados"].forEach(function (t, j) { k.S(half + 50 + j * 240, y + 60, t, C.green, 220, 130); });
    y += 330;
    k.F(0, y, 2000, 300, "Hipóteses e validação (discovery, maio de 2026)", BG.white);
    [["✅ Validada: 72% dos 40 MEIs entrevistados pagam tarifa mensal e querem trocar de banco", C.green], ["✅ Validada: abrir a conta sem ir à agência é decisivo para 8 em cada 10", C.green], ["✅ Validada: cobrar com Pix QR reduz a inadimplência (teste com 15 negócios)", C.green], ["🧪 Em teste: o dono quer a previsão de saldo para 30 dias", C.yellow], ["🧪 Em teste: antecipação de recebíveis com taxa abaixo de 2,5% ao mês", C.yellow], ["❌ Descartada: maquininha física própria no lançamento", C.red]].forEach(function (h, j) { k.S(20 + j * 325, y + 60, h[0], h[1], 305, 200); });
    return toData(k.out);
  }
  const PERSONAS = [
    { name: "👩‍🍳 Juliana Prado, 34 anos", role: "MEI · Confeitaria por encomenda · Belo Horizonte", quote: "“Vendo pelo Instagram e recebo no meu Pix pessoal. No fim do mês, não sei quanto foi da confeitaria e quanto foi meu.”",
      goals: ["Separar o dinheiro da empresa do pessoal", "Receber das clientes sem pagar taxa", "Cobrar as encomendas grandes"],
      pains: ["O banco cobrava R$ 59 por mês pela conta PJ", "Perde tempo conferindo quem já pagou", "Não entende os relatórios do banco"],
      gains: ["Abrir a conta pelo celular entre uma entrega e outra", "Aviso na hora em que o Pix cai", "Saber o lucro do mês sem planilha"],
      use: ["Usa só o celular (Android)", "Vende pelo Instagram e pelo WhatsApp Business", "Recebe 80% das vendas por Pix"] },
    { name: "👨‍🔧 Ricardo Alves, 47 anos", role: "Dono de oficina mecânica · 4 funcionários · Campinas", quote: "“Metade dos clientes paga no boleto e atrasa. Preciso cobrar sem ficar ligando para ninguém.”",
      goals: ["Reduzir a inadimplência", "Pagar fornecedores e funcionários em dia", "Ter crédito quando o caixa aperta"],
      pains: ["O boleto do banco é caro e demora a compensar", "Esquece de cobrar os clientes atrasados", "Antecipação do banco com taxa alta"],
      gains: ["Lembrete automático de cobrança", "Boleto com Pix no mesmo documento", "Antecipar recebíveis com uma taxa justa"],
      use: ["Usa o computador no escritório e o celular na oficina", "O contador recebe os extratos por e-mail", "Recebe por boleto, Pix e cartão"] },
    { name: "👩‍💼 Fernanda Costa, 29 anos", role: "Analista financeira · Loja de materiais com 9 funcionários · Recife", quote: "“Concilio tudo à mão no ERP. Se o extrato viesse categorizado, eu ganharia dois dias por mês.”",
      goals: ["Conciliar os recebimentos com o ERP", "Controlar os gastos com cartão da equipe", "Enviar relatórios ao contador"],
      pains: ["Exporta o extrato em PDF e digita tudo de novo", "Cartões corporativos sem limite por pessoa", "Acesso compartilhado com uma única senha"],
      gains: ["Integração com o ERP por API", "Cartão virtual por funcionário, com limite", "Perfis de acesso para sócios e financeiro"],
      use: ["Usa a versão web no computador", "Exporta CSV e OFX toda semana", "Precisa de MFA e trilha de auditoria"] }
  ];
  function boardPersona(owner) {
    const k = kit(owner);
    const y = k.H(0, 0, 2220, "Mapa de persona – para quem a VerdePay existe", "Três personas fictícias, construídas a partir de 40 entrevistas da discovery (maio de 2026).") + 70;
    PERSONAS.forEach(function (p, i) {
      const x = i * 750, W = 720;
      k.F(x, y, W, 1360, p.name, [BG.yellow, BG.blue, BG.purple][i]);
      k.SL(x + 20, y + 50, W - 40, 50, p.role, "#ffffff", 17);
      k.SL(x + 20, y + 110, W - 40, 90, p.quote, BG.navy, 17);
      [["🎯 Objetivos", p.goals, C.green], ["😣 Dores", p.pains, C.red], ["✨ Ganhos esperados", p.gains, C.blue], ["📱 Comportamento e canais", p.use, C.yellow]].forEach(function (sec, j) {
        const yy = y + 220 + j * 280;
        k.T(x + 24, yy, sec[0], 20, 600);
        sec[1].forEach(function (t, m) { k.S(x + 20 + m * 230, yy + 40, t, sec[2], 215, 200); });
      });
    });
    return toData(k.out);
  }
  function boardStoryMap(owner) {
    const k = kit(owner);
    let y = k.H(0, 0, 2300, "Construção do backlog – story map", "Jornada do cliente → atividades → histórias, fatiadas em releases. Cada nota amarela é uma história do planejamento “VerdePay · App Conta PJ”.") + 70;
    const ACT = [
      ["Abrir a conta", [["Cadastro com CNPJ", "Prova de vida (selfie)", "Análise KYC/KYB"], ["Convidar sócios e permissões", "Abertura em menos de 10 min"], ["Empresas com dois ou mais sócios"]]],
      ["Movimentar dinheiro", [["Saldo e extrato", "Enviar Pix por chave", "Comprovantes em PDF"], ["Pix copia e cola e QR", "Agendamento de Pix", "Devolução de Pix (MED)"], ["Open Finance: saldo de outros bancos"]]],
      ["Receber dos clientes", [["Receber Pix e conciliar"], ["Boleto com registro", "Pix QR dinâmico", "Link de pagamento", "Lembrete de cobrança"], ["Cobrança recorrente", "Antecipação de recebíveis"]]],
      ["Pagar e gastar", [["Pagar boletos"], ["Cartão de débito virtual", "Bloquear e desbloquear o cartão"], ["Carteira digital", "Limite por cartão"]]],
      ["Controlar as finanças", [["Busca no extrato", "Exportar CSV e OFX"], ["Relatório de recebimentos"], ["Fluxo de caixa", "Categorização automática", "Previsão de 30 dias", "Integração com ERP"]]],
      ["Proteger a conta", [["Login com biometria", "Dispositivo confiável"], ["Alerta de transação suspeita", "Autenticação reforçada no Pix"], ["Antifraude com ML", "MFA por aplicativo"]]]
    ];
    const REL = [["MVP – beta fechado (agosto de 2026)", BG.green], ["Release 2 – lançamento nas lojas (outubro de 2026)", BG.blue], ["Release 3 – dezembro de 2026 a abril de 2027", BG.purple]];
    const CW = 370, top = y;
    const ids = ACT.map(function (a, i) { return k.Sh(30 + i * CW, top, 330, 80, "rect", a[0], "#0E1A33", "#ffffff"); });
    ids.slice(1).forEach(function (id, i) { k.A(ids[i], id); });
    y = top + 120;
    REL.forEach(function (r, ri) {
      k.F(0, y, 2260, 470, r[0], r[1]);
      ACT.forEach(function (a, i) { (a[1][ri] || []).forEach(function (t, j) { k.S(30 + i * CW + (j % 2) * 165, y + 50 + Math.floor(j / 2) * 140, t, C.yellow, 155, 125); }); });
      y += 530;
    });
    k.SL(0, y, 2260, 70, "Corte de escopo: maquininha física e conta PF ficaram fora do roadmap (hipótese descartada na discovery). Priorização: MoSCoW e valor × esforço no refinamento semanal com o PO.", BG.yellow, 18);
    return toData(k.out);
  }
  function boardRetro(owner) {
    const k = kit(owner);
    let y = k.H(0, 0, 2200, "Retrospectivas e planos de ação", "Quatro retrospectivas do projeto. Cada ação tem dono e prazo e é acompanhada no planejamento, no épico “Melhoria contínua: ações das retrospectivas”.") + 70;
    const ST = { done: "✅ Concluída", doing: "🔄 Em andamento", todo: "⏳ A fazer" };
    RETROS.forEach(function (r) {
      k.F(0, y, 2200, 440, "Retrospectiva da Sprint " + r.s + " (" + br(sStart(r.s)) + " a " + br(sEnd(r.s)) + ") · Objetivo: " + GOALS[r.s], BG.white);
      [["👍 O que foi bem", r.good, C.green], ["🔧 O que pode melhorar", r.bad, C.red], ["💡 Ideias", r.ideas, C.blue]].forEach(function (col, c) {
        const x = 20 + c * 520;
        k.T(x, y + 50, col[0], 19, 480);
        col[1].forEach(function (t, j) { k.S(x + j * 250, y + 90, t, col[2], 235, 160); });
      });
      k.T(1580, y + 50, "✅ Ações (dono · prazo)", 19, 600);
      r.actions.forEach(function (a, j) { k.SL(1580, y + 90 + j * 150, 600, 135, a[0] + "\nDono: " + T[a[1]].name + " · Prazo: Sprint " + a[2] + " (" + br(sEnd(a[2])) + ")\n" + ST[a[3]], a[3] === "done" ? BG.green : a[3] === "doing" ? BG.yellow : BG.gray, 16); });
      y += 520;
    });
    k.F(0, y, 2200, 90 + RETROS.length * 2 * 30, "Plano de ação consolidado", BG.navy);
    const lines = []; RETROS.forEach(function (r) { r.actions.forEach(function (a) { lines.push(ST[a[3]] + "   " + a[0] + " — " + T[a[1]].name + " — Sprint " + a[2] + " (origem: retrospectiva da Sprint " + r.s + ")"); }); });
    k.T(30, y + 60, lines.join("\n"), 18, 2140);
    return toData(k.out);
  }
  function boardCapacidade(owner, st) {
    const k = kit(owner);
    let y = k.H(0, 0, 2200, "Big numbers e capacidade da equipe", "Resultados de seis meses de projeto (13 sprints fechadas, de 01/06 a 27/11/2026) e a capacidade da Sprint 14 (" + br(sStart(14)) + " a " + br(sEnd(14)) + ").") + 70;
    const tiles = [
      [nf(st.sprints), "sprints fechadas"], [nf(st.spDone), "story points entregues"], [nf(st.vel, 1), "SP por sprint (média)"], [nf(st.predict, 0) + "%", "previsibilidade (entregue ÷ comprometido)"],
      [nf(st.stories), "histórias entregues"], [nf(st.bugs), "bugs corrigidos"], [nf(st.lead, 1) + " dias", "lead time médio"], [nf(st.cycle, 1) + " dias", "cycle time médio"],
      ["11,2 mil", "contas ativas"], ["99,91%", "disponibilidade do Pix"], ["3 de 5", "marcos entregues"], ["88%", "P1 resolvidos no SLA"]
    ];
    tiles.forEach(function (t, i) { const x = (i % 4) * 550, yy = y + Math.floor(i / 4) * 170; k.Sh(x, yy, 520, 150, "rect", t[0] + "\n" + t[1], i < 8 ? "#0E1A33" : "#16264A", "#ffffff"); k.out[k.out.length - 1].fs = 26; });
    y += 3 * 170 + 70;
    k.F(0, y, 2200, 300, "Velocidade por sprint (story points entregues × comprometidos)", BG.white);
    st.perSprint.forEach(function (v, i) { k.SL(20 + i * 166, y + 60, 156, 210, "Sprint " + (i + 1) + "\n\nEntregue: " + v + "\nComprometido: " + st.committed[i] + (v < st.committed[i] ? "\n↪ sobra para a seguinte" : ""), v < st.committed[i] ? BG.yellow : BG.green, 15); });
    y += 370;
    const CAP = [
      ["Marina Souza", T.marina.title, "10", "80%", 8, 8, "✅ 100%"],
      ["Bruno Teixeira", T.bruno.title, "10", "80%", 8, 8, "✅ 100%"],
      ["Camila Rocha", T.camila.title, "6 (férias de 07 a 10/12)", "80%", 5, 5, "✅ 100%"],
      ["Patrícia Nunes", T.patricia.title, "10", "80%", 8, 8, "✅ 100%"],
      ["Lucas Ferreira", T.lucas.title, "10", "40% (plantão)", 4, 3, "🟢 75% – folga para o plantão"],
      ["Diego Martins", T.diego.title, "10", "—", "—", "—", "Testa todas as histórias da sprint"],
      ["Rafael Lima", T.sm.title, "10", "—", "—", "—", "Facilita e remove impedimentos"]
    ];
    const capTot = CAP.reduce(function (t, c) { return t + (typeof c[4] === "number" ? c[4] : 0); }, 0);
    k.F(0, y, 1400, 140 + CAP.length * 70, "Capacidade da Sprint 14 por pessoa (10 dias úteis)", BG.teal);
    k.SL(20, y + 50, 1360, 56, "Pessoa  ·  Papel  ·  Dias disponíveis  ·  Foco  ·  Capacidade (SP)  ·  Alocado (SP)  ·  Situação", "#0E1A33", 16);
    k.out[k.out.length - 1].tcolor = "#ffffff";
    CAP.forEach(function (c, i) { k.SL(20, y + 116 + i * 66, 1360, 58, c[0] + "  ·  " + c[1] + "  ·  " + c[2] + "  ·  " + c[3] + "  ·  " + c[4] + "  ·  " + c[5] + "  ·  " + c[6], "#ffffff", 16); });
    k.F(1430, y, 770, 140 + CAP.length * 70, "Avaliação e decisão", BG.yellow);
    k.SL(1450, y + 50, 730, 120 + CAP.length * 70 - 70, "Capacidade da equipe: " + capTot + " SP\nComprometido na Sprint 14: " + st.s14 + " SP (" + nf(st.s14 / capTot * 100, 0) + "% da capacidade)\nMédia das últimas 6 sprints: " + nf(st.vel6, 1) + " SP\nMaior entrega: Sprint " + st.best.s + ", com " + st.best.v + " SP\n\nRisco: o compromisso está acima da média histórica e a carteira digital depende da bandeira do cartão.\n\nDecisão do planejamento: a conciliação com o ERP (8 SP) saiu da Sprint 14 e foi para a Sprint 15. O Lucas fica com folga para o plantão e o Scrum Master acompanha o impedimento diariamente.", "#ffffff", 17);
    return toData(k.out);
  }
  function boardServico(owner) {
    const k = kit(owner);
    let y = k.H(0, 0, 2000, "Do projeto ao serviço – passagem para operação", "Preparada na Sprint 12, com lançamento em 16/10/2026, hypercare de 6 semanas e entrada em serviço em 27/11/2026, seis meses após o início do projeto. A operação roda na central “VerdePay · Central de operações” (ITSM).") + 70;
    const a = k.Sh(0, y, 470, 110, "rect", "Projeto\n01/06 a 16/10/2026 · Sprints 1 a 10", BG.navy);
    const b = k.Sh(510, y, 470, 110, "rect", "Lançamento e hypercare\n16/10 a 27/11/2026 · time de produto no N3", BG.yellow);
    const c = k.Sh(1020, y, 470, 110, "rect", "Entrada em serviço · 27/11/2026\nA operação assume com SLAs e plantão", BG.green);
    const d = k.Sh(1530, y, 470, 110, "rect", "Serviço + evolução\nCentral de operações + Sprints 14 em diante", "#0E1A33", "#ffffff");
    k.A(a, b); k.A(b, c); k.A(c, d);
    y += 190;
    const W = 640, G = 40;
    [["1. Critérios de prontidão operacional", BG.green, "☑ Teste de carga: 5 mil Pix por minuto com p95 abaixo de 800 ms\n☑ Pentest do app e da API sem falha crítica aberta\n☑ Runbooks dos cenários críticos publicados\n☑ Plantão 24×7 definido (SRE e SOC)\n☑ Backup e restauração testados (RPO de 5 min e RTO de 1 h)\n☑ Aceite formal da operação e do PO"],
      ["2. Monitoramento e alertas", BG.blue, "• Painéis de latência, erros e saturação por serviço\n• SLOs: Pix 99,95% · login 99,9% · cobrança 99,9%\n• Alertas ligados ao orçamento de erro, direto para o plantão\n• SIEM e WAF monitorados pelo SOC\n• Incidente aberto automaticamente na central de operações"],
      ["3. Matriz de escalonamento", BG.yellow, "N1 – Central de atendimento: registra, classifica e resolve dúvidas (15 min)\nN2 – Sustentação de aplicação: app, Pix, cobrança e cartão\nN2 – Infraestrutura e Cloud (SRE): Kubernetes, bancos, filas e rede\nN3 – SOC / Cibersegurança: fraude, ataques e vulnerabilidades\nN3 – Time de produto: correções que exigem código\nP1: aciona o gerente de plantão e o PO em até 15 min"],
      ["4. SLAs por prioridade", BG.orange, "P1 Crítica: resposta em 15 min · solução em 4 h\nP2 Alta: resposta em 30 min · solução em 8 h\nP3 Média: resposta em 4 h · solução em 2 dias úteis\nP4 Baixa: resposta em 1 dia útil · solução em 5 dias úteis\nRevisão pós-incidente obrigatória para P1 e P2"],
      ["5. Runbooks e base de conhecimento", BG.teal, "• Latência alta no banco do Pix\n• Fila de Pix recebido com atraso\n• Certificado TLS perto do vencimento\n• Credential stuffing no login\n• Phishing com a marca VerdePay\n• Contestação de Pix (MED)"],
      ["6. Riscos e continuidade", BG.red, "• Falha do provedor de nuvem: segunda região ativa\n• Falha do parceiro de cartão: aviso no app e fila de reprocessamento\n• Vazamento de dados: plano LGPD, com comunicação à ANPD\n• Fraude em massa: bloqueio preventivo e regra emergencial"]
    ].forEach(function (b2, i) {
      const x = (i % 3) * (W + G), yy = y + Math.floor(i / 3) * 450;
      k.F(x, yy, W, 390, b2[0], b2[1]);
      k.SL(x + 20, yy + 50, W - 40, 320, b2[2], "#ffffff", 17);
    });
    y += 940;
    k.F(0, y, 2000, 230, "Como projeto e serviço continuam ligados", BG.navy);
    k.SL(20, y + 50, 1960, 160, "• O planejamento “VerdePay · App Conta PJ” está ligado à central em ⋯ → Configurações → Projetos + Serviço, e mostra a aba Serviço.\n• Incidentes que exigem código viram itens do planejamento (ex.: bug do extrato na Sprint 14).\n• Problemas geram soluções definitivas no backlog (ex.: réplica de leitura do banco do Pix na Sprint 15; MFA por aplicativo no backlog).\n• Mudanças de produção passam pelo comitê de mudanças (CAB) na central.", "#ffffff", 17);
    return toData(k.out);
  }
  // [id, title, builder, gallery kit used for the card preview]
  const BOARDS = [
    ["verdepay-0-roteiro", "0 · Roteiro da apresentação (checklist)", boardRoteiro, "betatest"],
    ["verdepay-1-concepcao", "1 · Concepção – visão e Lean Canvas", boardConcepcao, "leancanvas"],
    ["verdepay-2-persona", "2 · Mapa de persona", boardPersona, "empathy"],
    ["verdepay-3-backlog", "3 · Construção do backlog – story map", boardStoryMap, "storymap"],
    ["verdepay-4-retro", "4 · Retrospectivas e planos de ação", boardRetro, "retro"],
    ["verdepay-5-capacidade", "5 · Big numbers e capacidade da equipe", boardCapacidade, "piplanning"],
    ["verdepay-6-servico", "6 · Do projeto ao serviço", boardServico, "process"]
  ];

  /* ================= ITSM ================= */
  function buildCentre(owner, member, nowTs, refs) {
    const I = window.ITSM;
    const groups = { g1: { name: "Infraestrutura e Cloud (SRE)" }, g2: { name: "Sustentação de aplicação" }, g3: { name: "SOC – Cibersegurança" }, g4: { name: "Central de atendimento (N1)" } };
    const settings = {
      prefixes: { incident: "INC", request: "REQ", task: "TSK", problem: "PRB", change: "CHG", improvement: "IMP" },
      matrix: I.MATRIX, calendar: { mode: "24x7", days: [0, 1, 2, 3, 4, 5, 6], start: "00:00", end: "23:59", tz: -180 },
      autoCloseDays: 3, trend: { n: 3, days: 7 }, ai: true, emails: false, approvalRule: "all", groups: groups,
      boards: [{ id: "b1", kind: "incident", name: "Incidentes", lane: "group" }, { id: "b2", kind: "problem", name: "Problemas", lane: "" }, { id: "b3", kind: "change", name: "Mudanças", lane: "" }, { id: "b4", kind: "request", name: "Requisições", lane: "" }]
    };
    const SVC = [["App VerdePay (iOS, Android e web)", "Aplicativo do cliente.", "g2"], ["Pix: envio e recebimento", "Pagamentos instantâneos.", "g2"], ["Cobrança (boleto, Pix QR e link)", "Recebimentos dos clientes da VerdePay.", "g2"], ["Cartão de débito virtual", "Emissão, autorização e carteira digital.", "g2"], ["Plataforma em nuvem", "Kubernetes, bancos de dados, filas e rede.", "g1"], ["Identidade e acesso", "Login, biometria, MFA e sessões.", "g3"], ["Segurança e antifraude", "SOC, SIEM, WAF e regras antifraude.", "g3"]];
    const services = {}; SVC.forEach(function (s, i) { services["s" + (i + 1)] = { name: s[0], desc: s[1], group: s[2], status: "live", kind: "service" }; });
    const offerings = {
      o1: { service: "s1", name: "Relatar falha no app", kind: "incident", approval: false, desc: "", order: 1 },
      o2: { service: "s2", name: "Pix não creditado ou com atraso", kind: "incident", approval: false, desc: "", order: 2 },
      o3: { service: "s7", name: "Suspeita de fraude, golpe ou ataque", kind: "incident", approval: false, desc: "", order: 3 },
      o4: { service: "s5", name: "Acesso a logs ou ambientes", kind: "request", approval: true, desc: "", order: 4 },
      o5: { service: "s5", name: "Novo ambiente para parceiro", kind: "request", approval: true, desc: "", order: 5 }
    };
    // [kind, title, desc, impact, urgency, status, ageHours, service (1-based), assignee, planning link]
    const R = [
      ["incident", "[Infra] Latência alta no banco de dados do Pix", "O p95 do Pix subiu de 400 ms para 3,2 s às 9h de segunda-feira. Alerta automático do monitoramento. Mitigado com o aumento do pool de conexões; a causa raiz está no PRB-0001.", "high", "high", "resolved", 54, 5, "lucas"],
      ["incident", "[Infra] Nó do cluster Kubernetes indisponível em uma zona", "Um nó ficou indisponível e os pods foram remanejados automaticamente. Sem impacto para os clientes.", "medium", "medium", "closed", 190, 5, "lucas"],
      ["incident", "[Infra] Certificado TLS da API de cobrança vence em 5 dias", "Alerta preventivo do monitoramento. A renovação está na mudança CHG-0002.", "high", "medium", "doing", 5, 3, "lucas"],
      ["incident", "[Infra] Fila de Pix recebido com atraso de processamento", "Atraso médio de 40 s na notificação de Pix recebido. Consumidores escalados; em acompanhamento.", "high", "high", "doing", 3, 2, "lucas"],
      ["incident", "[App] Falha no login com biometria no iOS 18.2", "Clientes de iPhone não conseguem entrar com Face ID depois de atualizar o sistema. Contorno: entrar com a senha.", "medium", "high", "doing", 5, 6, "marina"],
      ["incident", "[App] Pix QR dinâmico não é gerado para alguns clientes", "Erro ao gerar o QR de cobranças com vencimento no fim de semana. Aguardando exemplos do cliente.", "medium", "medium", "waiting", 30, 3, "camila"],
      ["incident", "[App] Extrato não carrega em contas com muitos lançamentos", "Tempo esgotado em contas com mais de 5 mil lançamentos. A correção está no planejamento, na Sprint 14.", "medium", "medium", "doing", 20, 1, "bruno", "bugExtrato"],
      ["incident", "[App] Push de compra no cartão chega com atraso", "Notificações com até 10 minutos de atraso. Corrigido na Sprint 13.", "low", "medium", "resolved", 330, 4, "bruno"],
      ["incident", "[App] Erro intermitente ao gerar boletos em lote", "Lotes com mais de 200 boletos falhavam. Corrigido na Sprint 11, durante o hypercare.", "medium", "medium", "closed", 900, 3, "bruno"],
      ["incident", "[Cyber] Credential stuffing na API de login (12 mil tentativas)", "Pico de tentativas de login vindas de 300 IPs. O WAF bloqueou e nenhuma conta foi comprometida. Ver PRB-0003.", "high", "high", "resolved", 120, 6, "patricia"],
      ["incident", "[Cyber] Campanha de phishing usando a marca VerdePay", "SMS falsos pedem atualização de cadastro. Pedido de derrubada do domínio feito e alerta publicado no app.", "high", "high", "doing", 2, 7, "patricia"],
      ["incident", "[Cyber] Vulnerabilidade crítica em biblioteca de log do back-end", "Vulnerabilidade crítica (CVE) publicada hoje. Inventário concluído; a correção está na mudança CHG-0004.", "high", "high", "doing", 1.5, 7, "patricia"],
      ["incident", "[Cyber] Acesso administrativo fora do horário no console de nuvem", "Alerta do SIEM: login de administrador às 3h. Em verificação com o dono da conta.", "medium", "high", "new", 1, 7, ""],
      ["problem", "Picos de latência no banco do Pix às segundas, 9h", "Causa raiz: as consultas da conciliação concorrem com o Pix. Erro conhecido; a solução definitiva é a réplica de leitura (CHG-0001), planejada na Sprint 15.", "high", "medium", "known", 50, 5, "lucas", "replica"],
      ["problem", "Falhas recorrentes na biometria após atualizações do iOS", "Três incidentes em dois meses. Em análise com o fornecedor do SDK de biometria.", "medium", "medium", "analysis", 8, 6, "marina"],
      ["problem", "Tentativas recorrentes de credential stuffing", "Ataques semanais. Ações: limitação de taxa, MFA por aplicativo (no backlog do planejamento) e bloqueio por reputação de IP.", "high", "medium", "analysis", 110, 6, "patricia", "mfa"],
      ["change", "Réplica de leitura do banco do Pix e conciliação separada", "Mudança normal. Janela: sábado, das 2h às 4h. Plano de retorno: voltar a conciliação para o banco primário.", "high", "medium", "scheduled", 40, 5, "lucas", "replica"],
      ["change", "Renovação automática de certificados TLS", "Mudança padrão: renovação automática 30 dias antes do vencimento.", "medium", "medium", "approved", 18, 5, "lucas"],
      ["change", "WAF com limitação de taxa no login", "Mudança emergencial aplicada após o ataque de credential stuffing.", "high", "high", "implemented", 115, 6, "patricia"],
      ["change", "Atualizar a biblioteca de log vulnerável em todos os serviços", "Mudança emergencial em avaliação pelo comitê de mudanças (CAB): 14 serviços afetados.", "high", "high", "assess", 3, 7, "patricia"],
      ["request", "Acesso de leitura aos logs de produção para a equipe de cobrança", "Acesso temporário por 30 dias para investigar o incidente do Pix QR.", "low", "medium", "approval", 26, 5, ""],
      ["request", "Novo ambiente de homologação para o parceiro de cartão", "Ambiente isolado para os testes de tokenização da carteira digital.", "medium", "medium", "doing", 30, 5, "lucas"],
      ["improvement", "Resposta automática a incidentes de fraude (SOAR)", "Automatizar o bloqueio preventivo e a comunicação com o cliente nos alertas de fraude.", "medium", "low", "approved", 400, 7, "patricia"]
    ];
    const counters = { INC: 0, REQ: 0, TSK: 0, PRB: 0, CHG: 0, IMP: 0 }, records = {}, history = {}, mine = {}, links = {};
    const reqs = [{ k: key(owner), email: owner, name: "Carlos Alexandre" }, { k: key(member), email: member, name: "Digital Agile" }];
    R.forEach(function (r, i) {
      const pre = settings.prefixes[r[0]], t = nowTs - r[6] * 3600e3, svc = "s" + r[7];
      counters[pre]++;
      const o = { kind: r[0], title: r[1], desc: r[2], impact: r[3], urgency: r[4], status: r[5], created: t, updated: Math.min(nowTs, t + 2 * 3600e3), by: owner, key: pre + "-" + String(counters[pre]).padStart(4, "0"), service: svc, group: /^\[Infra\]/.test(r[1]) ? "g1" : /^\[Cyber\]/.test(r[1]) ? "g3" : services[svc].group };
      o.priority = I.priority(o.impact, o.urgency, settings.matrix);
      if (r[0] === "incident" || r[0] === "request") {
        const rq = reqs[i % 2]; o.requester = { k: rq.k, email: rq.email, name: rq.name, ws: WS };
        const tg = I.targets(o, { defaults: I.SLA_DEFAULT }); o.sla = { start: t, resp: tg.resp, res: tg.res };
        if (r[5] !== "new") o.sla.respAt = t + 600000;
        if (r[5] === "resolved" || r[5] === "closed") { o.sla.stopAt = t + 3 * 3600e3; o.resolvedAt = t + 3 * 3600e3; }
        mine[rq.k] = mine[rq.k] || {}; mine[rq.k]["r" + i] = true;
      }
      if (r[8]) o.assignee = T[r[8]].email;
      if (r[9] && refs[r[9]]) { o.planLinks = {}; o.planLinks[PID] = refs[r[9]]; links[r[9]] = links[r[9]] || "r" + i; }
      records["r" + i] = o;
      history["r" + i] = { h1: { by: owner, t: t, field: "created", to: o.status } };
    });
    const kb = {
      a1: { title: "Runbook: latência alta no banco do Pix", body: "1. Confirme o alerta no painel do Pix (p95 acima de 1 s).\n2. Verifique as conexões ativas e as consultas lentas no banco.\n3. Se a conciliação estiver rodando, pause o job.\n4. Escale para o SRE de plantão se não normalizar em 15 minutos (P1).\n5. Registre a linha do tempo no incidente.", service: "s5", status: "published", created: nowTs - 40 * DAY, by: owner },
      a2: { title: "Runbook: credential stuffing no login", body: "1. Confirme o pico no SIEM (tentativas por IP e por conta).\n2. Ative a regra de limitação de taxa no WAF.\n3. Bloqueie as faixas de IP com má reputação.\n4. Force a troca de senha das contas com login suspeito bem-sucedido.\n5. Acione o SOC e abra um problema se o ataque se repetir.", service: "s6", status: "published", created: nowTs - 30 * DAY, by: owner },
      a3: { title: "Como o cliente contesta um Pix (MED)", body: "1. No app: Extrato → Pix → Contestar.\n2. O pedido é enviado ao banco recebedor em até 24 horas.\n3. O prazo de análise é de até 7 dias.\n4. O cliente acompanha em “Meus chamados”.", service: "s2", status: "published", created: nowTs - 45 * DAY, by: owner },
      a4: { title: "Phishing com a marca VerdePay: o que fazer", body: "1. Registre o incidente com as imagens e os links recebidos.\n2. O SOC pede a derrubada do domínio.\n3. Publique o alerta no app e nas redes sociais.\n4. Lembre aos clientes: a VerdePay nunca pede senha nem código por SMS ou e-mail.", service: "s7", status: "published", created: nowTs - 5 * DAY, by: owner }
    };
    const cmdb = { cis: {
      ci1: { name: "App VerdePay (iOS e Android)", type: "application", status: "live", service: "s1" },
      ci2: { name: "API Gateway", type: "application", status: "live", service: "s1" },
      ci3: { name: "Serviço de Pix", type: "application", status: "live", service: "s2" },
      ci4: { name: "Serviço de cobrança", type: "application", status: "live", service: "s3" },
      ci5: { name: "Banco de dados do Pix (PostgreSQL)", type: "database", status: "live", service: "s5" },
      ci6: { name: "Fila de mensagens (Kafka)", type: "server", status: "live", service: "s5" },
      ci7: { name: "Cluster Kubernetes de produção", type: "cloud", status: "live", service: "s5" },
      ci8: { name: "WAF e CDN", type: "network", status: "live", service: "s7" },
      ci9: { name: "SIEM do SOC", type: "application", status: "live", service: "s7" },
      ci10: { name: "Provedor de identidade (login e biometria)", type: "application", status: "live", service: "s6" }
    }, rels: {
      r1: { from: "ci1", type: "depends", to: "ci2" }, r2: { from: "ci2", type: "depends", to: "ci3" }, r3: { from: "ci2", type: "depends", to: "ci4" }, r4: { from: "ci3", type: "depends", to: "ci5" }, r5: { from: "ci3", type: "depends", to: "ci6" },
      r6: { from: "ci3", type: "depends", to: "ci7" }, r7: { from: "ci4", type: "depends", to: "ci7" }, r8: { from: "ci8", type: "connects", to: "ci2" }, r9: { from: "ci1", type: "depends", to: "ci10" }, r10: { from: "ci9", type: "connects", to: "ci8" }
    } };
    const members = {};
    members[key(member)] = { email: member, name: "Digital Agile", role: "agent" };
    ["lucas", "patricia", "marina", "bruno", "camila"].forEach(function (p) { members[key(T[p].email)] = { email: T[p].email, name: T[p].name, role: "agent" }; });
    return {
      centre: {
        info: { title: "VerdePay · Central de operações (infraestrutura, aplicação e cibersegurança)", ws: WS, area: "service", owner: key(owner), created: ts("2026-10-09", 10), createdBy: owner, framework: "both", members: members },
        data: { settings: settings, counters: counters, records: records, history: history, catalog: { categories: { c1: { name: "Operação do produto" } }, services: services, offerings: offerings }, kb: kb, cmdb: cmdb, sla: { defaults: I.SLA_DEFAULT } },
        mine: mine
      },
      links: links
    };
  }

  /* ================= run ================= */
  window.CMDemoFintech = function (opt) {
    opt = opt || {};
    const db = window.firebase.database(), me = window.firebase.auth().currentUser, owner = me.email.toLowerCase(), member = String(opt.member || "").toLowerCase(), nowTs = Date.now();
    if (!member) return Promise.reject(new Error("member e-mail required"));
    team(owner, member);
    const u = {};
    // the ITSM rules only let counters grow, so a re-run removes the demo centre first
    return load("../assets/js/itsm-core.js").then(function () { return db.ref("itsm/" + IID).remove().catch(function () { /* first run */ }); }).then(function () {
      const P = buildPlanning(owner, member, nowTs), cen = buildCentre(owner, member, nowTs, P.refs);
      // planning items that came from the ITSM centre
      Object.keys(cen.links).forEach(function (r) { const it = P.data.items[P.refs[r]]; if (it) it.src = { itsm: IID, rec: cen.links[r] }; });
      const wsMembers = {};
      Object.keys(T).forEach(function (r) { if (T[r].email !== owner) wsMembers[key(T[r].email)] = { email: T[r].email, name: T[r].name, role: "editor", added: nowTs, demo: r !== "po" || null }; });
      Object.keys(wsMembers).forEach(function (m) { if (!wsMembers[m].demo) delete wsMembers[m].demo; });
      u["workspaces/" + WS] = {
        info: { name: WSNAME, owner: key(owner), ownerEmail: owner, created: ts("2026-05-04", 10), createdBy: owner, area: "general", demo: true, modules: ["collab", "planning", "itsm"], org: ORG },
        members: wsMembers, boards: {}, plannings: {}, itsm: {}
      };
      u["userWorkspaces/" + key(owner) + "/" + WS] = { name: WSNAME, owner: true };
      u["userWorkspaces/" + key(member) + "/" + WS] = { name: WSNAME, expires: null };
      u["entitlements/ws/" + WS + "/itsm"] = { on: true, until: null, plan: "paid", pkg: "empresarial", by: owner, at: nowTs };
      u["orgs/" + ORG + "/info"] = { name: "VerdePay (empresa modelo · fictícia)", plan: "team", seats: 25, domain: null, adminWs: WS, created: nowTs, by: owner };
      u["orgs/" + ORG + "/admins/" + key(owner)] = "owner";
      u["orgs/" + ORG + "/workspaces/" + WS] = { name: WSNAME };
      u["userOrgs/" + key(owner) + "/" + ORG] = "owner";
      BOARDS.forEach(function (b, i) {
        const tpl = window.MB_KITS && window.MB_KITS[b[3]] ? b[3] : "blank", bd = b[2](owner, P.stats);
        bd.meta.template = tpl === "blank" ? "blank-v1" : tpl + "-v1";
        u["boards/" + b[0]] = { info: { title: b[1], ws: WS, template: tpl, created: nowTs - i * 1000, createdBy: owner }, data: bd };
        u["workspaces/" + WS].boards[b[0]] = { title: b[1], template: tpl, created: nowTs - i * 1000 };
      });
      u["planning/" + PID] = { info: { title: "VerdePay · App Conta PJ", ws: WS, method: "scrum", created: ts("2026-05-25", 9), createdBy: owner, area: "general", demo: true }, data: P.data };
      u["workspaces/" + WS].plannings[PID] = { title: "VerdePay · App Conta PJ", method: "scrum", created: nowTs };
      u["itsm/" + IID] = cen.centre;
      u["workspaces/" + WS].itsm[IID] = { title: cen.centre.info.title, created: nowTs, home: true };
      u["userItsm/" + key(member) + "/" + IID] = { title: cen.centre.info.title, role: "agent" };
      u["userItsm/" + key(owner) + "/" + IID] = { title: cen.centre.info.title, role: "manager" };
      return db.ref().update(u).then(function () {
        return { boards: BOARDS.length, items: Object.keys(P.data.items).length, sprints: Object.keys(P.data.sprints).length, okrs: Object.keys(P.data.okrs).length, itsmRecords: Object.keys(cen.centre.data.records).length, links: cen.links, stats: P.stats };
      });
    });
  };
})();
