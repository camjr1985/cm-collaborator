/* CM Collaborator – ITSM core (pure functions, no DOM, no Firebase). ITIL 4 and ITIL (Version 5).
 * Loaded by itsm/index.html before itsm.js; also runs in Node for unit tests (module.exports).
 * Workflows per practice, priority matrix (impact × urgency), SLA clock with business hours and pause,
 * value-chain activity (ITIL 4) and product & service lifecycle activity (ITIL 5) per record. */
(function (root) {
  "use strict";
  const UI = function (s) { return typeof window !== "undefined" && window.CMUI ? window.CMUI.literal(s) : s; };
  const MIN = 60000;

  /* ---------- record kinds (ITIL practices) ---------- */
  const KINDS = {
    incident: { prefix: "INC", name: UI("Incidente"), plural: UI("Incidentes"), icon: "incident", color: "#e5484d", practice: UI("Gerenciamento de incidente") },
    request: { prefix: "REQ", name: UI("Requisição"), plural: UI("Requisições"), icon: "request", color: "#2f80ed", practice: UI("Gerenciamento de requisição de serviço") },
    task: { prefix: "TSK", name: UI("Tarefa"), plural: UI("Tarefas"), icon: "task", color: "#626a80", practice: UI("Cumprimento de requisição") },
    problem: { prefix: "PRB", name: UI("Problema"), plural: UI("Problemas"), icon: "problem", color: "#c2410c", practice: UI("Gerenciamento de problema") },
    change: { prefix: "CHG", name: UI("Mudança"), plural: UI("Mudanças"), icon: "change", color: "#7c5cff", practice: UI("Habilitação de mudança") },
    improvement: { prefix: "IMP", name: UI("Melhoria"), plural: UI("Melhorias"), icon: "improvement", color: "#1f9d8f", practice: UI("Melhoria contínua") },
    security: { prefix: "SEC", name: UI("Incidente de segurança"), plural: UI("Incidentes de segurança (SOC)"), icon: "shield", color: "#b42318", practice: UI("Gerenciamento de segurança da informação") }
  };

  /* ---------- workflows: cat = todo | doing | wait | done ; vc4 = ITIL 4 value chain ; vc5 = ITIL 5 lifecycle ; next = allowed moves ---------- */
  function st(id, name, cat, vc4, vc5, next) { return { id: id, name: name, cat: cat, vc4: vc4, vc5: vc5, next: next }; }
  const FLOWS = {
    incident: [
      st("new", UI("Novo"), "todo", "engage", "support", ["doing", "waiting", "resolved", "cancelled"]),
      st("doing", UI("Em atendimento"), "doing", "deliver", "support", ["waiting", "resolved", "cancelled"]),
      st("waiting", UI("Aguardando cliente"), "wait", "engage", "support", ["doing", "resolved", "cancelled"]),
      st("resolved", UI("Resolvido"), "done", "deliver", "support", ["closed", "doing"]),
      st("closed", UI("Fechado"), "done", "deliver", "support", []),
      st("cancelled", UI("Cancelado"), "done", "engage", "support", [])
    ],
    request: [
      st("new", UI("Nova"), "todo", "engage", "deliver", ["approval", "doing", "rejected", "cancelled"]),
      st("approval", UI("Aguardando aprovação"), "wait", "engage", "deliver", ["doing", "rejected", "cancelled"]),
      st("doing", UI("Em cumprimento"), "doing", "deliver", "deliver", ["waiting", "resolved", "cancelled"]),
      st("waiting", UI("Aguardando cliente"), "wait", "engage", "deliver", ["doing", "resolved", "cancelled"]),
      st("resolved", UI("Concluída"), "done", "deliver", "deliver", ["closed", "doing"]),
      st("closed", UI("Fechada"), "done", "deliver", "deliver", []),
      st("rejected", UI("Rejeitada"), "done", "engage", "deliver", []),
      st("cancelled", UI("Cancelada"), "done", "engage", "deliver", [])
    ],
    task: [
      st("todo", UI("A fazer"), "todo", "deliver", "deliver", ["doing", "done"]),
      st("doing", UI("Em andamento"), "doing", "deliver", "deliver", ["todo", "done"]),
      st("done", UI("Concluída"), "done", "deliver", "deliver", ["doing"])
    ],
    problem: [
      st("new", UI("Novo"), "todo", "deliver", "operate", ["analysis", "cancelled"]),
      st("analysis", UI("Em análise"), "doing", "deliver", "operate", ["known", "resolved", "cancelled"]),
      st("known", UI("Erro conhecido"), "doing", "improve", "operate", ["analysis", "resolved"]),
      st("resolved", UI("Resolvido"), "done", "improve", "operate", ["closed", "analysis"]),
      st("closed", UI("Fechado"), "done", "improve", "operate", []),
      st("cancelled", UI("Cancelado"), "done", "deliver", "operate", [])
    ],
    change: [
      st("draft", UI("Rascunho"), "todo", "plan", "design", ["assess", "scheduled", "cancelled"]),
      st("assess", UI("Em avaliação"), "doing", "plan", "design", ["approved", "rejected", "draft", "cancelled"]),
      st("approved", UI("Aprovada"), "doing", "plan", "design", ["scheduled", "cancelled"]),
      st("scheduled", UI("Agendada"), "doing", "transition", "transition", ["implemented", "failed", "cancelled"]),
      st("implemented", UI("Implementada"), "doing", "transition", "transition", ["reviewed", "failed"]),
      st("failed", UI("Falhou / retornada"), "doing", "transition", "transition", ["reviewed", "scheduled"]),
      st("reviewed", UI("Revisada"), "done", "improve", "operate", ["closed"]),
      st("closed", UI("Fechada"), "done", "improve", "operate", []),
      st("rejected", UI("Rejeitada"), "done", "plan", "design", []),
      st("cancelled", UI("Cancelada"), "done", "plan", "design", [])
    ],
    /* SOC – incident response lifecycle (NIST SP 800-61 / ISO 27035): triage, containment, eradication, recovery, lessons learned */
    security: [
      st("new", UI("Novo"), "todo", "engage", "support", ["triage", "false"]),
      st("triage", UI("Triagem"), "doing", "deliver", "support", ["contain", "false", "eradicate"]),
      st("contain", UI("Contenção"), "doing", "deliver", "support", ["eradicate"]),
      st("eradicate", UI("Erradicação"), "doing", "deliver", "operate", ["recover", "contain"]),
      st("recover", UI("Recuperação"), "doing", "deliver", "operate", ["lessons", "contain"]),
      st("lessons", UI("Lições aprendidas"), "done", "improve", "operate", ["closed"]),
      st("closed", UI("Fechado"), "done", "improve", "operate", []),
      st("false", UI("Falso positivo"), "done", "engage", "support", ["triage"])
    ],
    improvement: [
      st("identified", UI("Identificada"), "todo", "improve", "discover", ["assessed", "discarded"]),
      st("assessed", UI("Avaliada"), "doing", "improve", "discover", ["approved", "discarded"]),
      st("approved", UI("Aprovada"), "doing", "plan", "design", ["doing", "discarded"]),
      st("doing", UI("Em execução"), "doing", "obtain", "build", ["done", "approved"]),
      st("done", UI("Concluída"), "done", "improve", "operate", []),
      st("discarded", UI("Descartada"), "done", "improve", "discover", [])
    ]
  };
  /* ITIL 4 service value chain (6) and ITIL (Version 5) product & service lifecycle (8) – PT-BR */
  const VC4 = { plan: UI("Planejar"), improve: UI("Melhorar"), engage: UI("Engajar"), transition: UI("Desenho e transição"), obtain: UI("Obter/construir"), deliver: UI("Entregar e suportar") };
  const VC5 = { discover: UI("Descobrir"), design: UI("Desenhar"), acquire: UI("Adquirir"), build: UI("Construir"), transition: UI("Transicionar"), operate: UI("Operar"), deliver: UI("Entregar"), support: UI("Suportar") };
  const PRINCIPLES = [
    [UI("Foco no valor"), UI("Tudo o que a central faz deve gerar valor para quem usa o serviço.")],
    [UI("Comece de onde está"), UI("Aproveite o que já funciona antes de criar do zero.")],
    [UI("Progrida iterativamente com feedback"), UI("Entregue em pequenos passos e ajuste com o retorno de quem usa.")],
    [UI("Colabore e promova visibilidade"), UI("Trabalho visível, decisões compartilhadas.")],
    [UI("Pense e trabalhe de forma holística"), UI("Serviço, pessoas, processos e tecnologia juntos.")],
    [UI("Mantenha simples e prático"), UI("Elimine etapas que não geram valor.")],
    [UI("Otimize e automatize"), UI("Primeiro otimize, depois automatize o que se repete.")]
  ];

  function flow(kind) { return FLOWS[kind] || FLOWS.incident; }
  function status(kind, id) { const f = flow(kind); return f.find(function (s) { return s.id === id; }) || f[0]; }
  function canMove(kind, from, to) { if (from === to) return true; return status(kind, from).next.indexOf(to) >= 0; }
  function isDone(rec) { return status(rec.kind, rec.status).cat === "done"; }
  function valueChain(rec) {
    const s = status(rec.kind, rec.status);
    let v4 = s.vc4, v5 = s.vc5;
    if (rec.kind === "change" && rec.devLinked && (s.id === "approved" || s.id === "scheduled")) { v4 = "obtain"; v5 = rec.acquire ? "acquire" : "build"; }
    return { v4: v4, v5: v5, n4: VC4[v4], n5: VC5[v5] };
  }

  /* ---------- priority: impact × urgency → P1..P4 (configurable) ---------- */
  const LEVELS = ["high", "medium", "low"];
  const LEVELN = { high: UI("Alto"), medium: UI("Médio"), low: UI("Baixo") };
  const URGN = { high: UI("Alta"), medium: UI("Média"), low: UI("Baixa") };
  const MATRIX = { "high|high": "P1", "high|medium": "P2", "high|low": "P3", "medium|high": "P2", "medium|medium": "P3", "medium|low": "P4", "low|high": "P3", "low|medium": "P4", "low|low": "P4" };
  const PRIO = { P1: { name: UI("P1 · Crítica"), color: "#e5484d" }, P2: { name: UI("P2 · Alta"), color: "#e8a400" }, P3: { name: UI("P3 · Média"), color: "#2f80ed" }, P4: { name: UI("P4 · Baixa"), color: "#8a94a6" } };
  function priority(impact, urgency, matrix) { return ((matrix || MATRIX)[(impact || "medium") + "|" + (urgency || "medium")]) || "P3"; }

  /* ---------- SLA: minutes per priority (first response / resolution) ---------- */
  /* SOC: severity names and default SLA (24x7): triage (1st response), containment, resolution – minutes */
  const SEV = { P1: UI("Crítica"), P2: UI("Alta"), P3: UI("Média"), P4: UI("Baixa") };
  const SOC_SLA_DEFAULT = { P1: { resp: 15, contain: 60, res: 1440 }, P2: { resp: 30, contain: 240, res: 4320 }, P3: { resp: 120, contain: 1440, res: 7200 }, P4: { resp: 480, contain: 4320, res: 21600 } };
  const SOC_CATS = { phishing: "Phishing", malware: "Malware", ransomware: "Ransomware", access: UI("Acesso indevido"), leak: UI("Vazamento de dados"), ddos: UI("Negação de serviço (DDoS)"), vuln: UI("Vulnerabilidade explorada"), insider: UI("Ameaça interna"), other: UI("Outro") };
  const MITRE = [UI("Reconhecimento"), UI("Desenvolvimento de recursos"), UI("Acesso inicial"), UI("Execução"), UI("Persistência"), UI("Escalonamento de privilégios"), UI("Evasão de defesa"), UI("Acesso a credenciais"), UI("Descoberta"), UI("Movimentação lateral"), UI("Coleta"), UI("Comando e controle"), UI("Exfiltração"), UI("Impacto")];
  const SLA_DEFAULT = { P1: { resp: 15, res: 240 }, P2: { resp: 30, res: 480 }, P3: { resp: 240, res: 1440 }, P4: { resp: 480, res: 4320 } };
  /* calendar: { mode: "24x7" | "business", days: [1..5] (0 = Sunday), start: "08:00", end: "18:00", tz: -180 (minutes from UTC; Brasília) } */
  const CAL_DEFAULT = { mode: "24x7", days: [1, 2, 3, 4, 5], start: "08:00", end: "18:00", tz: -180 };
  function hm(s) { const p = String(s || "0:0").split(":"); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); }
  function cal(c) { return Object.assign({}, CAL_DEFAULT, c || {}); }
  /* business minutes between two instants */
  function bizBetween(a, b, c) {
    c = cal(c); if (!(b > a)) return 0;
    if (c.mode !== "business") return (b - a) / MIN;
    const off = c.tz * MIN, s = hm(c.start), e = hm(c.end);
    let total = 0;
    let day = Math.floor((a + off) / 86400000) * 86400000; // local midnight (as UTC ms shifted)
    const endL = b + off, startL = a + off;
    for (let guard = 0; day < endL && guard < 4000; day += 86400000, guard++) {
      const dow = new Date(day).getUTCDay();
      if (c.days.indexOf(dow) < 0) continue;
      const w0 = day + s * MIN, w1 = day + e * MIN;
      const x0 = Math.max(w0, startL), x1 = Math.min(w1, endL);
      if (x1 > x0) total += (x1 - x0) / MIN;
    }
    return total;
  }
  /* instant when `mins` business minutes have passed since `a` */
  function bizAdd(a, mins, c) {
    c = cal(c); if (c.mode !== "business") return a + mins * MIN;
    const off = c.tz * MIN, s = hm(c.start), e = hm(c.end);
    let left = mins, t = a + off;
    for (let guard = 0; guard < 4000; guard++) {
      const day = Math.floor(t / 86400000) * 86400000, dow = new Date(day).getUTCDay();
      const w0 = day + s * MIN, w1 = day + e * MIN;
      if (c.days.indexOf(dow) >= 0 && t < w1) {
        const from = Math.max(t, w0), avail = (w1 - from) / MIN;
        if (avail >= left) return from + left * MIN - off;
        left -= avail;
      }
      t = day + 86400000;
    }
    return t - off;
  }
  /* SLA targets for a record: policy for service+priority, else per priority, else default */
  /* policy precedence: service > area > general; the record kind decides the table (incidents/requests or SOC) */
  function targets(rec, sla) {
    const soc = rec.kind === "security", pol = (sla && sla.policies) || {}, p = rec.priority || "P3";
    let best = null, rank = 0;
    Object.keys(pol).forEach(function (k) {
      const x = pol[k]; if (!x || x.priority !== p || (!!x.soc) !== soc) return;
      if (x.area && x.area !== rec.area) return;
      if (x.service && x.service !== rec.service) return;
      const r = x.service ? 3 : x.area ? 2 : 1;
      if (r > rank) { best = x; rank = r; }
    });
    const tbl = soc ? (sla && sla.soc) || SOC_SLA_DEFAULT : (sla && sla.defaults) || SLA_DEFAULT;
    const d = tbl[p] || (soc ? SOC_SLA_DEFAULT : SLA_DEFAULT)[p] || SLA_DEFAULT.P3;
    const o = { resp: Number(best ? best.resp : d.resp) || 0, res: Number(best ? best.res : d.res) || 0, policy: best ? best.name || "" : "" };
    if (soc) o.contain = Number(best && best.contain ? best.contain : d.contain) || 0;
    return o;
  }
  /* state of the clocks at `now`. rec.sla = { start, resp, res, pausedMs (business minutes), pausedAt, respAt, stopAt } */
  function clock(rec, now, c) {
    const s = rec.sla || {}; if (!s.start) return null;
    const end = s.stopAt || now;
    const paused = (Number(s.pausedMs) || 0) + (s.pausedAt && !s.stopAt ? bizBetween(s.pausedAt, end, c) : 0);
    const used = Math.max(0, bizBetween(s.start, end, c) - paused);
    const respUsed = s.respAt ? Math.max(0, bizBetween(s.start, s.respAt, c)) : used;
    function st(usedM, target, finished) {
      if (!target) return null;
      const pct = usedM / target, color = pct >= 1 ? "red" : pct >= 0.75 ? "amber" : "green";
      return { pct: pct, color: color, left: target - usedM, breached: pct >= 1, finished: !!finished };
    }
    const contUsed = s.containAt ? Math.max(0, bizBetween(s.start, s.containAt, c)) : used;
    return {
      paused: !!(s.pausedAt && !s.stopAt),
      contain: st(contUsed, s.contain, !!s.containAt),
      resp: st(respUsed, s.resp, !!s.respAt),
      res: st(used, s.res, !!s.stopAt),
      respDue: s.resp ? bizAdd(s.start, s.resp, c) : null,
      resDue: s.res ? bizAdd(s.start, s.res + paused, c) : null
    };
  }
  /* patch to apply to rec.sla when the status changes (pause on "wait", stop on "done", restart on reopen) */
  function slaOnStatus(rec, to, now, c) {
    const s = rec.sla || {}; if (!s.start) return null;
    const cat = status(rec.kind, to).cat, p = {};
    if (s.pausedAt && cat !== "wait") { p.pausedMs = (Number(s.pausedMs) || 0) + bizBetween(s.pausedAt, now, c); p.pausedAt = null; }
    if (cat === "wait" && !s.pausedAt) p.pausedAt = now;
    if (cat === "done" && !s.stopAt) { p.stopAt = now; if (s.pausedAt) { p.pausedMs = (Number(s.pausedMs) || 0) + bizBetween(s.pausedAt, now, c); p.pausedAt = null; } }
    if (cat !== "done" && s.stopAt) p.stopAt = null;
    if (!s.respAt && (cat === "doing" || cat === "done")) p.respAt = now;
    /* SOC: containment is achieved when the incident moves past "Contenção" */
    if (rec.kind === "security" && s.contain && !s.containAt && ["eradicate", "recover", "lessons", "closed", "false"].indexOf(to) >= 0) p.containAt = now;
    return p;
  }
  function fmtLeft(mins) {
    const neg = mins < 0, m = Math.abs(Math.round(mins));
    const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    const s = d ? d + UI("d ") + h + "h" : h ? h + "h " + String(mm).padStart(2, "0") + "min" : mm + "min";
    if (!neg) return s;
    const lg = typeof window !== "undefined" ? (window.MB_LANG || "pt") : "pt";
    return lg === "en" ? s + " overdue" : lg === "es" ? "vencido hace " + s : "há " + s;
  }

  /* ---------- change risk (questionnaire → score → level) ---------- */
  const RISK_Q = [
    { id: "users", q: UI("Quantos usuários podem ser afetados?"), opts: [[UI("Poucos (equipe)"), 1], [UI("Uma área"), 2], [UI("Toda a empresa ou clientes"), 3]] },
    { id: "crit", q: UI("Qual a criticidade do serviço afetado?"), opts: [[UI("Baixa"), 1], [UI("Média"), 2], [UI("Alta (serviço essencial)"), 3]] },
    { id: "done", q: UI("Já foi feita antes com sucesso?"), opts: [[UI("Sim, várias vezes"), 1], [UI("Uma vez ou parecida"), 2], [UI("Nunca"), 3]] },
    { id: "back", q: UI("Existe plano de retorno (backout) testado?"), opts: [[UI("Sim, testado"), 1], [UI("Sim, não testado"), 2], [UI("Não"), 3]] },
    { id: "down", q: UI("Exige indisponibilidade?"), opts: [[UI("Não"), 1], [UI("Sim, curta e fora do horário"), 2], [UI("Sim, no horário de uso"), 3]] }
  ];
  function risk(answers) {
    const a = answers || {}; let sc = 0, n = 0;
    RISK_Q.forEach(function (q) { const v = Number(a[q.id]); if (v) { sc += v; n++; } });
    if (!n) return { score: 0, level: "" };
    const avg = sc / n;
    return { score: sc, level: avg >= 2.4 ? "high" : avg >= 1.7 ? "medium" : "low" };
  }
  const RISKN = { low: UI("Baixo"), medium: UI("Médio"), high: UI("Alto") };
  const CHANGE_TYPES = { standard: UI("Padrão (pré-aprovada)"), normal: UI("Normal"), emergency: UI("Emergencial") };

  /* ---------- problem identification by trend: ≥ n incidents with the same service/category/CI in `days` days, no problem linked ---------- */
  function trends(records, opt, now) {
    opt = Object.assign({ n: 3, days: 7 }, opt || {});
    const since = now - opt.days * 86400000, groups = {};
    Object.keys(records || {}).forEach(function (id) {
      const r = records[id]; if (!r || r.kind !== "incident" || r.problem || !(r.created >= since)) return;
      const keys = [];
      if (r.service) keys.push("service|" + r.service);
      if (r.category) keys.push("category|" + r.category);
      Object.keys(r.cis || {}).forEach(function (c) { keys.push("ci|" + c); });
      keys.forEach(function (k) { (groups[k] = groups[k] || []).push(id); });
    });
    return Object.keys(groups).filter(function (k) { return groups[k].length >= opt.n; }).map(function (k) {
      const p = k.split("|"); return { by: p[0], value: p.slice(1).join("|"), ids: groups[k] };
    }).sort(function (a, b) { return b.ids.length - a.ids.length; });
  }

  /* ---------- dashboard metrics ---------- */
  function metrics(records, now, c) {
    const all = Object.keys(records || {}).map(function (id) { return Object.assign({ id: id }, records[id]); }).filter(function (r) { return r.kind === "incident" || r.kind === "request" || r.kind === "security"; });
    const open = all.filter(function (r) { return !isDone(r); });
    const resolved = all.filter(function (r) { return r.resolvedAt && r.created; });
    let slaN = 0, slaOk = 0, respN = 0, respOk = 0;
    all.forEach(function (r) {
      const k = clock(r, now, c); if (!k) return;
      if (k.res && (k.res.finished || k.res.breached)) { slaN++; if (!k.res.breached) slaOk++; }
      if (k.resp && (k.resp.finished || k.resp.breached)) { respN++; if (!k.resp.breached) respOk++; }
    });
    const mttr = resolved.length ? resolved.filter(function (r) { return r.kind === "incident"; }).reduce(function (a, r) { return a + (r.resolvedAt - r.created); }, 0) / Math.max(1, resolved.filter(function (r) { return r.kind === "incident"; }).length) : 0;
    const ages = { "0–2 dias": 0, "3–7 dias": 0, "8–30 dias": 0, "30+ dias": 0 };
    open.forEach(function (r) { const d = (now - (r.created || now)) / 86400000; ages[d <= 2 ? UI("0–2 dias") : d <= 7 ? UI("3–7 dias") : d <= 30 ? UI("8–30 dias") : UI("30+ dias")]++; });
    const csat = all.filter(function (r) { return r.csat && r.csat.score; });
    return {
      total: all.length, open: open.length,
      sla: slaN ? slaOk / slaN : null, resp: respN ? respOk / respN : null,
      mttrH: mttr / 3600000, ages: ages,
      csat: csat.length ? csat.reduce(function (a, r) { return a + Number(r.csat.score); }, 0) / csat.length : null, csatN: csat.length
    };
  }

  /* LGPD (Resolução CD/ANPD nº 15/2024): communicate ANPD and data subjects within 3 business days of knowledge (6 for small agents);
     complementary information within 20 business days of the first communication. Weekends skipped; holidays not considered (v1). */
  function addBizDays(t, n) {
    const d = new Date(t); let left = n;
    while (left > 0) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) left--; }
    return d.getTime();
  }
  function lgpdDue(knownAt, small) { if (!knownAt) return null; return { notify: addBizDays(knownAt, small ? 6 : 3), complement: addBizDays(knownAt, (small ? 6 : 3) + 20) }; }

  /* ---------- service areas as configurable templates ---------- */
  const AREA_TEMPLATES = {
    ti: { name: "TI", icon: "itsm", color: "#2f80ed", calendar: "business",
      groups: { sd: UI("Central de serviço (N1)"), n2: UI("Suporte técnico (N2)"), infra: UI("Infraestrutura") },
      categories: ["Hardware", "Software", UI("Rede e internet"), UI("Acesso e senha"), UI("E-mail")],
      services: [[UI("E-mail e colaboração"), UI("Correio, agenda e reuniões on-line."), "n2"], [UI("Acesso e identidade"), UI("Contas, senhas e permissões."), "sd"], [UI("Estações de trabalho"), UI("Notebooks, monitores e softwares."), "sd"]],
      offerings: [[UI("Relatar um problema de TI"), "incident", "", UI("Algo parou de funcionar ou está com erro."), false, "", ""], [UI("Redefinir senha"), "request", 1, UI("Nova senha para um sistema."), false, "", UI("sd: Redefinir a senha e avisar o solicitante")], [UI("Novo acesso a sistema"), "request", 1, UI("Permissão para usar um sistema."), true, "Sistema|text|1\nPerfil de acesso|text|1\nJustificativa|textarea|1", "sd: Validar o perfil\nn2: Conceder o acesso"], [UI("Novo equipamento"), "request", 2, UI("Notebook, monitor ou periférico."), true, "Equipamento|text|1\nMotivo|textarea|0", "infra: Separar o equipamento\nsd: Configurar e entregar"]] },
    soc: { name: UI("SOC – Cibersegurança"), icon: "shield", color: "#b42318", calendar: "24x7", soc: true,
      groups: { soc1: UI("SOC N1 – Monitoramento e triagem"), soc2: UI("SOC N2 – Resposta a incidentes"), csirt: "CSIRT / Forense" },
      categories: ["Phishing", "Malware", UI("Acesso indevido"), UI("Vazamento de dados"), UI("Vulnerabilidade")],
      services: [[UI("Monitoramento de segurança (SOC)"), UI("Detecção e resposta a incidentes 24×7."), "soc1"], [UI("Gestão de vulnerabilidades"), UI("Varreduras, correções e exceções."), "soc2"]],
      offerings: [[UI("Reportar e-mail suspeito (phishing)"), "security", 0, UI("Recebeu um e-mail estranho? Encaminhe para análise."), false, "Remetente do e-mail|text|1\nVocê clicou em algum link ou abriu anexo?|text|1", ""], [UI("Reportar incidente de segurança"), "security", 0, UI("Suspeita de vírus, invasão, vazamento ou acesso indevido."), false, "O que aconteceu?|textarea|1", ""], [UI("Solicitar exceção de segurança"), "request", 1, UI("Liberação de site, porta ou software bloqueado."), true, "O que precisa ser liberado|text|1\nJustificativa|textarea|1\nPrazo|date|0", "soc2: Avaliar o risco\nsoc2: Aplicar a exceção"]] },
    infra: { name: UI("Infraestrutura (NOC)"), icon: "cmdb", color: "#0b7285", calendar: "24x7",
      groups: { noc: UI("NOC – Monitoramento 24×7"), srv: UI("Servidores e nuvem"), rede: UI("Redes e telecom") },
      categories: [UI("Servidores"), UI("Rede"), "Datacenter", "Backup", UI("Nuvem"), UI("Banco de dados")],
      services: [[UI("Datacenter e servidores"), UI("Servidores físicos e virtuais, armazenamento."), "srv"], [UI("Rede e telecom"), UI("LAN, Wi-Fi, links, VPN e firewall."), "rede"], [UI("Backup e recuperação"), UI("Rotinas de backup e restauração."), "srv"], [UI("Nuvem"), UI("Contas, assinaturas e recursos em nuvem."), "srv"]],
      offerings: [[UI("Relatar indisponibilidade de sistema ou rede"), "incident", "", UI("Servidor, link, VPN ou sistema fora do ar."), false, "Sistema ou equipamento afetado|text|1", ""], [UI("Solicitar servidor ou máquina virtual"), "request", 0, UI("Novo servidor, VM ou ambiente."), true, "Finalidade|text|1\nCPU / memória / disco|text|1\nAmbiente (produção, homologação)|text|1", "srv: Provisionar a máquina\nnoc: Incluir no monitoramento"], [UI("Liberar regra de firewall"), "request", 1, UI("Abertura de porta ou acesso entre redes."), true, "Origem|text|1\nDestino e porta|text|1\nJustificativa|textarea|1", "rede: Analisar o risco\nrede: Aplicar a regra"], [UI("Restaurar arquivo ou sistema do backup"), "request", 2, UI("Recuperar dados de uma data anterior."), false, "O que restaurar|text|1\nData desejada|date|1", UI("srv: Restaurar e conferir")]] },
    rh: { name: "RH", icon: "people", color: "#7c5cff", calendar: "business",
      groups: { rh1: UI("Atendimento de RH"), dp: UI("Departamento pessoal") },
      categories: [UI("Folha e benefícios"), UI("Férias"), UI("Admissão e desligamento"), UI("Documentos")],
      services: [[UI("Folha e benefícios"), UI("Holerite, vale, plano de saúde."), "dp"], [UI("Admissão e desligamento"), UI("Entrada e saída de colaboradores."), "rh1"]],
      offerings: [[UI("Dúvida sobre folha ou benefícios"), "incident", 0, UI("Erro ou dúvida no holerite ou benefício."), false, "", ""], [UI("Solicitar férias"), "request", 0, UI("Agendamento de férias."), true, "Início|date|1\nDias|text|1", UI("dp: Registrar as férias")], [UI("Declaração ou documento"), "request", 0, UI("Declaração de vínculo, informe de rendimentos."), false, "Documento|text|1", UI("rh1: Emitir e enviar")], [UI("Admissão de colaborador"), "request", 1, UI("Preparar a entrada de uma pessoa."), true, "Nome|text|1\nCargo|text|1\nData de início|date|1", "rh1: Documentação\ndp: Cadastro na folha"]] },
    facilities: { name: "Facilities", icon: "portal", color: "#c27c00", calendar: "business",
      groups: { manut: UI("Manutenção predial"), serv: UI("Serviços gerais") },
      categories: [UI("Elétrica"), UI("Hidráulica"), UI("Ar-condicionado"), UI("Limpeza"), UI("Mobiliário")],
      services: [[UI("Manutenção predial"), UI("Elétrica, hidráulica e climatização."), "manut"], [UI("Serviços gerais"), UI("Limpeza, copa e mobiliário."), "serv"]],
      offerings: [[UI("Relatar problema no prédio"), "incident", 0, UI("Luz, vazamento, ar-condicionado."), false, "Local (andar/sala)|text|1", ""], [UI("Reservar sala ou espaço"), "request", 0, UI("Sala de reunião ou auditório."), false, "Espaço|text|1\nData|date|1", UI("serv: Confirmar a reserva")], [UI("Mudança de layout"), "request", 1, UI("Mover estações ou mobiliário."), true, "Local|text|1\nDescrição|textarea|1", "serv: Planejar\nmanut: Executar"]] },
    financeiro: { name: UI("Financeiro"), icon: "dashboard", color: "#1f9d8f", calendar: "business",
      groups: { cp: UI("Contas a pagar"), cr: UI("Contas a receber") },
      categories: [UI("Pagamentos"), UI("Reembolsos"), UI("Notas fiscais"), UI("Cadastro de fornecedor")],
      services: [[UI("Contas a pagar"), UI("Pagamentos e reembolsos."), "cp"], [UI("Contas a receber"), UI("Faturamento e cobrança."), "cr"]],
      offerings: [[UI("Solicitar reembolso"), "request", 0, UI("Despesas de viagem e outras."), true, "Valor|text|1\nCentro de custo|text|1", "cp: Conferir comprovantes\ncp: Programar pagamento"], [UI("Cadastrar fornecedor"), "request", 1, UI("Novo fornecedor para pagamento."), true, "Razão social|text|1\nCNPJ|text|1", UI("cp: Validar documentos")], [UI("Problema com pagamento"), "incident", 0, UI("Pagamento atrasado ou divergente."), false, "", ""]] },
    juridico: { name: UI("Jurídico"), icon: "kb", color: "#626a80", calendar: "business",
      groups: { jur: UI("Jurídico") },
      categories: [UI("Contratos"), UI("Consultas"), "LGPD"],
      services: [[UI("Contratos"), UI("Elaboração e revisão de contratos."), "jur"]],
      offerings: [[UI("Revisão de contrato"), "request", 0, UI("Contrato com cliente ou fornecedor."), false, "Contraparte|text|1\nPrazo|date|0", UI("jur: Revisar o contrato")], [UI("Consulta jurídica"), "request", 0, UI("Dúvida jurídica da área de negócio."), false, "", UI("jur: Responder a consulta")]] }
  };

  /* ready-made service centres: which area templates each one starts with ([] = from scratch) */
  const CENTRAL_TEMPLATES = {
    blank: { name: UI("Central do zero"), desc: UI("Sem áreas nem catálogo: você monta tudo na Administração ou pelo Excel/CSV."), icon: "plus", areas: [], seed: false },
    ti: { name: UI("Service desk de TI"), desc: UI("Portal, incidentes, requisições de acesso, senha e equipamentos."), icon: "itsm", areas: ["ti"], seed: true },
    infra: { name: UI("Infraestrutura (NOC)"), desc: UI("Servidores, redes, backup e nuvem, atendimento 24×7."), icon: "cmdb", areas: ["infra"], seed: true },
    soc: { name: UI("SOC – Cibersegurança"), desc: UI("Incidentes de segurança, contenção, MITRE ATT&CK e prazos LGPD."), icon: "shield", areas: ["soc"], seed: false },
    tisoc: { name: UI("TI, Infraestrutura e SOC"), desc: UI("Central completa de tecnologia com segurança integrada."), icon: "layers", areas: ["ti", "infra", "soc"], seed: true },
    csc: { name: UI("Serviços compartilhados"), desc: UI("RH, Facilities, Financeiro e Jurídico no mesmo portal."), icon: "people", areas: ["rh", "facilities", "financeiro", "juridico"], seed: false }
  };

  const API = { CENTRAL_TEMPLATES: CENTRAL_TEMPLATES, KINDS: KINDS, FLOWS: FLOWS, VC4: VC4, VC5: VC5, PRINCIPLES: PRINCIPLES, LEVELS: LEVELS, LEVELN: LEVELN, URGN: URGN, MATRIX: MATRIX, PRIO: PRIO, SLA_DEFAULT: SLA_DEFAULT, CAL_DEFAULT: CAL_DEFAULT,
    RISK_Q: RISK_Q, RISKN: RISKN, CHANGE_TYPES: CHANGE_TYPES, SEV: SEV, SOC_SLA_DEFAULT: SOC_SLA_DEFAULT, SOC_CATS: SOC_CATS, MITRE: MITRE, AREA_TEMPLATES: AREA_TEMPLATES, addBizDays: addBizDays, lgpdDue: lgpdDue,
    flow: flow, status: status, canMove: canMove, isDone: isDone, valueChain: valueChain, priority: priority,
    bizBetween: bizBetween, bizAdd: bizAdd, targets: targets, clock: clock, slaOnStatus: slaOnStatus, fmtLeft: fmtLeft, risk: risk, trends: trends, metrics: metrics };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.ITSM = API;
})(typeof window !== "undefined" ? window : globalThis);
