/* CM Collaborator – Planning · Portfolio (one page, BI-style, drill-down)
 * Macro → island (ilha) → project → ITSM tickets. Cross-filters by clicking tiles, bars and rows.
 * Data: planning items with `pf` (imported from a GLPI export: id, unit, prio, gtype, group, level, approach, imp, urg, island)
 *       plus `pfSvc` (operation | maintenance | service – links the project to the ITSM centre) and `pfNote` (encaminhamento).
 * Settings: data.settings.portfolio = { on, org, source, ref, map{group: island}, order[], at, by, file }.
 * The planning page calls CMPortfolio.render(view, api); api comes from planning.js. */
(function () {
  "use strict";
  const UI = function (s) { return typeof window !== "undefined" && window.CMUI ? window.CMUI.literal(s) : s; };
  const PT = window.MB_LANG === "pt";
  const L = function (en, pt) { return window.MBL ? window.MBL(en, pt) : (PT ? pt : en); };
  const IC = function (n, sz) { return window.CMIcon ? window.CMIcon(n, sz || 15) : ""; };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* palette validated with the dataviz checker (light surface): situation = categorical, level = one-hue sequential */
  const SIT = {
    doing: { c: "#2563eb", ink: "#fff", n: function () { return L("In progress", "Em andamento"); } },
    blocked: { c: "#d1344a", ink: "#fff", n: function () { return L("Blocked", "Bloqueado"); } },
    backlog: { c: "#e8a020", ink: "#3b2a00", n: function () { return UI("Backlog"); } },
    done: { c: "#1b7f4b", ink: "#fff", n: function () { return L("Done", "Concluído"); } },
    cancelled: { c: "#6b7280", ink: "#fff", n: function () { return L("Cancelled", "Cancelado"); } }
  };
  const SIT_ORDER = ["doing", "blocked", "backlog", "done", "cancelled"];
  /* closed situations only show up when the portfolio has them */
  function sitsIn(list) { return SIT_ORDER.filter(function (k) { return (k !== "done" && k !== "cancelled") || count(list, "sit", k); }); }
  function isOpen(p) { return p.sit === "doing" || p.sit === "blocked"; }
  const LEVEL = {
    "Estratégico": { c: "#1e3a6e", ink: "#fff", n: function () { return L("Strategic", "Estratégico"); } },
    "Tático": { c: "#4f7fc0", ink: "#fff", n: function () { return L("Tactical", "Tático"); } },
    "Operacional": { c: "#a9bfdf", ink: "#172036", n: function () { return L("Operational", "Operacional"); } }
  };
  const LEVEL_ORDER = [UI("Estratégico"), UI("Tático"), UI("Operacional")];
  const SVC = {
    operation: { ic: "settings", n: function () { return L("Operation", "Operação"); } },
    maintenance: { ic: "sync", n: function () { return L("Maintenance", "Manutenção"); } },
    service: { ic: "itsm", n: function () { return L("Service", "Serviço"); } }
  };
  const ATT = {
    late: { cls: "bad", n: function () { return L("Overdue", "Prazo vencido"); } },
    nodate: { cls: "warn", n: function () { return L("No due date", "Sem prazo"); } },
    blocked: { cls: "bad", n: function () { return L("Blocked", "Bloqueado"); } }
  };
  /* the GLPI groups of the first customer; any other group is mapped in the import */
  const DEFAULT_MAP = { "1 - INFRAESTRUTURA": UI("Infraestrutura"), "2 - PROTHEUS ERP": "Sistemas", "3 - PROTHEUS RH": "Sistemas", "5 - DESENVOLVIMENTO": "Desenvolvimento", "8 - DATA ANALITICS": UI("Indicadores"), "22 - ASSISTENCIAL": "Assistencial", "4 - PROJETOS": "Projetos / PMO", "9 - SEGURANÇA": UI("Infraestrutura") };
  const DEFAULT_ORDER = ["Sistemas", "Desenvolvimento", UI("Indicadores"), UI("Infraestrutura"), "Assistencial", "Projetos / PMO"];
  const UNMAPPED = "Não mapeado";

  let A = null; /* api from planning.js */
  let BR = null; /* appearance (CMBrand) of the current render */
  function useBrand() {
    BR = window.CMBrand ? window.CMBrand.get(A.data().settings || {}) : null;
    const c = BR ? BR.c : null, ink = function (x) { return window.CMBrand ? window.CMBrand.inkOn(x) : "#fff"; };
    const P = c || { doing: "#2563eb", blocked: "#d1344a", backlog: "#e8a020", l1: "#1e3a6e", l2: "#4f7fc0", l3: "#a9bfdf" };
    SIT.doing.c = P.doing; SIT.blocked.c = P.blocked; SIT.backlog.c = P.backlog;
    LEVEL[UI("Estratégico")].c = P.l1; LEVEL[UI("Tático")].c = P.l2; LEVEL[UI("Operacional")].c = P.l3;
    [SIT.doing, SIT.blocked, SIT.backlog, SIT.done, SIT.cancelled, LEVEL[UI("Estratégico")], LEVEL[UI("Tático")], LEVEL[UI("Operacional")]].forEach(function (x) { x.ink = ink(x.c); });
  }
  /* text colour for a series colour on a surface: the colour itself when readable, otherwise the theme's text */
  function tcol(col, surf) {
    const c = BR ? BR.c : { ink: "#172036", tile: "#eef3fa", card: "#ffffff" };
    surf = surf || c.tile;
    if (!window.CMBrand) return col;
    if (window.CMBrand.contrast(col, surf) >= 3) return col;
    /* darken / lighten towards the text colour until it reads */
    const mix = function (a, b, t) { const p = function (h, i) { return parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); }; return "#" + [0, 1, 2].map(function (i) { return ("0" + Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16)).slice(-2); }).join(""); };
    for (let t = 0.15; t <= 1; t += 0.15) { const m = mix(col, c.ink, t); if (window.CMBrand.contrast(m, surf) >= 3) return m; }
    return c.ink;
  }
  const st = { island: null, item: null, f: {}, withBacklog: false };

  function S() { return (A.data().settings || {}).portfolio || {}; }
  function today() { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); }
  function fmtD(s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(2, 4) : "—"; }
  function fmtLong(s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "—"; }

  /* ---------- model ---------- */
  function sitOf(it) {
    const s = A.statusOf(it) || {};
    if (s.id === "cancelled") return "cancelled";
    if (s.cat === "done") return "done";
    if (s.id === "blocked" || /bloque|block|imped/i.test(s.name || "")) return "blocked";
    if (s.cat === "todo") return "backlog";
    return "doing";
  }
  function islandOf(it) {
    if (it.pf && it.pf.island) return it.pf.island;
    const p = it.parent && A.data().items[it.parent];
    return (p && (p.pfIsland || p.title)) || UNMAPPED;
  }
  function attOf(it, sit) {
    if ((sit === "doing" || sit === "blocked") && it.end && it.end < today()) return "late";
    if (sit === "blocked") return "blocked";
    if (sit === "doing" && !it.end) return "nodate";
    return "";
  }
  function projects() {
    const D = A.data().items || {};
    return A.items().filter(function (i) {
      if (i.type === "epic" || i.type === "initiative" || i.type === "phase" || i.type === "milestone") return false;
      if (i.pf) return true;
      const p = i.parent && D[i.parent]; return !!(p && p.pfIsland);
    }).map(function (i) {
      const sit = sitOf(i);
      return { it: i, id: i.id, title: i.title, island: islandOf(i), sit: sit, level: (i.pf && i.pf.level) || UI("Operacional"), unit: (i.pf && i.pf.unit) || "—", prio: (i.pf && i.pf.prio) || "—", svc: i.pfSvc || "", att: attOf(i, sit), progress: Number(i.progress) || 0, end: i.end || "", start: i.start || "", gid: i.pf && i.pf.id, rs: (i.pf && i.pf.realStart) || "", re: (i.pf && i.pf.realEnd) || "", closeM: (sit === "done" || sit === "cancelled") && i.pf && i.pf.realEnd ? i.pf.realEnd.slice(0, 7) : "" };
    });
  }
  function islands(list) {
    const ord = (S().order || DEFAULT_ORDER).slice();
    list.forEach(function (p) { if (ord.indexOf(p.island) < 0) ord.push(p.island); });
    return ord.filter(function (n) { return list.some(function (p) { return p.island === n; }); });
  }
  function pass(p, skip) {
    const f = st.f;
    if (st.island && p.island !== st.island) return false;
    return Object.keys(f).every(function (k) {
      if (k === skip || f[k] == null || f[k] === "") return true;
      if (k === "q") return (p.title + " " + p.unit + " " + (p.gid || "")).toLowerCase().indexOf(String(f.q).toLowerCase()) >= 0;
      if (k === "svc") return f.svc === "_none" ? !p.svc : p.svc === f.svc;
      if (k === "att") return f.att === "_any" ? !!p.att : p.att === f.att;
      return p[k] === f[k];
    });
  }
  function count(list, key, val) { return list.filter(function (p) { return p[key] === val; }).length; }

  /* ---------- small renderers ---------- */
  function tile(label, val, color, filt, on) {
    if (color === "var(--ink)" && BR) color = BR.c.ink;
    return '<button class="pf-tile' + (on ? " on" : "") + '"' + (filt ? ' data-f="' + esc(filt) + '"' : "") + ' title="' + esc(filt ? L("Filter by ", "Filtrar por ") + label : label) + '"><span class="pf-tl" style="color:' + (color || "var(--ink)") + '">' + esc(label) + '</span><b style="color:' + (color || "var(--ink)") + '">' + val + "</b></button>";
  }
  function seg(parts, total, extraAttr) { /* 100% stacked bar with direct labels; parts: [{k, n, c, ink, label, f}] */
    if (!total) return '<div class="pf-bar empty"><span>' + L("No projects", "Nenhum projeto") + "</span></div>";
    return '<div class="pf-bar"' + (extraAttr || "") + ">" + parts.filter(function (x) { return x.n; }).map(function (x) {
      const w = x.n / total * 100;
      return '<span class="pf-seg" style="width:' + w + "%;background:" + x.c + ";color:" + x.ink + '"' + (x.f ? ' data-f="' + esc(x.f) + '"' : "") + ' data-tip="' + esc(x.label + ": " + x.n + " (" + Math.round(w) + "%)") + '">' + (w >= 6 ? x.n : "") + "</span>";
    }).join("") + "</div>";
  }
  function legend(order, MAP) { return '<div class="pf-leg">' + order.map(function (k) { return '<span><i style="background:' + MAP[k].c + '"></i>' + esc(MAP[k].n()) + "</span>"; }).join("") + "</div>"; }
  function sitParts(list, extraF) { return SIT_ORDER.map(function (k) { return { n: count(list, "sit", k), c: SIT[k].c, ink: SIT[k].ink, label: SIT[k].n(), f: (extraF || "") + "sit=" + k }; }); }
  function lvlParts(list) { return LEVEL_ORDER.map(function (k) { return { n: count(list, "level", k), c: LEVEL[k].c, ink: LEVEL[k].ink, label: LEVEL[k].n(), f: "level=" + k }; }); }
  function hbars(rows, max, fkey) { /* simple horizontal bars (count by a dimension) */
    return '<div class="pf-hb">' + rows.map(function (r) {
      return '<button class="pf-hbr" data-f="' + esc(fkey + "=" + r.k) + '" data-tip="' + esc(r.k + ": " + r.n) + '"><span class="l">' + esc(r.label || r.k) + '</span><span class="t"><i style="width:' + Math.max(2, r.n / max * 100) + '%"></i></span><b>' + r.n + "</b></button>";
    }).join("") + "</div>";
  }
  function attCell(a) { return a ? '<span class="pf-att ' + ATT[a].cls + '">' + esc(ATT[a].n()) + "</span>" : ""; }
  function sitCell(s) { return '<span class="pf-sit" style="color:' + tcol(SIT[s].c, BR ? BR.c.card : "#fff") + '">' + esc(SIT[s].n()) + "</span>"; }
  function svcCell(s) { return s && SVC[s] ? '<span class="pf-svc">' + IC(SVC[s].ic, 13) + " " + esc(SVC[s].n()) + "</span>" : ""; }
  function head(title, sub, actions) {
    return (BR && window.CMBrand ? window.CMBrand.logosHtml(BR) : "") + '<div class="pf-head"><div><h2>' + title + '</h2><p class="muted small">' + sub + '</p></div><div class="pf-acts">' + actions + "</div></div>";
  }
  function crumbs() {
    const org = S().org || "Portfolio";
    let h = '<nav class="pf-crumbs"><button data-go="root">' + esc(org) + " · " + L("Portfolio", "Portfólio") + "</button>";
    if (st.island) h += ' › <button data-go="island">' + esc(st.island) + "</button>";
    if (st.item) { const it = A.data().items[st.item]; h += " › <span>" + esc(it ? it.title : "") + "</span>"; }
    return h + "</nav>";
  }
  /* ---------- several portfolios in the workspace: each one is a planning with settings.portfolio.on ---------- */
  let list$ = null, listFor = "";
  function loadList() {
    const w = A.ws && A.ws(); if (!w || !w.id || listFor === A.ID) return; listFor = A.ID; list$ = null;
    A.db.ref("workspaces/" + w.id + "/plannings").once("value").then(function (x) {
      const v = x.val() || {};
      return Promise.all(Object.keys(v).map(function (k) { return A.db.ref("planning/" + k + "/data/settings/portfolio/on").once("value").then(function (o) { return o.val() === true ? { id: k, title: v[k].title || k, created: v[k].created || 0 } : null; }, function () { return null; }); }));
    }).then(function (l) { list$ = l.filter(Boolean).sort(function (a, b) { return a.created - b.created; }); rerender(); }, function () { list$ = []; });
  }
  function switcher() {
    const w = A.ws && A.ws(); if (!w) return "";
    const l = list$ || []; if (l.length < 2 && !w.canCreate) return "";
    return '<div class="pf-sw">' + (l.length ? '<label><span>' + L("Portfolio", "Portfólio") + '</span><select id="pfSw">' + l.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === A.ID ? " selected" : "") + ">" + esc(p.title) + "</option>"; }).join("") + "</select></label>" : "") +
      (l.length > 1 ? '<button class="pl-btn sm" data-act="compare">' + IC("dashboard", 14) + " " + L("Compare", "Comparar") + "</button>" : "") +
      (w.canCreate ? '<button class="pl-btn sm" data-act="newpf">+ ' + L("New portfolio", "Novo portfólio") + "</button>" : "") + "</div>";
  }
  function slug(t) { return norm(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48); }
  /* a blank portfolio, ready for an import; keeps the organisation and the appearance of the current one */
  function create(title) {
    const w = A.ws(), s = A.data().settings || {};
    const lim = w.isAdm ? Promise.resolve(null) : Promise.all([A.db.ref("plans/" + w.meKey).once("value").then(function (x) { return x.val(); }, function () { return null; }), A.db.ref("workspaces/" + w.id + "/boards").once("value"), A.db.ref("workspaces/" + w.id + "/plannings").once("value")]).then(function (q) { const pl = window.CMPlan ? window.CMPlan(q[0]) : null; return pl && Object.keys(q[1].val() || {}).length + Object.keys(q[2].val() || {}).length >= pl.boards ? pl : null; });
    return lim.then(function (over) {
      if (over) throw new Error(L("Your plan allows ", "Seu plano permite ") + over.boards + L(" boards and plannings per workspace.", " quadros e planejamentos por workspace."));
      const id = (slug(title) || "portfolio") + "-" + Math.random().toString(36).slice(2, 6), TS = window.firebase.database.ServerValue.TIMESTAMP, u = {}, p = S();
      const inf = { title: title, ws: w.id, method: "hybrid", created: TS, createdBy: A.me.email }; if (w.area) inf.area = w.area;
      const set = { prefix: (slug(title).replace(/-/g, "").slice(0, 5) || "pf").toUpperCase(), seq: 0, statuses: PF_STATUSES(), portfolio: { on: true, org: p.org || "", source: "GLPI", at: Date.now(), by: A.me.email } };
      if (s.brand) set.brand = s.brand; if (p.year) set.portfolio.year = p.year; if (p.map) set.portfolio.map = p.map; if (p.order) set.portfolio.order = p.order;
      u["planning/" + id + "/info"] = inf; u["planning/" + id + "/data"] = { settings: set }; u["workspaces/" + w.id + "/plannings/" + id] = { title: title, method: "hybrid", created: TS };
      return A.db.ref().update(u).then(function () { return id; });
    });
  }
  function newDialog() {
    A.modal("<h2>" + L("New portfolio", "Novo portfólio") + '</h2><p class="muted small">' + L("It starts blank, in this same workspace. Then import the file and compare it with the others.", "Começa em branco, neste mesmo workspace. Depois é só importar o arquivo e comparar com os outros.") + '</p><form class="pl-form" id="pfNew"><label>' + L("Portfolio name", "Nome do portfólio") + '<input name="t" maxlength="80" required></label><div class="pl-row-end"><button type="button" class="pl-btn" data-close>' + L("Cancel", "Cancelar") + '</button><button class="pl-btn primary">' + L("Create", "Criar") + "</button></div></form>", function (box) {
      const f = box.querySelector("#pfNew"); f.onsubmit = function (e) { e.preventDefault(); const t = f.t.value.trim(), b = f.querySelector(".primary"); if (!t || b.disabled) return; b.disabled = true; create(t).then(function (id) { location.href = "?id=" + encodeURIComponent(id); }, function (er) { b.disabled = false; A.fail(er); }); };
    });
  }
  /* projects of another portfolio, with the same rules */
  function projectsOf(D) {
    const keep = A, ss = (D.settings || {}).statuses || PF_STATUSES();
    A = Object.assign({}, keep, { data: function () { return D; }, items: function () { return Object.keys(D.items || {}).map(function (k) { return Object.assign({ id: k }, D.items[k]); }); }, statusOf: function (it) { return ss.find(function (x) { return x.id === it.status; }) || ss[0]; } });
    try { return projects(); } finally { A = keep; }
  }
  function tkRows(D) { /* ticket indicators of the two portfolios */
    const C = window.CMTickets, a = C && C.sumOf(A.data().settings), b = C && C.sumOf((D || {}).settings); if (!a && !b) return "";
    const nf = function (v) { return v.toLocaleString(window.MB_LOCALE || "pt-BR", { maximumFractionDigits: 1 }); }, r = function (n, g, u) { const p = a ? g(a) : null, q = b ? g(b) : null, d = p != null && q != null ? q - p : null; return "<tr><td>" + esc(n) + '</td><td class="num">' + (p == null ? "–" : nf(p) + u) + '</td><td class="num">' + (q == null ? "–" : nf(q) + u) + '</td><td class="num"><b>' + (d == null ? "–" : (d > 0 ? "+" : "") + nf(d)) + "</b></td></tr>"; };
    return r(L("Tickets", "Chamados"), function (s) { return s.n; }, "") + r(L("Tickets still open", "Chamados em aberto"), C.opened, "") + r(L("Tickets resolved", "Chamados resolvidos"), function (s) { return s.n ? s.sv / s.n * 100 : 0; }, "%");
  }
  function compareDialog() {
    const others = (list$ || []).filter(function (p) { return p.id !== A.ID; }), mine = ((list$ || []).find(function (p) { return p.id === A.ID; }) || {}).title || L("This portfolio", "Este portfólio");
    A.modal("<h2>" + L("Compare portfolios", "Comparar portfólios") + '</h2><div class="pf-sw"><label><span>' + esc(mine) + " × </span><select id=\"pfCmp\">" + others.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.title) + "</option>"; }).join("") + '</select></label></div><div id="pfCmpB"></div><div class="pl-row-end"><button type="button" class="pl-btn" data-close>' + L("Close", "Fechar") + "</button></div>", function (box) {
      const card = box.querySelector(".pl-card"), sel = box.querySelector("#pfCmp"), out = box.querySelector("#pfCmpB"); card.classList.add("pf-impcard");
      const load = function () {
        const id = sel.value, nm = sel.options[sel.selectedIndex].text; out.innerHTML = '<p class="muted small">' + L("Loading…", "Carregando…") + "</p>";
        A.db.ref("planning/" + id + "/data").once("value").then(function (x) {
          if (sel.value !== id) return;
          const a = projects(), b = projectsOf(x.val() || {}), key = function (p) { return p.gid ? "#" + p.gid : norm(p.title); }, ma = {}, mb = {};
          a.forEach(function (p) { ma[key(p)] = p; }); b.forEach(function (p) { mb[key(p)] = p; });
          const row = function (n, f) { const u = a.filter(f).length, v = b.filter(f).length, d = v - u; return "<tr><td>" + esc(n) + '</td><td class="num">' + u + '</td><td class="num">' + v + '</td><td class="num"><b>' + (d > 0 ? "+" : "") + d + "</b></td></tr>"; };
          const rows = [row("Total", function () { return true; })].concat(SIT_ORDER.map(function (k) { return row(SIT[k].n(), function (p) { return p.sit === k; }); }), LEVEL_ORDER.map(function (k) { return row(LEVEL[k].n(), function (p) { return p.level === k; }); }), [row(ATT.late.n(), function (p) { return p.att === "late"; }), row(ATT.nodate.n(), function (p) { return p.att === "nodate"; })]);
          const cell = function (p) { return p ? sitCell(p.sit) + " · " + p.progress + "% · " + fmtD(p.end) : '<span class="muted">' + L("not in this one", "não está neste") + "</span>"; };
          const diff = Object.keys(Object.assign({}, ma, mb)).filter(function (k) { const p = ma[k], q = mb[k]; return !p || !q || p.sit !== q.sit || p.progress !== q.progress || p.end !== q.end; }).map(function (k) { return [ma[k], mb[k]]; }).sort(function (p, q) { return (p[0] || p[1]).title.localeCompare((q[0] || q[1]).title); });
          const th = "<th>" + esc(mine) + "</th><th>" + esc(nm) + "</th>";
          out.innerHTML = (b.length ? "" : '<p class="pf-warn">' + IC("alert", 14) + " " + esc(nm) + L(" is still blank.", " ainda está em branco.") + "</p>") + '<div class="pf-rev"><table class="rp-t pf-cmpt"><thead><tr><th>' + L("Indicator", "Indicador") + "</th>" + th + "<th>" + L("Difference", "Diferença") + "</th></tr></thead><tbody>" + rows.join("") + tkRows(x.val()) + "</tbody></table></div>" +
            (b.length ? '<h3 class="mt">' + L("Projects that differ", "Projetos com diferença") + " · " + diff.length + '</h3><div class="pf-rev"><table class="rp-t"><thead><tr><th>' + L("Project", "Projeto") + "</th>" + th + "</tr></thead><tbody>" + diff.map(function (p) { return '<tr><td class="nm">' + esc((p[0] || p[1]).title) + "</td><td>" + cell(p[0]) + "</td><td>" + cell(p[1]) + "</td></tr>"; }).join("") + "</tbody></table></div>" : "");
        }, function (e) { out.innerHTML = '<p class="d-err">' + esc(e.message) + "</p>"; });
      };
      sel.onchange = load; load();
    });
  }
  function subline() {
    const s = S();
    return "PMO | " + L("Reference date: ", "Data-base: ") + fmtLong(s.ref) + " | " + L("Source: ", "Fonte: ") + esc(s.source || "GLPI") + (s.file ? " · " + esc(s.file) : "");
  }
  function filterBar(all) {
    const f = st.f, opt = function (key, label, vals) {
      return '<label><span>' + label + '</span><select data-sel="' + key + '"><option value="">' + L("All", "Todos") + "</option>" + vals.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (f[key] === v[0] ? " selected" : "") + ">" + esc(v[1]) + "</option>"; }).join("") + "</select></label>";
    };
    const uniq = function (k) { const o = {}; all.forEach(function (p) { o[p[k]] = 1; }); return Object.keys(o).sort().map(function (x) { return [x, x]; }); };
    const any = Object.keys(f).some(function (k) { return f[k]; });
    return '<div class="pf-filters">' +
      '<label class="q"><span>' + L("Search", "Pesquisar") + '</span><input type="search" data-sel="q" value="' + esc(f.q || "") + '" placeholder="' + L("Project, unit or GLPI ID", "Projeto, unidade ou ID do GLPI") + '"></label>' +
      opt("sit", L("Situation", "Situação"), SIT_ORDER.map(function (k) { return [k, SIT[k].n()]; })) +
      opt("level", L("Level", "Nível"), LEVEL_ORDER.map(function (k) { return [k, LEVEL[k].n()]; })) +
      opt("unit", L("Unit", "Unidade"), uniq("unit")) +
      opt("prio", L("Priority", "Prioridade"), uniq("prio")) +
      opt("svc", L("Classification", "Classificação"), Object.keys(SVC).map(function (k) { return [k, SVC[k].n()]; }).concat([["_none", L("Project only", "Só projeto")]])) +
      opt("att", L("Attention", "Atenção"), [["_any", L("Any alert", "Qualquer alerta")]].concat(Object.keys(ATT).map(function (k) { return [k, ATT[k].n()]; }))) +
      (yearOf() ? opt("closeM", L("Closed in", "Encerrado em"), Array.apply(null, Array(12)).map(function (_, m) { return [mKey(yearOf(), m), mName(m, true)]; })) : "") +
      (any ? '<button class="pl-btn sm" data-clear>' + L("Clear filters", "Limpar filtros") + "</button>" : "") + "</div>";
  }
  function projTable(list, opts) {
    opts = opts || {};
    if (!list.length) return '<p class="muted small">' + L("No projects for these filters.", "Nenhum projeto para estes filtros.") + "</p>";
    const lo = { "Estratégico": 0, "Tático": 1, "Operacional": 2 }, so = { doing: 0, blocked: 1, backlog: 2, done: 3, cancelled: 4 };
    list = list.slice().sort(function (a, b) { return (lo[a.level] - lo[b.level]) || (so[a.sit] - so[b.sit]) || a.title.localeCompare(b.title); });
    return '<div class="rp-tw"><table class="rp-t pf-t"><thead><tr><th>' + L("Project", "Projeto") + " (GLPI)</th>" + (opts.island ? "<th>" + L("Island", "Ilha") + "</th>" : "") + "<th>" + L("Level", "Nível") + "</th><th>" + L("Situation", "Estado") + "</th><th>" + L("Progress", "Avanço") + "</th><th>" + L("Due", "Prazo") + "</th><th>" + L("Attention", "Atenção") + "</th><th>" + L("Classification", "Classificação") + "</th><th>" + L("Next step", "Encaminhamento") + "</th></tr></thead><tbody>" +
      list.map(function (p) {
        return '<tr data-open="' + esc(p.id) + '" tabindex="0"><td class="pf-name">' + esc(p.title) + '<small>' + esc(p.unit) + "</small></td>" + (opts.island ? "<td>" + esc(p.island) + "</td>" : "") + '<td><span class="pf-lvl">' + esc((LEVEL[p.level] || { n: function () { return p.level; } }).n()) + "</span></td><td>" + sitCell(p.sit) + '</td><td class="num"><span class="pf-prog"><i style="width:' + p.progress + '%"></i></span>' + p.progress + "%</td><td class=\"num\">" + fmtD(p.end) + "</td><td>" + attCell(p.att) + "</td><td>" + svcCell(p.svc) + '</td><td class="pf-note">' + esc(p.it.pfNote || "") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  /* ---------- year, January to December (settings.portfolio.year) ---------- */
  function yearOf() { return Number(S().year) || 0; }
  function mName(m, long) { return new Date(Date.UTC(2000, m, 1)).toLocaleDateString(window.MB_LOCALE || (PT ? "pt-BR" : "en-GB"), { month: long ? "long" : "short", timeZone: "UTC" }).replace(".", ""); }
  function mKey(y, m) { return y + "-" + ("0" + (m + 1)).slice(-2); }
  /* span of a project: actual start (else planned) → actual end, or the reference date while it is open. null = no dates in the source */
  function spanOf(p) {
    const closed = p.sit === "done" || p.sit === "cancelled";
    if (p.sit === "backlog") return null;
    let a = p.rs || p.start, b = closed ? p.re : (S().ref || today());
    if (!b || (!a && !closed)) return null;
    if (!a || a > b) a = b;
    return { a: a.slice(0, 7), b: b.slice(0, 7), closed: closed, due: closed ? "" : p.end.slice(0, 7) };
  }
  function yearStats(list, y) {
    const out = []; for (let m = 0; m < 12; m++) out.push({ start: 0, active: 0, done: 0, cancelled: 0 });
    list.forEach(function (p) { const sp = spanOf(p); if (!sp) return;
      for (let m = 0; m < 12; m++) { const k = mKey(y, m), o = out[m]; if (sp.a <= k && sp.b >= k) o.active++; if ((p.rs || p.start) && sp.a === k) o.start++; if (sp.closed && sp.b === k) o[p.sit]++; } });
    return out;
  }
  function yearRows(Y) { return [["start", L("Started", "Iniciados")], ["active", L("Active in the month", "Ativos no mês")], ["done", L("Completed", "Concluídos")], ["cancelled", L("Cancelled ", "Cancelados")]].map(function (r) { return { k: r[0], n: r[1], v: Y.map(function (o) { return o[r[0]]; }) }; }); }
  function yearChart(Y, y, f) {
    const max = Math.max.apply(null, Y.map(function (o) { return o.done + o.cancelled; }).concat([1]));
    return '<div class="pf-yc">' + Y.map(function (o, m) {
      const n = o.done + o.cancelled, k = mKey(y, m), t = mName(m, true) + ": " + o.done + " " + L("completed", "concluídos") + ", " + o.cancelled + " " + L("cancelled", "cancelados"), bar = function (s) { return o[s] ? '<i style="height:' + o[s] / max * 100 + "%;background:" + SIT[s].c + '"></i>' : ""; };
      return '<button class="pf-ycol' + (f && f.closeM === k ? " on" : "") + '" data-f="closeM=' + k + '" data-tip="' + esc(t) + '" aria-label="' + esc(t) + '"><b>' + (n || "") + '</b><span class="b">' + bar("cancelled") + bar("done") + '</span><span class="m">' + esc(mName(m)) + "</span></button>";
    }).join("") + "</div>" + legend(["done", "cancelled"], SIT);
  }
  function yearCells(p, y) {
    const sp = spanOf(p);
    if (!sp) return '<td class="nod" colspan="12">' + (p.sit === "backlog" ? L("Backlog, not started", "Backlog, não iniciado") : L("No dates in GLPI", "Sem datas no GLPI")) + "</td>";
    let h = "";
    for (let m = 0; m < 12; m++) {
      const k = mKey(y, m), on = sp.a <= k && sp.b >= k, end = sp.closed && sp.b === k, due = sp.due === k;
      const mark = end ? (p.sit === "done" ? "✓" : "×") : due ? "◆" : "";
      const tip = mName(m, true) + ": " + (end ? SIT[p.sit].n() + " " + fmtLong(p.re) : (on ? (sp.closed ? L("Active", "Ativo") : SIT[p.sit].n()) : L("Not active", "Sem atividade")) + (due ? " · " + L("due ", "prazo ") + fmtLong(p.end) : ""));
      h += '<td class="mc" data-tip="' + esc(tip) + '">' + (on || due ? '<i style="' + (on ? "background:" + SIT[p.sit].c + ";color:" + SIT[p.sit].ink : "") + '">' + mark + "</i>" : "") + "</td>";
    }
    return h;
  }
  function yearView(list, f) {
    const y = yearOf(); if (!y) return "";
    const Y = yearStats(list, y), lo = { "Estratégico": 0, "Tático": 1, "Operacional": 2 }, sum = function (a) { return a.reduce(function (x, z) { return x + z; }, 0); };
    const undated = list.filter(function (p) { return (p.sit === "done" || p.sit === "cancelled") && !p.re; }).length;
    const ths = Y.map(function (o, m) { return '<th class="mc">' + esc(mName(m)) + "</th>"; }).join("");
    const body = islands(list).map(function (n) {
      const s = list.filter(function (p) { return p.island === n; }).sort(function (a, b) { const A1 = spanOf(a), B1 = spanOf(b); return (A1 ? 0 : 1) - (B1 ? 0 : 1) || (A1 && B1 ? A1.a.localeCompare(B1.a) || A1.b.localeCompare(B1.b) : 0) || (lo[a.level] - lo[b.level]) || a.title.localeCompare(b.title); });
      return '<tr class="grp" data-island="' + esc(n) + '" tabindex="0"><td colspan="14"><b>' + esc(n) + "</b> · " + s.length + " " + L("projects", "projetos") + " · " + count(s, "sit", "done") + " " + L("completed", "concluídos") + "</td></tr>" +
        s.map(function (p) { return '<tr data-open="' + esc(p.id) + '" tabindex="0"><td class="pf-name">' + esc(p.title) + "<small>" + esc(p.unit) + " · " + esc((LEVEL[p.level] || { n: function () { return p.level; } }).n()) + "</small></td><td>" + sitCell(p.sit) + "</td>" + yearCells(p, y) + "</tr>"; }).join("");
    }).join("");
    return '<section class="rp-card" id="pfYear"><h3>' + L("Results by month · ", "Resultados mês a mês · ") + y + '</h3><p class="muted small">' + L("Projects closed in each month. Click a month to filter.", "Projetos encerrados em cada mês. Clique num mês para filtrar.") + "</p>" + yearChart(Y, y, f) +
      '<div class="rp-tw mt"><table class="rp-t pf-t pf-ys"><thead><tr><th>' + L("Indicator", "Indicador") + "</th>" + ths + '<th class="mc">Total</th></tr></thead><tbody>' + yearRows(Y).map(function (r) { return "<tr><td>" + esc(r.n) + "</td>" + r.v.map(function (v) { return '<td class="mc num">' + (v || "–") + "</td>"; }).join("") + '<td class="mc num"><b>' + (r.k === "active" ? "–" : sum(r.v)) + "</b></td></tr>"; }).join("") + "</tbody></table></div>" +
      (undated ? '<p class="pf-foot">' + undated + " " + L("closed projects have no actual end date in GLPI: they count in the totals above, not in a month.", "projetos encerrados ou cancelados estão sem data real de fim no GLPI: contam nos totais do topo, mas não em um mês.") + "</p>" : "") + "</section>" +
      '<section class="rp-card"><h3>' + L("Projects from January to December ", "Projetos de janeiro a dezembro de ") + y + " · " + list.length + '</h3><p class="muted small">' + L("Click a project to open it. ✓ completed · × cancelled · ◆ planned due date.", "Clique no projeto para abrir o detalhe. ✓ concluído · × cancelado · ◆ prazo planejado.") + "</p>" + legend(sitsIn(list).filter(function (k) { return k !== "backlog"; }), SIT) +
      '<div class="rp-tw pf-yw"><table class="rp-t pf-t pf-yt"><thead><tr><th>' + L("Project", "Projeto") + " (GLPI)</th><th>" + L("Situation", "Estado") + "</th>" + ths + "</tr></thead><tbody>" + body + "</tbody></table></div></section>";
  }

  /* ---------- views ---------- */
  function actions(noCsv) {
    return '<button class="pl-btn sm" data-act="brand" title="' + L("Colours and logos", "Cores e logos") + '">' + IC("settings", 14) + " " + L("Appearance", "Aparência") + "</button>" + (A.canEdit() ? '<button class="pl-btn sm" data-act="import">' + IC("upload", 14) + " " + L("Load projects and tickets", "Carregar projetos e chamados") + "</button>" : "") +
      (noCsv ? "" : '<button class="pl-btn sm" data-act="csv">' + IC("export", 14) + " CSV</button>") +
      '<button class="pl-btn sm primary" data-act="pdf">' + IC("export", 14) + " " + L("Executive PDF (A4)", "PDF executivo (A4)") + "</button>";
  }
  /* two pages when the portfolio has both: 1 projects, 2 support tickets */
  function two() { return !!(window.CMTickets && window.CMTickets.has(A)); }
  function pageNames() { const y = yearOf() || (A.data().settings.tickets || {}).year || ""; return [L("Project results ", "Resultados de Projetos ") + y, L("Support results ", "Resultados de Suporte ") + y]; }
  function pager(end) {
    const n = pageNames(), p = st.pg === 2 ? 2 : 1, arrow = function (d, t, s) { return '<button class="pl-btn sm" data-page="' + (p + d) + '"' + (p + d < 1 || p + d > 2 ? " disabled" : "") + ' aria-label="' + t + '">' + s + "</button>"; };
    return '<nav class="pf-pager' + (end ? " end" : "") + '" aria-label="' + L("Pages", "Páginas") + '">' + arrow(-1, L("Previous page", "Página anterior"), "←") + n.map(function (x, i) { return '<button class="pf-pg' + (p === i + 1 ? " on" : "") + '" data-page="' + (i + 1) + '"' + (p === i + 1 ? ' aria-current="page"' : "") + "><b>" + (i + 1) + "</b><span>" + esc(x) + "</span></button>"; }).join("") + arrow(1, L("Next page", "Próxima página"), "→") + '<small class="muted">' + L("Page ", "Página ") + p + L(" of ", " de ") + "2</small></nav>";
  }
  function supportPage() { const t = A.data().settings.tickets, org = S().org || ""; return head(esc((org ? org + " / " : "") + pageNames()[1]), L("Reference date: ", "Data-base: ") + fmtLong(S().ref) + " | " + L("Source: ", "Fonte: ") + "GLPI · " + esc(t.file || ""), actions(true)) + window.CMTickets.card(A); }
  function macro(all) {
    const org = S().org || "";
    const list = all.filter(function (p) { return pass(p); });
    const f = st.f, isl = islands(all);
    const tiles = '<div class="pf-tiles">' +
      tile(L("Total", "Total"), list.length, "var(--ink)", "", false) +
      sitsIn(list).map(function (k) { return tile(SIT[k].n(), count(list, "sit", k), tcol(SIT[k].c), "sit=" + k, f.sit === k); }).join("") +
      LEVEL_ORDER.map(function (k) { return tile(LEVEL[k].n(), count(list, "level", k), tcol(LEVEL[k].c), "level=" + k, f.level === k); }).join("") + "</div>";
    const att = '<div class="pf-tiles small">' + Object.keys(ATT).filter(function (k) { return k !== "blocked"; }).map(function (k) { return tile(ATT[k].n(), count(list, "att", k), tcol(ATT[k].cls === "bad" ? SIT.blocked.c : SIT.backlog.c, BR && BR.c.dark ? BR.c.card : "#f6f8fc"), "att=" + k, f.att === k); }).join("") +
      Object.keys(SVC).map(function (k) { return tile(SVC[k].n(), count(list, "svc", k), tcol("#0f766e", BR && BR.c.dark ? BR.c.card : "#f6f8fc"), "svc=" + k, f.svc === k); }).join("") + "</div>";
    const maxI = Math.max.apply(null, isl.map(function (n) { return list.filter(function (p) { return p.island === n; }).length; }).concat([1]));
    const bars = '<div class="pf-ib">' + isl.map(function (n) {
      const sub = list.filter(function (p) { return p.island === n; });
      return '<div class="pf-ibr"><button class="l" data-island="' + esc(n) + '" title="' + esc(L("Open ", "Abrir ") + n) + '">' + esc(n) + '</button><div class="pf-ibt" style="width:' + Math.max(8, sub.length / maxI * 100) + '%">' + seg(sitParts(sub, "island=" + n + "&"), sub.length) + "</div><b>" + sub.length + "</b></div>";
    }).join("") + "</div>";
    const units = {}; list.forEach(function (p) { units[p.unit] = (units[p.unit] || 0) + 1; });
    const ur = Object.keys(units).map(function (k) { return { k: k, n: units[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 10);
    const cl = ["done", "cancelled"].filter(function (k) { return count(list, "sit", k); }), CLH = cl.map(function (k) { return SIT[k].n() + "</th><th>"; }).join("");
    const table = '<div class="rp-tw"><table class="rp-t pf-t"><thead><tr><th>' + L("Island", "Ilha") + UI("</th><th>Total</th><th>") + SIT.doing.n() + "</th><th>" + L("Blocked", "Bloqueados") + UI("</th><th>Backlog</th><th>") + CLH + L("Strategic", "Estratégicos") + "</th><th>" + L("Tactical", "Táticos") + "</th><th>" + L("Operational", "Operacionais") + "</th><th>" + L("Overdue", "Prazo vencido") + "</th></tr></thead><tbody>" +
      isl.map(function (n) { const s = list.filter(function (p) { return p.island === n; }); return '<tr data-island="' + esc(n) + '" tabindex="0"><td class="pf-name">' + esc(n) + "</td>" + [s.length, count(s, "sit", "doing"), count(s, "sit", "blocked"), count(s, "sit", "backlog")].concat(cl.map(function (k) { return count(s, "sit", k); }), [count(s, "level", UI("Estratégico")), count(s, "level", UI("Tático")), count(s, "level", UI("Operacional")), count(s, "att", "late")]).map(function (x) { return '<td class="num">' + x + "</td>"; }).join("") + "</tr>"; }).join("") +
      '<tr class="tot"><td>TOTAL</td>' + [list.length, count(list, "sit", "doing"), count(list, "sit", "blocked"), count(list, "sit", "backlog")].concat(cl.map(function (k) { return count(list, "sit", k); }), [count(list, "level", UI("Estratégico")), count(list, "level", UI("Tático")), count(list, "level", UI("Operacional")), count(list, "att", "late")]).map(function (x) { return '<td class="num">' + x + "</td>"; }).join("") + "</tr></tbody></table></div>";
    const filtered = Object.keys(f).some(function (k) { return f[k]; });
    return head(esc(org ? org + " / " : "") + (two() ? esc(pageNames()[0]) : L("Executive portfolio", "Portfólio executivo")), subline(), actions()) + filterBar(all) + tiles + att +
      '<div class="pf-grid"><section class="rp-card"><h3>' + L("By island and situation", "Distribuição por ilha e situação") + '</h3><p class="muted small">' + L("Click an island to drill down; click a colour to filter.", "Clique na ilha para detalhar; clique numa cor para filtrar.") + "</p>" + bars + legend(sitsIn(list), SIT) + "</section>" +
      '<section class="rp-card"><h3>' + L("By level", "Distribuição por nível") + "</h3>" + seg(lvlParts(list), list.length) + legend(LEVEL_ORDER, LEVEL) +
      "<h3 class=\"mt\">" + L("Projects by unit (top 10)", "Projetos por unidade (top 10)") + "</h3>" + (ur.length ? hbars(ur, ur[0].n, "unit") : "") + "</section></div>" +
      (yearOf() && count(list, "level", UI("Estratégico")) ? '<section class="rp-card"><h3>' + L("Strategic results ", "Resultados estratégicos de ") + yearOf() + " · " + count(list, "level", UI("Estratégico")) + "</h3>" + projTable(list.filter(function (p) { return p.level === UI("Estratégico"); }), { island: true }) + "</section>" : "") +
      yearView(list, f) +
      '<section class="rp-card"><h3>' + L("Portfolio by island", "Carteira por ilha") + "</h3>" + table + "</section>" +
      (filtered ? '<section class="rp-card"><h3>' + L("Projects in the filter", "Projetos no filtro") + " · " + list.length + "</h3>" + projTable(list, { island: true }) + "</section>" : "") +
      '<p class="pf-foot">' + L("Executive agenda: blockers, deadlines, capacity and decisions. Backlog is counted in the indicators; the detail by island leaves it out.", "Pauta executiva: bloqueios, prazos, capacidade e decisões. O backlog entra nos indicadores; o detalhe por ilha não inclui o backlog.") + "</p>";
  }
  function islandView(all) {
    const org = S().org || "";
    const sub = all.filter(function (p) { return p.island === st.island; }), list = sub.filter(function (p) { return pass(p); }), f = st.f;
    const disc = list.filter(function (p) { return st.withBacklog || p.sit !== "backlog"; });
    const tiles = '<div class="pf-tiles">' + tile(UI("Total"), list.length, "var(--ink)", "", false) +
      sitsIn(list).map(function (k) { return tile(SIT[k].n(), count(list, "sit", k), tcol(SIT[k].c), "sit=" + k, f.sit === k); }).join("") +
      LEVEL_ORDER.map(function (k) { return tile(LEVEL[k].n(), count(list, "level", k), tcol(LEVEL[k].c), "level=" + k, f.level === k); }).join("") + "</div>";
    return head(esc((org ? org + " / " : "") + st.island), subline(), actions()) + filterBar(sub) + tiles +
      '<div class="pf-grid"><section class="rp-card"><h3>' + L("Situation", "Situação da carteira") + "</h3>" + seg(sitParts(list), list.length) + legend(sitsIn(list), SIT) + "</section>" +
      '<section class="rp-card"><h3>' + L("By level", "Distribuição por nível") + "</h3>" + seg(lvlParts(list), list.length) + legend(LEVEL_ORDER, LEVEL) + "</section></div>" + yearView(list, f) +
      '<section class="rp-card"><div class="pf-sum"><b>' + L("Under discussion: ", "Carteira em discussão: ") + list.filter(isOpen).length + "</b> · " + L("Overdue: ", "Prazo vencido: ") + count(list, "att", "late") + " · " + L("In progress without a due date: ", "Em execução sem prazo: ") + count(list, "att", "nodate") +
      '<label class="chk"><input type="checkbox" id="pfBl"' + (st.withBacklog ? " checked" : "") + "> " + L("Include the backlog", "Incluir o backlog") + "</label></div>" + projTable(disc) + '<p class="pf-foot">' + L("Next step: record the decision, owner and date. The GLPI state is not the project's health.", "Encaminhamento: registrar decisão, responsável e prazo. Estado cadastrado não equivale à saúde do projeto.") + "</p></section>";
  }
  function itsmPanel(p) {
    const sid = (A.data().settings || {}).itsm;
    if (!p.svc) return '<p class="muted small">' + L("Mark the project as Operation, Maintenance or Service to manage its tickets in the ITSM centre.", "Marque o projeto como Operação, Manutenção ou Serviço para gerir os chamados dele na central ITSM.") + "</p>";
    if (!sid) return '<div class="pf-note-box">' + IC("itsm", 16) + " " + L("No ITSM centre is linked to this planning yet. When the centre is ready, link it in ⋯ → Planning settings → Projects + Service; the tickets of this project will show here.", "Ainda não há central ITSM ligada a este planejamento. Quando a central estiver pronta, ligue em ⋯ → Configurações do planejamento → Projetos + Serviço; os chamados deste projeto aparecem aqui.") + "</div>";
    A.svcLoad(sid);
    const sv = A.svc(), I = window.ITSM, link = "../itsm/?id=" + encodeURIComponent(sid);
    if (sv.err) return '<p class="muted small">' + L("You don't have access to the linked ITSM centre.", "Você não tem acesso à central ITSM ligada.") + "</p>";
    if (!sv.recs || !I) return '<p class="muted small">' + L("Loading…", "Carregando…") + "</p>";
    const recs = Object.keys(sv.recs).map(function (k) { return Object.assign({ id: k }, sv.recs[k]); }).filter(function (r) {
      return (r.planLinks && r.planLinks[A.ID] === p.id) || r.pfItem === p.id || (p.gid && (r.pfGlpi === p.gid || String(r.title || "").indexOf("(" + p.gid + ")") >= 0));
    });
    const open = recs.filter(function (r) { return !I.isDone(r); });
    return '<div class="pf-tiles small">' + tile(L("Open tickets", "Chamados abertos"), open.length, open.length ? "#b42318" : "var(--ink)", "", false) + tile(L("Resolved / closed", "Resolvidos / fechados"), recs.length - open.length, "#1b7f4b", "", false) + "</div>" +
      (recs.length ? '<div class="rp-tw"><table class="rp-t"><thead><tr><th>' + L("Ticket", "Chamado") + "</th><th>" + L("Title", "Título") + UI("</th><th>Status</th></tr></thead><tbody>") + recs.map(function (r) { const s = I.status(r.kind, r.status); return "<tr><td>" + esc(r.key || "") + '</td><td><a href="' + link + "&rec=" + encodeURIComponent(r.id) + '">' + esc(r.title || "") + "</a></td><td>" + esc(s ? s.name : r.status || "") + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="muted small">' + L("No tickets linked to this project yet.", "Nenhum chamado ligado a este projeto ainda.") + "</p>") +
      '<a class="pl-btn sm" href="' + link + '">' + IC("itsm", 14) + " " + L("Open the ITSM centre", "Abrir a central ITSM") + "</a>";
  }
  function projectView(all) {
    const p = all.find(function (x) { return x.id === st.item; });
    if (!p) { st.item = null; return st.island ? islandView(all) : macro(all); }
    const it = p.it, pf = it.pf || {}, ed = A.canEdit();
    const kv = function (k, v) { return "<div><span>" + k + "</span><b>" + (v || "—") + "</b></div>"; };
    return head(esc(p.title), subline(), '<button class="pl-btn sm" data-act="drawer">' + IC("edit", 14) + " " + L("Open the item", "Abrir o item") + "</button>" + actions()) +
      '<div class="pf-grid"><section class="rp-card"><h3>' + L("Project", "Projeto") + '</h3><div class="pf-kv">' +
      kv("ID GLPI", esc(pf.id || "")) + kv(L("Island", "Ilha"), esc(p.island)) + kv(L("Unit", "Unidade"), esc(p.unit)) + kv(L("Level", "Nível"), esc((LEVEL[p.level] || { n: function () { return p.level; } }).n())) +
      kv(L("Situation", "Estado"), sitCell(p.sit)) + kv(L("Attention", "Atenção"), attCell(p.att) || "—") + kv(L("Priority", "Prioridade"), esc(p.prio)) + kv(L("Type", "Tipo"), esc(pf.gtype || "")) +
      kv(L("Manager group", "Grupo gerente"), esc(pf.group || "")) + kv(L("Approach", "Abordagem"), esc(pf.approach || "")) + kv(L("Important / urgent", "Importante / urgente"), esc((pf.imp || "—") + " / " + (pf.urg || "—"))) +
      kv(L("Planned start", "Início planejado"), fmtLong(it.start)) + kv(L("Planned end", "Fim planejado"), fmtLong(it.end)) + kv(L("Actual start", "Início real"), fmtLong(pf.realStart)) + kv(L("Actual end", "Fim real"), fmtLong(pf.realEnd)) + (pf.resp ? kv(L("Customer owner", "Responsável do cliente"), esc(pf.resp)) : "") +
      '</div><div class="pf-progress"><span>' + L("Progress", "Avanço") + " · " + p.progress + '%</span><span class="pf-prog big"><i style="width:' + p.progress + '%"></i></span></div></section>' +
      '<section class="rp-card"><h3>' + L("Classification and ITSM", "Classificação e ITSM") + '</h3><div class="pf-svcpick" role="group">' +
      Object.keys(SVC).map(function (k) { return '<button class="' + (p.svc === k ? "on" : "") + '" data-svc="' + k + '"' + (ed ? "" : " disabled") + ">" + IC(SVC[k].ic, 15) + " " + esc(SVC[k].n()) + "</button>"; }).join("") +
      '<button class="' + (!p.svc ? "on" : "") + '" data-svc=""' + (ed ? "" : " disabled") + ">" + L("Project only", "Só projeto") + "</button></div>" + itsmPanel(p) +
      "<h3 class=\"mt\">" + L("Next step", "Encaminhamento") + '</h3><textarea id="pfNote" rows="4"' + (ed ? "" : " disabled") + ' placeholder="' + L("Decision, owner and date", "Decisão, responsável e prazo") + '">' + esc(it.pfNote || "") + "</textarea>" + (ed ? '<div class="pl-row-end"><button class="pl-btn sm primary" id="pfNoteSave">' + L("Save", "Salvar") + "</button></div>" : "") + "</section></div>";
  }

  /* ---------- render + events ---------- */
  let tip = null;
  function render(v, api) {
    A = api;
    useBrand();
    if (tip) tip.hidden = true;
    loadList();
    const all = projects();
    if (!all.length) {
      v.innerHTML = '<div class="rp pf">' + switcher() + head(L("Portfolio", "Portfólio"), L("One page by island, BI-style, with drill-down down to the project and its ITSM tickets.", "One page por ilhas, no estilo BI, com drill-down até o projeto e os chamados do ITSM."), "") +
        '<div class="pl-empty"><p>' + L("No projects yet. Load the two GLPI files, projects and tickets, to build the complete view. You can also load only one of them.", "Ainda não há projetos. Carregue os dois arquivos do GLPI, projetos e chamados, para montar a visão completa. Também dá para carregar só um deles.") + "</p>" + (A.canEdit() ? '<button class="pl-btn primary" data-act="import">' + IC("upload", 15) + " " + L("Load projects and tickets", "Carregar projetos e chamados") + "</button>" : "") + "</div>" + (window.CMTickets ? window.CMTickets.card(A) : "") + "</div>";
      bind(v); return;
    }
    if (st.island && !all.some(function (p) { return p.island === st.island; })) st.island = null;
    v.innerHTML = '<div class="rp pf">' + switcher() + (two() && !st.item && !st.island ? pager() + (st.pg === 2 ? supportPage() : macro(all)) + pager(true) : crumbs() + (st.item ? projectView(all) : st.island ? islandView(all) : macro(all))) + "</div>";
    bind(v);
  }
  function rerender() { A.renderView(); }
  function applyF(spec) {
    spec.split("&").forEach(function (kv) {
      const i = kv.indexOf("="), k = kv.slice(0, i), val = kv.slice(i + 1);
      if (k === "island") { st.island = val; st.item = null; return; }
      st.f[k] = st.f[k] === val ? "" : val;
    });
  }
  function bind(v) {
    v.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); applyF(b.dataset.f); rerender(); }; });
    v.querySelectorAll("[data-island]").forEach(function (b) { const go = function () { st.island = b.dataset.island; st.item = null; rerender(); v.scrollTop = 0; }; b.onclick = go; b.onkeydown = function (e) { if (e.key === "Enter") go(); }; });
    v.querySelectorAll("tr[data-open]").forEach(function (r) { const go = function () { st.item = r.dataset.open; const p = projects().find(function (x) { return x.id === st.item; }); if (p) st.island = p.island; rerender(); v.scrollTop = 0; }; r.onclick = go; r.onkeydown = function (e) { if (e.key === "Enter") go(); }; });
    v.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { if (b.dataset.go === "root") { st.island = null; st.item = null; } else st.item = null; rerender(); }; });
    v.querySelectorAll("[data-sel]").forEach(function (s) {
      const fn = function () { st.f[s.dataset.sel] = s.value; if (s.dataset.sel === "q") { clearTimeout(bind._t); bind._t = setTimeout(function () { rerender(); const q = document.querySelector('[data-sel="q"]'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); } else rerender(); };
      s.oninput = s.dataset.sel === "q" ? fn : null; s.onchange = s.dataset.sel === "q" ? null : fn;
    });
    const sw = v.querySelector("#pfSw"); if (sw) sw.onchange = function () { location.href = "?id=" + encodeURIComponent(sw.value); };
    const cl = v.querySelector("[data-clear]"); if (cl) cl.onclick = function () { st.f = {}; rerender(); };
    const bl = v.querySelector("#pfBl"); if (bl) bl.onchange = function () { st.withBacklog = bl.checked; rerender(); };
    if (window.CMTickets) window.CMTickets.bind(v, A, rerender);
    v.querySelectorAll("[data-page]").forEach(function (b) { b.onclick = function () { st.pg = Number(b.dataset.page); rerender(); v.scrollTop = 0; window.scrollTo(0, 0); }; });
    v.querySelectorAll("[data-act]").forEach(function (b) { b.onclick = function () { const a = b.dataset.act; if (a === "import") loadDialog(); else if (a === "newpf") newDialog(); else if (a === "compare") compareDialog(); else if (a === "csv") csv(); else if (a === "pdf") pdfDialog(); else if (a === "brand" && window.CMBrand) window.CMBrand.dialog(A); else if (a === "drawer") A.openDrawer(st.item); }; });
    v.querySelectorAll("[data-svc]").forEach(function (b) { b.onclick = function () { const val = b.dataset.svc || null; A.patch(st.item, { pfSvc: val }).then(function () { A.toast(val ? L("Classified as ", "Classificado como ") + SVC[val].n() : L("Back to project only", "Voltou a ser só projeto")); }); }; });
    const ns = v.querySelector("#pfNoteSave"); if (ns) ns.onclick = function () { A.patch(st.item, { pfNote: (document.getElementById("pfNote").value || "").trim() || null }).then(function () { A.toast(L("Next step saved", "Encaminhamento salvo")); }); };
    /* hover tooltip for bars */
    if (!tip) { tip = document.createElement("div"); tip.className = "pf-tip"; tip.hidden = true; document.body.appendChild(tip); }
    v.querySelectorAll("[data-tip]").forEach(function (el) {
      el.onmouseenter = function () { tip.textContent = el.dataset.tip; tip.hidden = false; };
      el.onmousemove = function (e) { tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, e.clientX + 12) + "px"; tip.style.top = (e.clientY + 14) + "px"; };
      el.onmouseleave = function () { tip.hidden = true; };
    });
  }

  /* ---------- exports ---------- */
  function visible() { const all = projects(); return all.filter(function (p) { return pass(p); }); }
  function csv() {
    const q = function (x) { x = x == null ? "" : String(x); return /[",;\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const rows = [["ID GLPI", L("Project", "Projeto"), L("Island", "Ilha"), L("Unit", "Unidade"), L("Level", "Nível"), L("Situation", "Estado"), L("Progress %", "Avanço %"), L("Start", "Início"), L("Due", "Prazo"), L("Attention", "Atenção"), L("Priority", "Prioridade"), L("Classification", "Classificação"), L("Next step", "Encaminhamento")]];
    visible().forEach(function (p) { rows.push([p.gid || "", p.title, p.island, p.unit, p.level, SIT[p.sit].n(), p.progress, p.start, p.end, p.att ? ATT[p.att].n() : "", p.prio, p.svc ? SVC[p.svc].n() : "", p.it.pfNote || ""]); });
    const blob = new Blob(["﻿" + rows.map(function (r) { return r.map(q).join(";"); }).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "portfolio-" + (S().org || UI("projetos")).replace(/[^\w-]+/g, "-") + "-" + today() + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  /* ---------- A4 PDF (executive one page + one page per island) with optional watermark ---------- */
  const SLOTS_PDF = ["company", "project", "client", "vendor"];
  function pdfDialog(only) {
    useBrand();
    const s = S(), w = s.wm || {}, isl = islands(projects());
    A.modal("<h2>" + IC("export", 18) + " " + L("Executive PDF (A4)", "PDF executivo (A4)") + '</h2><p class="muted small">' + L("The PDF is laid out on A4 pages. In the print window choose “Save as PDF”.", "O PDF é montado em páginas A4. Na janela de impressão, escolha “Salvar como PDF”.") + "</p>" +
      '<form class="pl-form" id="pfPdf"><div class="g2"><label>' + L("Orientation", "Orientação") + '<select name="orient"><option value="landscape"' + (s.orient !== "portrait" ? " selected" : "") + ">" + L("A4 landscape", "A4 paisagem") + '</option><option value="portrait"' + (s.orient === "portrait" ? " selected" : "") + ">" + L("A4 portrait", "A4 retrato") + "</option></select></label>" +
      "<label>" + L("Pages", "Páginas") + '<select name="pages"><option value="all">' + L("Executive one page + each island", "One page executivo + cada ilha") + '</option><option value="macro">' + L("Executive one page only", "Só o one page executivo") + "</option>" + (((A.data().settings || {}).tickets || {}).on ? '<option value="tickets"' + (only === "tickets" ? " selected" : "") + ">" + L("Tickets only", "Só os chamados") + "</option>" : "") + isl.map(function (n) { return '<option value="i:' + esc(n) + '">' + L("Only ", "Só ") + esc(n) + "</option>"; }).join("") + "</select></label></div>" +
      '<label class="chk"><input type="checkbox" name="filt"' + (Object.keys(st.f).some(function (k) { return st.f[k]; }) ? " checked" : "") + "> " + L("Apply the filters in use", "Aplicar os filtros em uso") + "</label>" +
      (BR && BR.c.dark ? '<label class="chk"><input type="checkbox" name="dark"' + (s.pdfDark ? " checked" : "") + "> " + L("Use the theme background (dark) in the PDF", "Usar o fundo do tema (escuro) no PDF") + "</label>" : "") +
      "<h3>" + L("Watermark", "Marca d'água") + '</h3><div class="g2"><label>' + L("Text (optional)", "Texto (opcional)") + '<input name="wmText" maxlength="60" value="' + esc(w.text || "") + '" placeholder="' + L("CONFIDENTIAL", "CONFIDENCIAL") + '"></label>' +
      "<label>" + L("Image / logo (optional, PNG or JPG)", "Imagem / logo (opcional, PNG ou JPG)") + '<input type="file" name="wmImg" accept="image/png,image/jpeg,image/svg+xml"></label></div>' +
      '<div id="wmPrev" class="pf-wmprev">' + (w.img ? '<img src="' + esc(w.img) + '" alt=""><button type="button" class="pl-btn sm" id="wmRm">' + L("Remove image", "Remover imagem") + "</button>" : "") + "</div>" +
      '<div class="g2"><label>' + L("Transparency", "Transparência") + ' <span id="opV">' + Math.round((w.op == null ? 0.12 : w.op) * 100) + '%</span><input type="range" name="op" min="4" max="40" value="' + Math.round((w.op == null ? 0.12 : w.op) * 100) + '"></label>' +
      "<label>" + L("Position", "Posição") + '<select name="pos"><option value="diag"' + (w.pos !== "center" && w.pos !== "tile" ? " selected" : "") + ">" + L("Diagonal, centred", "Diagonal, no centro") + '</option><option value="center"' + (w.pos === "center" ? " selected" : "") + ">" + L("Centred, straight", "No centro, reta") + '</option><option value="tile"' + (w.pos === "tile" ? " selected" : "") + ">" + L("Repeated over the page", "Repetida na página") + "</option></select></label></div>" +
      (A.canEdit() ? '<label class="chk"><input type="checkbox" name="keep" checked> ' + L("Save these choices for the next PDFs of this planning", "Salvar estas escolhas para os próximos PDFs deste planejamento") + "</label>" : "") +
      '<div class="pl-row-end"><button type="button" class="pl-btn" data-close>' + L("Cancel", "Cancelar") + '</button><button class="pl-btn primary" id="pdfGo">' + IC("export", 14) + " " + L("Generate PDF", "Gerar PDF") + "</button></div></form>", function (box, close) {
      const f = box.querySelector("#pfPdf"); let img = w.img || "";
      f.op.oninput = function () { box.querySelector("#opV").textContent = f.op.value + "%"; };
      const rmB = function () { const b = box.querySelector("#wmRm"); if (b) b.onclick = function () { img = ""; box.querySelector("#wmPrev").innerHTML = ""; }; }; rmB();
      f.wmImg.onchange = function () {
        const fl = f.wmImg.files[0]; if (!fl) return;
        if (fl.size > 600 * 1024) { A.toast(L("Image too large (max. 600 KB).", "Imagem grande demais (máx. 600 KB).")); f.wmImg.value = ""; return; }
        const r = new FileReader(); r.onload = function () { img = r.result; box.querySelector("#wmPrev").innerHTML = '<img src="' + esc(img) + '" alt=""><button type="button" class="pl-btn sm" id="wmRm">' + L("Remove image", "Remover imagem") + "</button>"; rmB(); }; r.readAsDataURL(fl);
      };
      f.onsubmit = function (e) {
        e.preventDefault();
        const o = { orient: f.orient.value, pages: f.pages.value, filt: f.filt.checked, dark: !!(f.dark && f.dark.checked), wm: { text: f.wmText.value.trim(), img: img, op: Number(f.op.value) / 100, pos: f.pos.value } };
        if (f.keep && f.keep.checked) { const u = {}; u["settings/portfolio/orient"] = o.orient; u["settings/portfolio/pdfDark"] = o.dark || null; u["settings/portfolio/wm"] = { text: o.wm.text || null, img: img && img.length < 450000 ? img : null, op: o.wm.op, pos: o.wm.pos }; A.db.ref("planning/" + A.ID + "/data").update(u).catch(function () { /* the PDF still works */ }); }
        close(); printPdf(o);
      };
    });
  }
  function pdfHtml(o) {
    useBrand();
    const B = BR || { c: { dark: false }, logos: {} }, D = !!(o.dark && B.c.dark), bc = B.c;
    const T = D ? { bg: bc.card, ink: bc.ink, ink2: bc.ink2, line: bc.line, tile: bc.tile, head: bc.head, hink: bc.headInk, h: bc.ink, zebra: "rgba(255,255,255,.04)" } : { bg: "#ffffff", ink: "#172036", ink2: "#4a5468", line: "#e3e7ef", tile: "#eef3fa", head: (bc.head && !bc.dark ? bc.head : "#16335c"), hink: "#ffffff", h: (bc.head && !bc.dark ? bc.head : "#16335c"), zebra: "#f3f6fa" };
    if (T.hink === "#ffffff" && window.CMBrand) T.hink = window.CMBrand.inkOn(T.head);
    const tc = function (col) { return tcol(col, T.tile); };
    const org = S().org || "", all = projects(), keepF = o.filt, saveI = st.island;
    st.island = null;
    const base = all.filter(function (p) { return !keepF || pass(p); });
    st.island = saveI;
    const isl = islands(base), L4 = o.orient === "portrait";
    const kp = function (list) {
      const cells = [[UI("Total"), list.length, T.ink]].concat(sitsIn(list).map(function (k) { return [SIT[k].n(), count(list, "sit", k), tc(SIT[k].c)]; }), LEVEL_ORDER.map(function (k) { return [LEVEL[k].n(), count(list, "level", k), tc(LEVEL[k].c)]; }));
      return '<div class="kp">' + cells.map(function (c) { return '<div><span style="color:' + c[2] + '">' + esc(c[0]) + '</span><b style="color:' + c[2] + '">' + c[1] + "</b></div>"; }).join("") + "</div>";
    };
    const bar = function (parts, tot) { return '<div class="bar">' + (tot ? parts.filter(function (x) { return x.n; }).map(function (x) { const wd = x.n / tot * 100; return '<span style="width:' + wd + "%;background:" + x.c + ";color:" + x.ink + '">' + (wd >= 5 ? x.n : "") + "</span>"; }).join("") : "") + "</div>"; };
    const leg = function (order, MAP) { return '<div class="leg">' + order.map(function (k) { return '<span><i style="background:' + MAP[k].c + '"></i>' + esc(MAP[k].n()) + "</span>"; }).join("") + "</div>"; };
    const sitsOf = sitsIn;
    const lg = SLOTS_PDF.filter(function (k) { return B.logos[k] && B.logos[k].img; }).map(function (k) { return '<img src="' + esc(B.logos[k].img) + '" alt="' + esc(B.logos[k].label || k) + '">'; }).join("");
    const hd = function (t) { return '<header><div>' + (B.eyebrow ? '<div class="eb">' + esc(B.eyebrow) + "</div>" : "") + "<h1>" + esc(t) + "</h1><p>" + subline().replace(/<[^>]+>/g, "") + "</p></div>" + (lg ? '<div class="lg">' + lg + "</div>" : "") + "</header>"; };
    const pages = [];
    /* tables longer than a page continue on the next one: rows = [{h: html, n: text lines}], room in mm */
    const lines = function (t, cap) { return Math.max(1, Math.ceil(String(t || "").length / cap)); };
    const split = function (rows, first, next, mm, pad) { const out = [[]]; let left = first; rows.forEach(function (x, i) { const h = x.n * mm + pad, need = h + (x.head && rows[i + 1] ? rows[i + 1].n * mm + pad : 0); if (need > left && out[out.length - 1].length) { out.push([]); left = next; } out[out.length - 1].push(x.h); left -= h; }); return out; };
    const CONT = L(" (continued)", " (continuação)");
    const cl = ["done", "cancelled"].filter(function (k) { return count(base, "sit", k); }), CLH = cl.map(function (k) { return SIT[k].n() + "</th><th>"; }).join("");
    if (o.pages === "all" || o.pages === "macro") {
      const maxI = Math.max.apply(null, isl.map(function (n) { return base.filter(function (p) { return p.island === n; }).length; }).concat([1]));
      pages.push(hd((org ? org + " / " : "") + L("Executive portfolio", "Portfólio executivo")) + kp(base) +
        '<div class="two"><section><h2>' + L("By island and situation", "Distribuição por ilha e situação") + "</h2>" + isl.map(function (n) { const sub = base.filter(function (p) { return p.island === n; }); return '<div class="ir"><span>' + esc(n) + '</span><div style="width:' + Math.max(6, sub.length / maxI * 100) + '%">' + bar(sitParts(sub), sub.length) + "</div><b>" + sub.length + "</b></div>"; }).join("") + leg(sitsOf(base), SIT) + "</section>" +
        "<section><h2>" + L("By level", "Distribuição por nível") + "</h2>" + bar(lvlParts(base), base.length) + leg(LEVEL_ORDER, LEVEL) + "</section></div>" +
        "<h2>" + L("Portfolio by island", "Carteira por ilha") + '</h2><table class="' + (L4 ? "dense isl" : "") + '"><thead><tr><th>' + L("Island", "Ilha") + UI("</th><th>Total</th><th>") + SIT.doing.n() + "</th><th>" + L("Blocked", "Bloqueados") + UI("</th><th>Backlog</th><th>") + CLH + L("Strategic", "Estratégicos") + "</th><th>" + L("Tactical", "Táticos") + "</th><th>" + L("Operational", "Operacionais") + "</th><th>" + L("Overdue", "Prazo vencido") + "</th></tr></thead><tbody>" +
        isl.map(function (n) { const x = base.filter(function (p) { return p.island === n; }); return "<tr><td>" + esc(n) + "</td>" + [x.length, count(x, "sit", "doing"), count(x, "sit", "blocked"), count(x, "sit", "backlog")].concat(cl.map(function (k) { return count(x, "sit", k); }), [count(x, "level", UI("Estratégico")), count(x, "level", UI("Tático")), count(x, "level", UI("Operacional")), count(x, "att", "late")]).map(function (v) { return '<td class="n">' + v + "</td>"; }).join("") + "</tr>"; }).join("") + (function (x) { return '<tr class="t"><td>TOTAL</td>' + [x.length, count(x, "sit", "doing"), count(x, "sit", "blocked"), count(x, "sit", "backlog")].concat(cl.map(function (k) { return count(x, "sit", k); }), [count(x, "level", UI("Estratégico")), count(x, "level", UI("Tático")), count(x, "level", UI("Operacional")), count(x, "att", "late")]).map(function (v) { return '<td class="n">' + v + "</td>"; }).join("") + "</tr>"; })(base) + "</tbody></table>" +
        '<p class="ft"><b>' + L("Executive agenda: blockers, deadlines, capacity and decisions.", "Pauta executiva: bloqueios, prazos, capacidade e decisões.") + "</b><br>" + L("Backlog is counted in the indicators; detailed discussion on the following pages.", "Backlog contabilizado nos indicadores; discussão detalhada nas páginas seguintes.") + "</p>");
    }
    if (yearOf() && (o.pages === "all" || o.pages === "macro")) {
      const y = yearOf(), Y = yearStats(base, y), mx = Math.max.apply(null, Y.map(function (z) { return z.done + z.cancelled; }).concat([1]));
      const es = base.filter(function (p) { return p.level === UI("Estratégico"); }), so = { done: 0, doing: 1, blocked: 2, backlog: 3, cancelled: 4 };
      es.sort(function (a, b) { return (so[a.sit] - so[b.sit]) || a.title.localeCompare(b.title); });
      const esH = '<table class="dense"><thead><tr><th>' + L("Project", "Projeto") + " (GLPI)</th><th>" + L("Island", "Ilha") + "</th><th>" + L("Situation", "Estado") + "</th><th>" + L("Progress", "Avanço") + "</th><th>" + L("Due", "Prazo") + "</th></tr></thead><tbody>";
      const esT = L("Results ", "Resultados de ") + y, esP = split(es.map(function (p) { return { n: lines(p.title, L4 ? 58 : 95), h: "<tr><td>" + esc(p.title) + "</td><td>" + esc(p.island) + '</td><td style="color:' + tcol(SIT[p.sit].c, T.bg) + ';font-weight:700;white-space:nowrap">' + esc(SIT[p.sit].n()) + '</td><td class="n">' + p.progress + '%</td><td class="n">' + fmtD(p.end) + "</td></tr>" }; }), L4 ? 155 : 78, L4 ? 225 : 140, 3.5, 1.5);
      pages.push(hd((org ? org + " / " : "") + esT) +
        "<h2>" + L("Projects closed by month", "Projetos encerrados por mês") + '</h2><div class="yc">' + Y.map(function (z, m) { return "<div><b>" + (z.done + z.cancelled || "") + '</b><span>' + ["cancelled", "done"].map(function (k) { return z[k] ? '<i style="height:' + z[k] / mx * 100 + "%;background:" + SIT[k].c + '"></i>' : ""; }).join("") + "</span><em>" + esc(mName(m)) + "</em></div>"; }).join("") + "</div>" + leg(["done", "cancelled"], SIT) +
        '<table class="dense" style="margin-top:3mm"><thead><tr><th>' + L("Indicator", "Indicador") + "</th>" + Y.map(function (z, m) { return "<th>" + esc(mName(m)) + "</th>"; }).join("") + "</tr></thead><tbody>" + yearRows(Y).map(function (q) { return "<tr><td>" + esc(q.n) + "</td>" + q.v.map(function (v) { return '<td class="n">' + (v || "–") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>" +
        (es.length ? "<h2>" + L("Strategic projects · ", "Projetos estratégicos · ") + es.length + "</h2>" + esH + esP[0].join("") + "</tbody></table>" : ""));
      esP.slice(1).forEach(function (c) { pages.push(hd((org ? org + " / " : "") + esT + CONT) + esH + c.join("") + "</tbody></table>"); });
    }
    if (window.CMTickets && ["all", "macro", "tickets"].indexOf(o.pages) >= 0) window.CMTickets.pdf(A, { hd: function (t) { return hd(t); }, portrait: L4, T: T }).forEach(function (x) { pages.push(x); });
    const wantI = o.pages === "all" ? isl : o.pages.indexOf("i:") === 0 ? [o.pages.slice(2)] : [];
    wantI.forEach(function (n) {
      const list = base.filter(function (p) { return p.island === n; }), disc = list.filter(isOpen);
      const lo = { "Estratégico": 0, "Tático": 1, "Operacional": 2 }, so = { doing: 0, blocked: 1, backlog: 2, done: 3, cancelled: 4 };
      disc.sort(function (a, b) { return (lo[a.level] - lo[b.level]) || (so[a.sit] - so[b.sit]) || a.title.localeCompare(b.title); });
      const TH0 = '<table><thead><tr><th>' + L("Project", "Projeto") + " (GLPI)</th><th>" + L("Level", "Nível") + "</th><th>" + L("Situation", "Estado") + "</th><th>" + L("Progress", "Avanço") + "</th><th>" + L("Due", "Prazo") + "</th><th>" + L("Attention", "Atenção") + "</th><th>" + L("Next step", "Encaminhamento") + "</th></tr></thead><tbody>";
      const foot = '<p class="ft">' + L("Next step: record the decision, owner and date. The GLPI state is not the project's health.", "Encaminhamento: registrar decisão, responsável e prazo. Estado cadastrado não equivale à saúde do projeto.") + "</p>";
      const parts = split(disc.map(function (p) { return { n: Math.max(lines(p.title, L4 ? 22 : 58), lines(p.it.pfNote, L4 ? 18 : 30)), h: "<tr><td>" + esc(p.title) + "</td><td>" + esc((LEVEL[p.level] || { n: function () { return p.level; } }).n()) + '</td><td style="color:' + tcol(SIT[p.sit].c, T.bg) + ';font-weight:700;white-space:nowrap">' + esc(SIT[p.sit].n()) + '</td><td class="n">' + p.progress + '%</td><td class="n">' + fmtD(p.end) + '</td><td class="n ' + (p.att ? ATT[p.att].cls : "") + '">' + (p.att ? esc(ATT[p.att].n()) : "") + '</td><td class="nt">' + esc(p.it.pfNote || "") + "</td></tr>" }; }), L4 ? 165 : 98, L4 ? 215 : 138, 3.7, 2.4);
      pages.push(hd((org ? org + " / " : "") + n) + kp(list) +
        '<div class="two"><section><h2>' + L("Situation", "Situação da carteira") + "</h2>" + bar(sitParts(list), list.length) + leg(sitsOf(list), SIT) + "</section><section><h2>" + L("By level", "Distribuição por nível") + "</h2>" + bar(lvlParts(list), list.length) + leg(LEVEL_ORDER, LEVEL) + "</section></div>" +
        "<h2>" + L("Under discussion: ", "Carteira em discussão: ") + disc.length + " | " + L("Overdue: ", "Prazo vencido: ") + count(list, "att", "late") + " | " + L("In progress without a due date: ", "Em execução sem prazo: ") + count(list, "att", "nodate") + "</h2>" +
        TH0 + parts[0].join("") + "</tbody></table>" + (parts.length === 1 ? foot : ""));
      parts.slice(1).forEach(function (c, i) { pages.push(hd((org ? org + " / " : "") + n + CONT) + TH0 + c.join("") + "</tbody></table>" + (i === parts.length - 2 ? foot : "")); });
    });
    /* every project, January to December */
    if (yearOf() && o.pages === "all" && base.length) {
      const y = yearOf(), rows = [], lo = { "Estratégico": 0, "Tático": 1, "Operacional": 2 };
      isl.forEach(function (n) {
        const x = base.filter(function (p) { return p.island === n; }).map(function (p) { return { p: p, s: spanOf(p) }; });
        x.sort(function (a, b) { return (a.s ? 0 : 1) - (b.s ? 0 : 1) || (a.s && b.s ? a.s.a.localeCompare(b.s.a) || a.s.b.localeCompare(b.s.b) : 0) || (lo[a.p.level] - lo[b.p.level]) || a.p.title.localeCompare(b.p.title); });
        rows.push({ n: 1, head: true, h: '<tr class="g"><td colspan="14">' + esc(n) + " · " + x.length + " " + L("projects", "projetos") + "</td></tr>" });
        x.forEach(function (z) { rows.push({ n: lines(z.p.title, L4 ? 40 : 72), h: "<tr><td>" + esc(z.p.title) + '</td><td style="color:' + tcol(SIT[z.p.sit].c, T.bg) + ';font-weight:700;white-space:nowrap">' + esc(SIT[z.p.sit].n()) + "</td>" + yearCells(z.p, y).replace(/ data-tip="[^"]*"/g, "") + "</tr>" }); });
      });
      const th = '<table class="dense yt"><colgroup><col><col style="width:24mm">' + new Array(13).join('<col style="width:' + (L4 ? 7 : 9.5) + 'mm">') + "</colgroup><thead><tr><th>" + L("Project", "Projeto") + " (GLPI)</th><th>" + L("Situation", "Estado") + "</th>" + Array.apply(null, Array(12)).map(function (_, m) { return '<th class="mc">' + esc(mName(m)) + "</th>"; }).join("") + "</tr></thead><tbody>";
      split(rows, L4 ? 232 : 152, L4 ? 232 : 152, 3.5, 1.5).forEach(function (c, i) { pages.push(hd((org ? org + " / " : "") + L("January to December ", "Janeiro a dezembro de ") + y + (i ? CONT : "")) + '<p class="ft" style="margin:0 0 2mm">' + L("✓ completed · × cancelled · ◆ planned due date · colour = current situation", "✓ concluído · × cancelado · ◆ prazo planejado · cor = situação atual") + "</p>" + th + c.join("") + "</tbody></table>"); });
    }
    const W = o.wm || {}, op = W.op == null ? 0.12 : W.op;
    let wm = "";
    if (W.text || W.img) {
      const one = (W.img ? '<img src="' + esc(W.img) + '" alt="">' : "") + (W.text ? "<span>" + esc(W.text) + "</span>" : "");
      wm = W.pos === "tile" ? '<div class="wm tile" style="opacity:' + op + '">' + new Array(L4 ? 13 : 10).join('<div class="t">' + one + "</div>") + "</div>" : '<div class="wm ' + (W.pos === "center" ? "c" : UI("d")) + '" style="opacity:' + op + '">' + one + "</div>";
    }
    const pw = L4 ? 210 : 297, ph = L4 ? 297 : 210;
    const css = "@page{size:A4 " + (L4 ? "portrait" : "landscape") + ";margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;padding:0;background:" + T.bg + ";font-family:Inter,Arial,Helvetica,sans-serif;color:" + T.ink + "}.pg{background:" + T.bg + "}" +
      ".pg{position:relative;width:" + pw + "mm;height:" + ph + "mm;padding:11mm 12mm;overflow:hidden;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}" +
      ".ct{position:relative;z-index:1}header{display:flex;justify-content:space-between;gap:6mm;align-items:flex-start}header .eb{font-size:7pt;font-weight:700;letter-spacing:.4mm;text-transform:uppercase;color:" + T.ink2 + "}header .lg{display:flex;gap:4mm;align-items:center}header .lg img{max-height:11mm;max-width:34mm;object-fit:contain}header h1{margin:0;font-size:20pt;color:" + T.h + "}header p{margin:1mm 0 4mm;font-size:8pt;color:" + T.ink2 + "}h2{font-size:10pt;font-weight:600;color:" + T.h + ";margin:4mm 0 2mm}" +
      ".kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(" + (L4 ? 17 : 20) + "mm,1fr));background:" + T.tile + ";padding:2.5mm 3mm;gap:" + (L4 ? 1 : 2) + "mm}.isl th,.isl td{padding-left:1mm!important;padding-right:1mm!important}.isl th{font-size:7.5pt}.kp span{display:block;white-space:nowrap;font-size:" + (L4 ? 7.5 : 8) + "pt;font-weight:700}.kp b{font-size:" + (L4 ? "15" : "18") + "pt}" +
      ".two{display:grid;grid-template-columns:" + (L4 ? "1fr" : "1.1fr 1fr") + ";gap:" + (L4 ? "0" : "8mm") + "}.bar{display:flex;gap:.5mm;height:5mm}.bar span{display:flex;align-items:center;justify-content:center;font-size:7pt;font-weight:600}" +
      ".ir{display:grid;grid-template-columns:30mm 1fr 8mm;align-items:center;gap:2mm;margin:1.2mm 0;font-size:8.5pt}.ir>div{min-width:0}.ir b{text-align:right}.leg{display:flex;flex-wrap:wrap;gap:1mm 5mm;font-size:8pt;color:" + T.ink2 + ";margin-top:2mm}.leg i{display:inline-block;width:2.5mm;height:2.5mm;margin-right:1.2mm;vertical-align:-.3mm}" +
      "table{width:100%;border-collapse:collapse;font-size:8.5pt;line-height:1.2}th{background:" + T.head + ";color:" + T.hink + ";text-align:left;padding:1.4mm 2mm;font-weight:600}td{padding:1.2mm 2mm;border-bottom:.2mm solid " + T.line + ";vertical-align:top}tbody tr:nth-child(even) td{background:" + T.zebra + "}td.n{white-space:nowrap}td.nt{max-width:55mm;color:" + T.ink2 + "}td.bad{color:" + tcol(SIT.blocked.c, T.bg) + "}td.warn{color:" + tcol(SIT.backlog.c, T.bg) + "}" +
      "table.dense{font-size:8pt}table.dense td,table.dense th{padding:.7mm 1.5mm}.yt{table-layout:fixed}.yt .mc{text-align:center;padding-left:.3mm!important;padding-right:.3mm!important}.yt i{display:block;height:3.2mm;line-height:3.2mm;font-style:normal;font-size:7pt;font-weight:700;border-radius:.6mm}.yt .nod{text-align:center;color:" + T.ink2 + "}.yt tr.g td{background:" + T.tile + "!important;font-weight:700;color:" + T.h + "}tr.t td{font-weight:700;border-top:.4mm solid " + T.h + "}.ft{font-size:8pt;color:" + T.ink2 + ";margin-top:3mm}.ft b{color:" + T.h + ";font-size:8pt}" +
      ".yc{display:grid;grid-template-columns:repeat(12,1fr);gap:3mm;height:29mm}.yc div{display:grid;grid-template-rows:auto 1fr auto;text-align:center;font-size:8pt;min-height:0}.yc span{display:flex;flex-direction:column;justify-content:flex-end;gap:.4mm;min-height:0;border-bottom:.2mm solid " + T.line + "}.yc i{display:block}.yc em{font-style:normal;color:" + T.ink2 + "}" +
      ".wm{position:absolute;inset:0;z-index:2;pointer-events:none;display:flex;align-items:center;justify-content:center}.wm img{max-width:55%;max-height:45%;object-fit:contain}.wm span{font-size:" + (L4 ? "46" : "60") + "pt;font-weight:800;color:" + T.h + ";letter-spacing:2mm;white-space:nowrap;text-transform:uppercase}" +
      ".wm.d,.wm.c{flex-direction:column;gap:6mm}.wm.d{transform:rotate(-30deg)}.wm.tile{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(" + (L4 ? 4 : 3) + ",1fr);transform:rotate(-24deg) scale(1.3)}.wm.tile .t{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm}.wm.tile img{max-width:30mm;max-height:18mm}.wm.tile span{font-size:16pt;letter-spacing:.6mm}" +
      ".pn{position:absolute;right:12mm;bottom:6mm;font-size:6.5pt;color:#8a94a6;z-index:1}@media screen{body{background:#e9edf4}.pg{margin:8mm auto;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.15)}}";
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + esc((org ? org + " – " : "") + L("Executive portfolio", "Portfólio executivo") + " – " + fmtLong(S().ref || today())) + "</title><style>" + css + "</style></head><body>" +
      pages.map(function (h, i) { return '<div class="pg"><div class="ct">' + h + "</div>" + wm + '<div class="pn">' + (i + 1) + " / " + pages.length + "</div></div>"; }).join("") + "</body></html>";
  }
  function printPdf(o) {
    const html = pdfHtml(o);
    let fr = document.getElementById("pfPrintFrame"); if (fr) fr.remove();
    fr = document.createElement("iframe"); fr.id = "pfPrintFrame"; fr.setAttribute("aria-hidden", "true");
    fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.appendChild(fr);
    const d = fr.contentWindow.document; d.open(); d.write(html); d.close();
    const go = function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { A.fail(e); } };
    const imgs = Array.prototype.slice.call(d.images || []);
    Promise.all(imgs.map(function (im) { return im.complete ? 1 : new Promise(function (r) { im.onload = im.onerror = r; }); })).then(function () { setTimeout(go, 150); });
  }

  /* ---------- GLPI import ---------- */
  function norm(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); }
  function pick(row, names) { const ks = Object.keys(row); for (let i = 0; i < names.length; i++) { const k = ks.find(function (x) { return norm(x).replace(/^plug-?ins - projeto - /, "") === norm(names[i]); }); /* GLPI prefixes the plugin's own columns */ if (k != null && row[k] !== "" && row[k] != null) return row[k]; } return ""; }
  function toISO(v) {
    if (v == null || v === "") return "";
    if (typeof v === "number") { if (v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10); return ""; }
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    const s = String(v).trim();
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[1] + "-" + m[2] + "-" + m[3];
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m) { const y = m[3].length === 2 ? "20" + m[3] : m[3]; return y + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2); }
    m = s.match(/^(\d{2})-(\d{2})-(\d{4})/); if (m) return m[3] + "-" + m[2] + "-" + m[1]; /* GLPI: dd-mm-yyyy hh:mm */
    return "";
  }
  function pct(v) { if (v === "" || v == null) return 0; let n = typeof v === "number" ? v : parseFloat(String(v).replace("%", "").replace(",", ".")); if (isNaN(n)) return 0; if (n <= 1 && !/%/.test(String(v))) n = n * 100; return Math.max(0, Math.min(100, Math.round(n))); }
  function levelOf(v) { const n = norm(v); return n.indexOf("estrat") === 0 ? UI("Estratégico") : n.indexOf("tat") === 0 ? UI("Tático") : UI("Operacional"); }
  function sitFromState(v) { const n = norm(v); if (/bloq|block|pend|suspen/.test(n)) return "blocked"; if (/backlog|novo|aguard|planej/.test(n)) return "backlog"; if (/cancel/.test(n)) return "cancelled"; if (/conclu|fechad|finaliz|encerr/.test(n)) return "done"; return "doing"; }
  /* columns of the export: k = field, n = accepted headers (the plugin prefix is ignored), t = kind of value */
  const FIELDS = [
    { k: "title", req: 1, l: function () { return L("Project name", "Nome do projeto"); }, n: [UI("Nome"), "Name", UI("Projeto")] },
    { k: "id", l: function () { return L("ID (if not in the name)", "ID (se não estiver no nome)"); }, n: ["ID"] },
    { k: "state", req: 1, l: function () { return L("Status", "Status"); }, n: [UI("Estado"), UI("Status"), "State"] },
    { k: "progress", t: "pct", l: function () { return L("Progress", "Avanço"); }, n: ["Percentual finalizado", UI("Avanço"), "% concluído", "Percent done"] },
    { k: "level", l: function () { return L("Level", "Nível"); }, n: [UI("Nível"), "Nivel", "Level"] },
    { k: "group", l: function () { return L("Manager group", "Grupo gerente"); }, n: [UI("Grupo gerente"), UI("Grupo"), "Manager group"] },
    { k: "island", l: function () { return L("Island", "Ilha"); }, n: [UI("Ilha")] },
    { k: "unit", l: function () { return L("Unit", "Unidade"); }, n: ["Localização", "Localizacao", "Location", UI("Unidade")] },
    { k: "prio", l: function () { return L("Priority", "Prioridade"); }, n: [UI("Prioridade"), "Priority"] },
    { k: "gtype", l: function () { return L("Type", "Tipo"); }, n: [UI("Tipo"), "Type"] },
    { k: "start", t: "date", l: function () { return L("Planned start", "Início planejado"); }, n: ["Data planejada para começo", "Data planejada para comeco", UI("Início planejado"), "Planned start"] },
    { k: "end", t: "date", l: function () { return L("Planned end", "Fim planejado"); }, n: ["Data planejada para fim", UI("Fim planejado"), "Planned end"] },
    { k: "realStart", t: "date", l: function () { return L("Actual start", "Início real"); }, n: ["Data real do começo", "Data real do comeco", UI("Início real")] },
    { k: "realEnd", t: "date", l: function () { return L("Actual end", "Fim real"); }, n: ["Data real de fim", UI("Fim real")] },
    { k: "created", t: "date", l: function () { return L("Creation date", "Data de criação"); }, n: ["Data de criação", "Data de criacao", "Creation date"] },
    { k: "upd", t: "date", l: function () { return L("Last update", "Última atualização"); }, n: [UI("Última atualização")] },
    { k: "resp", l: function () { return L("Customer owner", "Responsável do cliente"); }, n: [UI("Responsável Cliente")] },
    { k: "approach", l: function () { return L("Approach", "Abordagem"); }, n: [UI("Abordagem"), "Approach"] },
    { k: "imp", l: function () { return L("Important", "Importante"); }, n: ["Importante"] },
    { k: "urg", l: function () { return L("Urgent", "Urgente"); }, n: ["Urgente"] },
    { k: "note", l: function () { return L("Next step", "Encaminhamento"); }, n: [UI("Encaminhamento")] }
  ];
  function headersOf(rows) { const o = {}; rows.forEach(function (r) { Object.keys(r).forEach(function (k) { if (k) o[k] = 1; }); }); return Object.keys(o); }
  function guessCols(heads, saved) {
    const c = {}, used = {};
    FIELDS.forEach(function (f) {
      let h = saved && saved[f.k] && heads.indexOf(saved[f.k]) >= 0 ? saved[f.k] : "";
      for (let i = 0; !h && i < f.n.length; i++) h = heads.find(function (x) { return !used[x] && norm(x).replace(/^plug-?ins - projeto - /, "") === norm(f.n[i]); }) || "";
      c[f.k] = h; if (h) used[h] = 1;
    });
    return c;
  }
  function knownState(v) { return /process|andament|execu|progress|doing|bloq|block|pend|suspen|backlog|novo|aguard|planej|cancel|conclu|fechad|finaliz|encerr|done|closed/.test(norm(v)); }
  function rowSit(r) { return r.sit || sitFromState(r.state); }
  /* cols = {field: header} and states = {value: situation | "skip"} come from the review screen; without them the columns are recognised by name */
  function parse(rows, map, cols, states) {
    const out = [], skipped = [], badDates = [];
    cols = cols || guessCols(headersOf(rows));
    rows.forEach(function (r) {
      const g = function (k) { const v = cols[k] ? r[cols[k]] : ""; return v == null ? "" : v; }, tx = function (k) { return String(g(k)).trim(); };
      const name = tx("title"); if (!name) return;
      const m = name.match(/\((\d+)\)\s*$/), id = m ? m[1] : tx("id");
      if (!id) { skipped.push(name); return; }
      const dt = function (k) { const v = g(k), d = toISO(v); if (v !== "" && !d) badDates.push(name); return d; };
      const group = tx("group"), state = tx("state"), sit = states && states[state] ? states[state] : sitFromState(state);
      if (sit === "skip") return;
      out.push({ id: id, title: name, group: group, island: map[group] || tx("island") || UNMAPPED, unit: tx("unit"), prio: tx("prio"), state: state, sit: sit, gtype: tx("gtype"), progress: pct(g("progress")),
        start: dt("start"), end: dt("end"), realStart: dt("realStart"), realEnd: dt("realEnd"), level: levelOf(g("level")), approach: tx("approach"), resp: tx("resp"), upd: dt("upd"), created: dt("created"), imp: tx("imp"), urg: tx("urg"), note: tx("note") });
    });
    return { rows: out, skipped: skipped, badDates: badDates };
  }
  /* results of one year: the projects created in it. Files without the creation date: every open project plus what was closed in that year */
  function inYear(r, y) { if (r.created) return r.created.slice(0, 4) === String(y); const s = rowSit(r); return (s !== "done" && s !== "cancelled") || (r.realEnd || r.upd || "").slice(0, 4) === String(y); }
  const PF_STATUSES = function () { return [{ id: "backlog", name: UI("Backlog"), cat: "todo" }, { id: "doing", name: L("In progress", "Em andamento"), cat: "doing" }, { id: "blocked", name: L("Blocked", "Bloqueado"), cat: "doing" }, { id: "done", name: L("Done", "Concluído"), cat: "done" }, CANC()]; };
  const CANC = function () { return { id: "cancelled", name: L("Cancelled", "Cancelado"), cat: "done" }; };
  /* writes everything in one multi-path update; keeps pfSvc / pfNote that people typed in the platform */
  function apply(parsed, meta) {
    const D = A.data(), items = D.items || {}, s = D.settings || {}, u = {}, now = Date.now();
    const byGid = {}; Object.keys(items).forEach(function (k) { const it = items[k]; if (it.pf && it.pf.id) byGid[it.pf.id] = k; });
    const epics = {}; Object.keys(items).forEach(function (k) { if (items[k].pfIsland) epics[items[k].pfIsland] = k; });
    const ss = s.statuses || [], has = function (id) { return ss.some(function (x) { return x.id === id; }); };
    if (!(has("backlog") && has("doing") && has("blocked") && has("done"))) u["settings/statuses"] = PF_STATUSES();
    else if (!has("cancelled") && parsed.rows.some(function (r) { return rowSit(r) === "cancelled"; })) u["settings/statuses"] = ss.concat([CANC()]);
    const doneAt = function (r) { return rowSit(r) === "done" && r.realEnd ? Date.parse(r.realEnd + "T12:00:00Z") : null; };
    const stId = function (sit) { return sit; };
    const order = (s.portfolio && s.portfolio.order) || DEFAULT_ORDER.slice();
    parsed.rows.forEach(function (r) { if (order.indexOf(r.island) < 0) order.push(r.island); });
    const needEpics = order.filter(function (n) { return !epics[n] && parsed.rows.some(function (r) { return r.island === n; }); });
    const newItems = parsed.rows.filter(function (r) { return !byGid[r.id]; });
    const n = needEpics.length + newItems.length;
    return A.db.ref("planning/" + A.ID + "/data/settings/seq").transaction(function (x) { return (x || 0) + n; }).then(function (res) {
      let seq = res.snapshot.val() - n; const pre = s.prefix || "PLN";
      needEpics.forEach(function (name) { const id = A.db.ref().push().key; epics[name] = id; u["items/" + id] = { type: "epic", title: name, pfIsland: name, status: "doing", order: 1000 * (order.indexOf(name) + 1), created: now, by: A.me.email, key: pre + "-" + (++seq) }; });
      let created = 0, updated = 0;
      parsed.rows.forEach(function (r, i) {
        const pf = { id: r.id, unit: r.unit, prio: r.prio, gtype: r.gtype, group: r.group, level: r.level, approach: r.approach, imp: r.imp, urg: r.urg, island: r.island, state: r.state, realStart: r.realStart || null, realEnd: r.realEnd || null, resp: r.resp, at: now };
        Object.keys(pf).forEach(function (k) { if (pf[k] === "" || pf[k] == null) delete pf[k]; });
        const k = byGid[r.id];
        if (k) {
          const p = "items/" + k + "/";
          u[p + "title"] = r.title; u[p + "status"] = stId(rowSit(r)); u[p + "progress"] = r.progress; u[p + "start"] = r.start || null; u[p + "end"] = r.end || null; u[p + "parent"] = epics[r.island]; u[p + "pf"] = pf; if (doneAt(r)) u[p + "doneAt"] = doneAt(r);
          if (r.note && !items[k].pfNote) u[p + "pfNote"] = r.note;
          updated++;
        } else {
          const id = A.db.ref().push().key, it = { type: "task", title: r.title, status: stId(rowSit(r)), progress: r.progress, parent: epics[r.island], order: 10000 + i, created: now, by: A.me.email, key: pre + "-" + (++seq), pf: pf };
          if (r.start) it.start = r.start; if (r.end) it.end = r.end; if (r.note) it.pfNote = r.note; if (doneAt(r)) it.doneAt = doneAt(r);
          u["items/" + id] = it; created++;
        }
      });
      const P = Object.assign({}, s.portfolio || {}, { on: true, org: meta.org || (s.portfolio || {}).org || "", source: "GLPI", ref: meta.ref || today(), map: meta.map, order: order, at: now, by: A.me.email, file: meta.file || "" }); if (meta.cols) P.cols = meta.cols; if (meta.states) P.states = meta.states; if (meta.year !== undefined) P.year = meta.year || null;
      u["settings/portfolio"] = P;
      return A.db.ref("planning/" + A.ID + "/data").update(u).then(function () { return { created: created, updated: updated, epics: needEpics.length, missing: Object.keys(byGid).filter(function (g) { return !parsed.rows.some(function (r) { return r.id === g; }); }).length }; });
    });
  }
  function readFile(file) {
    if (/\.csv$/i.test(file.name)) return file.text().then(function (t) { return { base: csvRows(t), cfg: null }; });
    const lib = window.XLSXLite ? Promise.resolve(window.XLSXLite) : new Promise(function (res, rej) { const sc = document.createElement("script"); sc.src = "../assets/js/xlsx-lite.js"; sc.onload = function () { res(window.XLSXLite); }; sc.onerror = function () { rej(new Error(L("Could not load the Excel reader", "Não foi possível carregar o leitor de Excel"))); }; document.head.appendChild(sc); });
    return lib.then(function (X) { return file.arrayBuffer().then(X.read); }).then(function (wb) {
      const name = wb.SheetNames.find(function (n) { return /glpi|base|projet/i.test(n); }) || wb.SheetNames.find(function (n) { return wb.rows(n).some(function (r) { return UI("Nome") in r || "Name" in r; }); }) || wb.SheetNames[0];
      const cfgN = wb.SheetNames.find(function (n) { return /config/i.test(n); });
      let cfg = null; if (cfgN) { cfg = {}; wb.rows(cfgN).forEach(function (r) { const g = pick(r, [UI("Grupo gerente")]), i = pick(r, [UI("Ilha")]); if (g && i) cfg[String(g).trim()] = String(i).trim(); }); }
      let ref = ""; if (cfgN) wb.rows(cfgN).forEach(function (r) { const d = pick(r, ["Data de referência", "Data de referencia"]); if (d && !ref) ref = toISO(d); });
      return { base: wb.rows(name), cfg: cfg, ref: ref };
    });
  }
  function csvRows(t) {
    const lines = t.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean); if (!lines.length) return [];
    const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ";" : ",";
    const split = function (l) { const o = []; let cur = "", q = false; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === sep) { o.push(cur); cur = ""; } else cur += c; } o.push(cur); return o; };
    const h = split(lines[0]); return lines.slice(1).map(function (l) { const v = split(l), r = {}; h.forEach(function (k, i) { r[k.trim()] = (v[i] || "").trim(); }); return r; });
  }
  /* import in four steps, with a review before anything is written: file → columns → statuses and islands → review */
  /* both GLPI files at once: each one goes through its own review, projects first */
  function loadDialog() {
    const tk = window.CMTickets && A.ws().canCreate, n = projects().length, t = tk && window.CMTickets.has(A) ? A.data().settings.tickets : null;
    const now = function (x) { return '<small class="muted">' + (x ? L("Loaded now: ", "Carregados agora: ") + x : L("Nothing loaded yet", "Nada carregado ainda")) + "</small>"; };
    A.modal("<h2>" + IC("upload", 18) + " " + L("Load projects and tickets", "Carregar projetos e chamados") + '</h2><p class="muted small">' + L("Choose one or both GLPI files (.xlsx or .csv). You review each one before anything is saved.", "Escolha um ou os dois arquivos do GLPI (.xlsx ou .csv). Você revisa cada um antes de gravar.") + '</p><form class="pl-form" id="pfLoad"><label>1. ' + L("Projects file", "Arquivo de projetos") + '<input type="file" name="p" accept=".xlsx,.csv">' + now(n) + "</label>" +
      (tk ? "<label>2. " + L("Tickets file", "Arquivo de chamados") + '<input type="file" name="t" accept=".xlsx,.csv">' + now(t ? Number(t.n).toLocaleString(window.MB_LOCALE || "pt-BR") : 0) + "</label>" : '<p class="muted small">' + L("The owner of the workspace loads the tickets.", "Quem carrega os chamados é o dono do workspace.") + "</p>") +
      '<div class="pl-row-end"><button type="button" class="pl-btn" data-close>' + L("Cancel", "Cancelar") + '</button><button class="pl-btn primary" id="pfLoadGo" disabled>' + L("Next", "Avançar") + "</button></div></form>", function (box, close) {
      const f = box.querySelector("#pfLoad"), go = box.querySelector("#pfLoadGo"), P = function () { return f.p.files[0]; }, T = function () { return f.t && f.t.files[0]; };
      f.onchange = function () { go.disabled = !(P() || T()); };
      f.onsubmit = function (e) { e.preventDefault(); const p = P(), q = T(); if (!p && !q) return; close(); const second = q ? function () { window.CMTickets.importDialog(A, q); } : null; if (p) importDialog(p, second); else second(); };
    });
  }
  function importDialog(preset, after) {
    const s = S(), KEEP = L("(not imported)", "(não importar)");
    const STEPS = [L("File", "Arquivo"), L("Columns", "Colunas"), L("Status and islands", "Status e ilhas"), L("Review", "Revisão")];
    A.modal("<h2>" + IC("upload", 18) + " " + L("Import the GLPI project export", "Importar a exportação de projetos do GLPI") + '</h2><ol class="pf-steps" id="pfSteps"></ol>' +
      '<form class="pl-form" id="pfImp"><div id="pfS0"><p class="muted small">' + L("Choose the file. You will review the columns, the statuses and the result before importing; nothing is saved until you confirm.", "Escolha o arquivo. Você revisa as colunas, os status e o resultado antes de importar; nada é gravado até confirmar.") + '</p><div class="g2"><label>' + L("Organisation", "Organização") + '<input name="org" value="' + esc(s.org || "") + '" placeholder="FUABC"></label><label>' + L("Reference date", "Data-base") + '<input type="date" name="ref" value="' + esc(today()) + '"></label></div>' +
      "<label>" + L("Results year (optional): projects created in the year, with the January to December view", "Ano dos resultados (opcional): projetos criados no ano, com a visão de janeiro a dezembro") + '<input type="number" name="year" min="2000" max="2100" step="1" value="' + esc(s.year || "") + '" placeholder="' + new Date().getFullYear() + '"></label>' +
      "<label>" + L("File (.xlsx or .csv)", "Arquivo (.xlsx ou .csv)") + '<input type="file" name="file" accept=".xlsx,.csv"></label><div id="pfFile"></div></div><div id="pfPrev"></div>' +
      '<div class="pl-row-end"><button type="button" class="pl-btn" data-close>' + L("Cancel", "Cancelar") + '</button><button type="button" class="pl-btn" id="pfBack" hidden>' + L("Back", "Voltar") + '</button><button class="pl-btn primary" id="pfGo" disabled>' + L("Next", "Avançar") + "</button></div></form>", function (box, close) {
      const f = box.querySelector("#pfImp"), prev = box.querySelector("#pfPrev"), go = box.querySelector("#pfGo"), back = box.querySelector("#pfBack"), fi = box.querySelector("#pfFile");
      const card = box.querySelector(".pl-card"); if (card) card.classList.add("pf-impcard");
      box.onclick = null; /* a click outside must not throw the review away */
      let step = 0, raw = null, heads = [], cols = {}, states = {}, map = Object.assign({}, DEFAULT_MAP, s.map || {}), file = "", parsed = null, saving = false;
      const saved = {}; (s.states || []).forEach(function (x) { saved[x.n] = x.s; });
      const val = function (v) { return v instanceof Date ? v.toISOString().slice(0, 10) : String(v == null ? "" : v).replace(/<br\s*\/?>/gi, " ").trim(); };
      const sample = function (h) { const o = []; for (let i = 0; h && i < raw.length && o.length < 3; i++) { const v = val(raw[i][h]); if (v && o.indexOf(v) < 0) o.push(v); } return o.map(function (x) { return x.length > 44 ? x.slice(0, 43) + "…" : x; }).join(" · "); };
      function counts(h) { const o = {}; raw.forEach(function (x) { if (!val(x[cols.title])) return; const v = val(x[h]); o[v] = (o[v] || 0) + 1; }); return o; }
      function fill() { const c = counts(cols.state), o = {}; Object.keys(c).forEach(function (v) { o[v] = states[v] || saved[v] || (knownState(v) ? sitFromState(v) : ""); }); states = o; }
      function ok() { return step === 0 ? !!(raw && raw.length) : step === 1 ? FIELDS.every(function (x) { return !x.req || cols[x.k]; }) : step === 2 ? Object.keys(states).every(function (v) { return states[v]; }) : !!(parsed && parsed.rows.length && !parsed.dup); }
      function warn(t) { return '<p class="pf-warn">' + IC("alert", 14) + " " + t + "</p>"; }
      function draw() {
        box.querySelector("#pfSteps").innerHTML = STEPS.map(function (n, i) { return '<li class="' + (i === step ? "on" : i < step ? "ok" : "") + '"' + (i === step ? ' aria-current="step"' : "") + "><b>" + (i < step ? "✓" : i + 1) + "</b> " + esc(n) + "</li>"; }).join("");
        box.querySelector("#pfS0").hidden = step !== 0; back.hidden = step === 0; prev.innerHTML = step ? [null, drawCols, drawStates, drawReview][step]() : "";
        go.textContent = step === 3 ? L("Confirm import", "Confirmar importação") : L("Next", "Avançar"); go.disabled = !ok();
        prev.querySelectorAll("[data-col]").forEach(function (x) { x.onchange = function () { cols[x.dataset.col] = x.value; draw(); const n = prev.querySelector('[data-col="' + x.dataset.col + '"]'); if (n) n.focus(); }; });
        const vs = Object.keys(states); prev.querySelectorAll("[data-st]").forEach(function (x) { x.onchange = function () { states[vs[+x.dataset.st]] = x.value; go.disabled = !ok(); x.closest("tr").classList.toggle("miss", !x.value); }; });
        prev.querySelectorAll("[data-g]").forEach(function (x) { x.oninput = function () { map[x.dataset.g] = x.value.trim() || UNMAPPED; }; });
        if (card) card.scrollTop = 0;
      }
      function drawCols() {
        const un = heads.filter(function (h) { return !FIELDS.some(function (x) { return cols[x.k] === h; }); }), twice = heads.filter(function (h) { return FIELDS.filter(function (x) { return cols[x.k] === h; }).length > 1; });
        return '<p class="muted small">' + L("Check which column of the file fills each field. The examples come from your file.", "Confira qual coluna do arquivo preenche cada campo. Os exemplos vêm do seu arquivo.") + "</p>" + (twice.length ? warn(L("Used in more than one field: ", "Usada em mais de um campo: ") + esc(twice.join(", "))) : "") +
          '<div class="pf-rev"><table class="rp-t"><thead><tr><th>' + L("Field", "Campo") + "</th><th>" + L("Column in the file", "Coluna do arquivo") + "</th><th>" + L("Examples", "Exemplos") + "</th></tr></thead><tbody>" + FIELDS.map(function (x) {
            return '<tr class="' + (x.req && !cols[x.k] ? "miss" : "") + '"><td><b>' + esc(x.l()) + "</b>" + (x.req ? " *" : "") + '</td><td><select data-col="' + x.k + '" aria-label="' + esc(x.l()) + '"><option value="">' + KEEP + "</option>" + heads.map(function (h) { return '<option value="' + esc(h) + '"' + (cols[x.k] === h ? " selected" : "") + ">" + esc(h) + "</option>"; }).join("") + '</select></td><td class="ex">' + esc(sample(cols[x.k])) + "</td></tr>";
          }).join("") + "</tbody></table></div>" + (un.length ? '<p class="muted small">' + L("Columns that will not be imported: ", "Colunas que não serão importadas: ") + esc(un.join(", ")) + "</p>" : "");
      }
      function drawStates() {
        const c = counts(cols.state), gs = cols.group ? counts(cols.group) : {};
        return '<p class="muted small">' + L("Choose how each status of the file appears in the portfolio.", "Escolha como cada status do arquivo aparece no portfólio.") + '</p><div class="pf-rev"><table class="rp-t"><thead><tr><th>' + L("Status in the file", "Status no arquivo") + "</th><th>" + L("Projects", "Projetos") + "</th><th>" + L("Appears as", "Aparece como") + "</th></tr></thead><tbody>" + Object.keys(states).map(function (v, i) {
          return '<tr class="' + (states[v] ? "" : "miss") + '"><td><b>' + esc(v || L("(empty)", "(vazio)")) + '</b></td><td class="num">' + (c[v] || 0) + '</td><td><select data-st="' + i + '" aria-label="' + esc(v) + '"><option value="">' + L("Choose…", "Escolha…") + "</option>" + SIT_ORDER.map(function (k) { return '<option value="' + k + '"' + (states[v] === k ? " selected" : "") + ">" + esc(SIT[k].n()) + "</option>"; }).join("") + '<option value="skip"' + (states[v] === "skip" ? " selected" : "") + ">" + L("Do not import", "Não importar") + "</option></select></td></tr>";
        }).join("") + "</tbody></table>" + (cols.group ? '<h3 class="mt">' + L("Islands", "Ilhas") + '</h3><table class="rp-t"><thead><tr><th>' + L("Manager group", "Grupo gerente") + "</th><th>" + L("Projects", "Projetos") + "</th><th>" + L("Island", "Ilha") + "</th></tr></thead><tbody>" + Object.keys(gs).filter(Boolean).sort().map(function (g) { return "<tr><td>" + esc(g) + '</td><td class="num">' + gs[g] + '</td><td><input data-g="' + esc(g) + '" aria-label="' + esc(g) + '" value="' + esc(!map[g] || map[g] === UNMAPPED ? "" : map[g]) + '" placeholder="' + UNMAPPED + '"></td></tr>'; }).join("") + "</tbody></table>" : "") + "</div>";
      }
      function drawReview() {
        const yr = Number(f.year.value) || 0, all = parse(raw, map, cols, states), rows = yr ? all.rows.filter(function (x) { return inYear(x, yr); }) : all.rows;
        const seen = {}, dup = []; rows.forEach(function (x) { if (seen[x.id]) dup.push(x.id); seen[x.id] = 1; });
        parsed = { rows: rows, skipped: all.skipped, dup: dup.length };
        const ex = {}, D = A.data().items || {}; Object.keys(D).forEach(function (k) { if (D[k].pf && D[k].pf.id) ex[D[k].pf.id] = D[k]; });
        const up = rows.filter(function (x) { return ex[x.id]; }), ch = up.filter(function (x) { return ex[x.id].status !== x.sit; }).length, n = function (k, v) { return rows.filter(function (x) { return x[k] === v; }).length; };
        const isl = {}; rows.forEach(function (x) { isl[x.island] = (isl[x.island] || 0) + 1; });
        const row = function (a, b) { return "<div><span>" + a + "</span><b>" + b + "</b></div>"; };
        return '<div class="pf-prev"><p><b>' + rows.length + "</b> " + L("projects", "projetos") + " · <b>" + (rows.length - up.length) + "</b> " + L("new", "novos") + " · <b>" + up.length + "</b> " + L("to update", "para atualizar") + (ch ? " (" + ch + " " + L("change status", "mudam de status") + ")" : "") + (yr && all.rows.length > rows.length ? " · " + (all.rows.length - rows.length) + " " + L("of other years (left out)", "de outros anos (fora)") : "") + "</p>" +
          '<div class="pf-kv">' + SIT_ORDER.map(function (k) { return row(esc(SIT[k].n()), n("sit", k)); }).join("") + LEVEL_ORDER.map(function (k) { return row(esc(LEVEL[k].n()), n("level", k)); }).join("") + "</div>" +
          '<p class="muted small">' + Object.keys(isl).map(function (k) { return esc(k) + ": " + isl[k]; }).join(" · ") + "</p>" +
          (all.skipped.length ? warn(all.skipped.length + " " + L("without an ID (ignored)", "sem ID (ignorados)") + ": " + esc(all.skipped.slice(0, 3).join("; ")) + (all.skipped.length > 3 ? "…" : "")) : "") + (dup.length ? warn(L("Repeated IDs in the file (fix the file or the ID column): ", "IDs repetidos no arquivo (corrija o arquivo ou a coluna de ID): ") + esc(dup.slice(0, 8).join(", "))) : "") + (all.badDates.length ? warn(all.badDates.length + " " + L("dates were not recognised and will be empty", "datas não reconhecidas ficarão vazias")) : "") + (isl[UNMAPPED] ? warn(isl[UNMAPPED] + " " + L("projects without an island", "projetos sem ilha")) : "") +
          '</div><h3 class="mt">' + L("How the projects will look", "Como os projetos vão ficar") + '</h3><div class="pf-rev tall"><table class="rp-t"><thead><tr><th>' + L("Project", "Projeto") + "</th><th>" + L("Island", "Ilha") + "</th><th>" + L("Level", "Nível") + "</th><th>" + L("Status", "Status") + "</th><th>" + L("Progress", "Avanço") + "</th><th>" + L("Start", "Início") + "</th><th>" + L("Due", "Prazo") + "</th><th>" + L("Actual end", "Fim real") + "</th></tr></thead><tbody>" + rows.map(function (x) { return '<tr><td class="nm">' + esc(x.title) + "</td><td>" + esc(x.island) + "</td><td>" + esc((LEVEL[x.level] || { n: function () { return x.level; } }).n()) + "</td><td>" + sitCell(x.sit) + '</td><td class="num">' + x.progress + '%</td><td class="num">' + fmtD(x.realStart || x.start) + '</td><td class="num">' + fmtD(x.end) + '</td><td class="num">' + fmtD(x.realEnd) + "</td></tr>"; }).join("") + "</tbody></table></div>";
      }
      f.file.onchange = function () {
        const fl = f.file.files[0]; raw = null; go.disabled = true; if (!fl) return; file = fl.name; fi.innerHTML = '<p class="muted small">' + L("Reading…", "Lendo…") + "</p>";
        readFile(fl).then(function (r) {
          if (f.file.files[0] !== fl) return;
          if (r.cfg) map = Object.assign(map, r.cfg); if (r.ref) f.ref.value = r.ref;
          if (headersOf(r.base).some(function (h) { return norm(h) === "numero do chamado"; })) throw new Error(L("This is the tickets file. Choose the projects file here.", "Este é o arquivo de chamados. Escolha aqui o de projetos."));
          raw = r.base; heads = headersOf(raw); cols = guessCols(heads, s.cols); states = {};
          fi.innerHTML = raw.length ? '<p class="small"><b>' + raw.length + "</b> " + L("rows", "linhas") + " · <b>" + heads.length + "</b> " + L("columns", "colunas") + "</p>" : warn(L("The file has no rows.", "O arquivo não tem linhas."));
          go.disabled = !ok();
        }).catch(function (e) { fi.innerHTML = '<p class="d-err">' + esc(e.message) + "</p>"; });
      };
      back.onclick = function () { step--; draw(); };
      f.onsubmit = function (e) {
        e.preventDefault(); if (saving || !ok()) return;
        if (step < 3) { step++; if (step === 2) fill(); draw(); return; }
        saving = true; go.disabled = back.disabled = true; go.textContent = L("Importing…", "Importando…");
        apply(parsed, { org: f.org.value.trim(), ref: f.ref.value, map: map, file: file, year: Number(f.year.value) || null, cols: cols, states: Object.keys(states).map(function (v) { return { n: v, s: states[v] }; }) }).then(function (r) {
          close(); A.toast(L("Imported: ", "Importado: ") + r.created + L(" new, ", " novos, ") + r.updated + L(" updated", " atualizados") + (r.missing ? " · " + r.missing + L(" not in this export", " não vieram nesta exportação") : ""));
          st.island = null; st.item = null; if (after) after();
        }, function (er) { saving = false; back.disabled = false; go.disabled = false; go.textContent = L("Confirm import", "Confirmar importação"); A.fail(er); });
      };
      draw(); if (preset) { const dt = new DataTransfer(); dt.items.add(preset); f.file.files = dt.files; f.file.onchange(); }
    });
  }
  /* programmatic import (same rules as the dialog) – rows as in the GLPI export */
  function importRows(rows, meta) {
    meta = meta || {}; const map = Object.assign({}, DEFAULT_MAP, (S().map || {}), meta.map || {});
    const ps = parse(rows, map); if (meta.year) ps.rows = ps.rows.filter(function (x) { return inYear(x, meta.year); });
    return apply(ps, { org: meta.org, ref: meta.ref, map: map, file: meta.file, year: meta.year });
  }
  window.CMPortfolio = { render: render, importDialog: function (api) { A = api || A; importDialog(); }, page: function (n) { st.pg = n; st.island = null; st.item = null; }, loadDialog: function (api) { A = api || A; loadDialog(); }, importRows: function (rows, meta, api) { A = api || A; return importRows(rows, meta); }, _parse: parse, _inYear: inYear, _sitFromState: sitFromState, pdfDialog: function (api) { A = api || A; pdfDialog("tickets"); }, csvRows: csvRows, pdfHtml: function (o, api) { A = api || A; return pdfHtml(o); }, reset: function () { st.island = null; st.item = null; st.f = {}; } };
})();
