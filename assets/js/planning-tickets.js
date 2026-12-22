/* CM Collaborator – Planning · Tickets (support results of a year, from a GLPI ticket export)
 * Tab "Chamados" next to the Portfolio: totals, January to December, drill-down unit → location → ticket and category → subcategory → ticket.
 * Data: planning/<id>/tickets = { z: base64(gzip(JSON columns)), n, at, by, file } – read only when the tab is opened, never with the planning.
 *       data/settings/tickets = { on, title, org, year, ref, n, at, by, file, sum: JSON summary, cols, states } – what the Portfolio and the PDF show.
 * The requester is never imported; e-mails and CPF numbers in titles are masked. */
(function () {
  "use strict";
  const PT = window.MB_LANG === "pt", L = function (en, pt) { return window.MBL ? window.MBL(en, pt) : (PT ? pt : en); };
  const IC = function (n, z) { return window.CMIcon ? window.CMIcon(n, z || 15) : ""; };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  const norm = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); };
  const ST = {
    n: { c: "#7a5af8", ink: "#fff", n: function () { return L("New", "Novo"); } }, d: { c: "#2563eb", ink: "#fff", n: function () { return L("In service", "Em atendimento"); } },
    p: { c: "#e8a020", ink: "#3b2a00", n: function () { return L("Pending", "Pendente"); } }, s: { c: "#4fa37a", ink: "#10281c", n: function () { return L("Solved", "Solucionado"); } },
    c: { c: "#1b7f4b", ink: "#fff", n: function () { return L("Closed", "Fechado"); } }
  };
  const ORD = ["n", "d", "p", "s", "c"], OPEN = { n: 1, d: 1, p: 1 }, C_OPEN = "#2563eb", C_DONE = "#1b7f4b", PAGE = 50;
  const E0 = Date.UTC(2000, 0, 1) / 60000;
  let A = null, pack = null, packAt = 0, loading = false, err = "";
  const f0 = function () { return { m: "", st: "", y: "", p: "", e: "", l: "", c: "", g: "", k: "", q: "" }; };
  let f = f0(), page = 0, sort = "new";
  const S = function () { return ((A.data().settings || {}).tickets) || {}; };
  const LOC = function () { return window.MB_LOCALE || (PT ? "pt-BR" : "en-GB"); };
  const num = function (n) { return Number(n || 0).toLocaleString(LOC()); };
  const pct = function (a, b) { return b ? (a / b * 100).toLocaleString(LOC(), { maximumFractionDigits: 1 }) + "%" : "–"; };
  function dur(min) { if (min == null) return "–"; if (min < 60) return Math.round(min) + " min"; if (min < 2880) return (min / 60).toLocaleString(LOC(), { maximumFractionDigits: 1 }) + " h"; return (min / 1440).toLocaleString(LOC(), { maximumFractionDigits: 1 }) + " " + L("days", "dias"); }
  const dt = function (m) { return m ? new Date((m + E0) * 60000) : null; };
  const fmt = function (m) { const d = dt(m); return d ? d.toLocaleString(LOC(), { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "–"; };
  const ym = function (m) { const d = dt(m); return d ? d.getUTCFullYear() * 12 + d.getUTCMonth() : -1; };
  const mName = function (m, long) { return new Date(Date.UTC(2000, m, 1)).toLocaleDateString(LOC(), { month: long ? "long" : "short", timeZone: "UTC" }).replace(".", ""); };
  const med = function (a) { if (!a.length) return null; a.sort(function (x, y) { return x - y; }); const i = a.length >> 1; return a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2; };

  /* ---------- storage ---------- */
  function gz(txt, dec) {
    const src = dec ? Uint8Array.from(atob(txt), function (c) { return c.charCodeAt(0); }) : new TextEncoder().encode(txt);
    return new Response(new Blob([src]).stream().pipeThrough(dec ? new DecompressionStream("gzip") : new CompressionStream("gzip"))).arrayBuffer().then(function (b) {
      const u = new Uint8Array(b); if (dec) return new TextDecoder().decode(u);
      let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
    });
  }
  function encode(rows) {
    const D = {}, ix = {}, C = { id: [], t: [], s: [], y: [], p: [], e: [], l: [], c: [], g: [], k: [], o: [], r: [] };
    ["y", "p", "e", "l", "c", "g", "k"].forEach(function (k) { D[k] = []; ix[k] = {}; });
    rows.forEach(function (r) { Object.keys(C).forEach(function (k) { if (D[k]) { const v = r[k] || ""; if (ix[k][v] === undefined) { ix[k][v] = D[k].length; D[k].push(v); } C[k].push(ix[k][v]); } else C[k].push(r[k] || (k === "o" || k === "r" ? 0 : "")); }); });
    return JSON.stringify({ v: 1, D: D, C: C });
  }
  function decode(txt) { const P = JSON.parse(txt), out = [], n = P.C.id.length, ks = Object.keys(P.C); for (let i = 0; i < n; i++) { const r = {}; for (let j = 0; j < ks.length; j++) { const k = ks[j], v = P.C[k][i]; r[k] = P.D[k] ? P.D[k][v] : v; } out.push(r); } return out; }
  function load() {
    if (loading || (pack && packAt === S().at)) return; loading = true; err = ""; const at = S().at;
    A.db.ref("planning/" + A.ID + "/tickets/z").once("value").then(function (x) { const z = x.val(); return z ? gz(z, true).then(decode) : []; }).then(function (r) { pack = r; packAt = at; loading = false; A.rerender(); }, function (e) { err = e.message; loading = false; pack = null; A.rerender(); });
  }

  /* ---------- numbers ---------- */
  function refMin() { return S().ref || 0; }
  function months(list, y) {
    const M = []; for (let m = 0; m < 12; m++) M.push({ o: 0, i: 0, q: 0, r: 0, b: 0, t: [] });
    const y0 = y * 12;
    list.forEach(function (r) { const a = ym(r.o) - y0, z = r.r ? ym(r.r) - y0 : 99; if (a >= 0 && a < 12) { M[a].o++; if (/incid/i.test(r.y)) M[a].i++; else M[a].q++; } if (z >= 0 && z < 12) { M[z].r++; M[z].t.push(r.r - r.o); } for (let m = Math.max(0, a); m < 12 && m < z; m++) M[m].b++; });
    const last = ym(refMin()) - y0; return M.map(function (x, m) { return { o: x.o, i: x.i, q: x.q, r: x.r, b: m <= last ? x.b : null, med: med(x.t) }; });
  }
  function group(list, fn) { const g = {}; list.forEach(function (r) { const k = fn(r); if (k == null) return; const x = g[k] || (g[k] = { k: k, n: 0, a: 0, t: [] }); x.n++; if (OPEN[r.s]) x.a++; if (r.r) x.t.push(r.r - r.o); }); return Object.keys(g).map(function (k) { const x = g[k]; return { k: k, n: x.n, a: x.a, med: med(x.t) }; }).sort(function (a, b) { return b.n - a.n || a.k.localeCompare(b.k); }); }
  function summary(list, y) {
    const s = {}, t = {}, p = {}; let d1 = 0, old = 0; const T = [], ref = refMin();
    list.forEach(function (r) { s[r.s] = (s[r.s] || 0) + 1; t[r.y] = (t[r.y] || 0) + 1; p[r.p] = (p[r.p] || 0) + 1; if (r.r) { T.push(r.r - r.o); if (r.r - r.o <= 1440) d1++; } if (OPEN[r.s] && ref - r.o > 43200) old++; });
    const slim = function (g, n) { return g.slice(0, n).map(function (x) { return [x.k, x.n, x.a, x.med]; }); };
    return { n: list.length, st: s, ty: t, pr: p, sv: T.length, d1: d1, old: old, med: med(T), m: months(list, y), ent: slim(group(list, function (r) { return r.e; }), 20), cat: slim(group(list, function (r) { return r.c.split(" > ")[0]; }), 10), grp: slim(group(list, function (r) { return r.g; }), 12) };
  }
  const opened = function (s) { return ORD.reduce(function (a, k) { return a + (OPEN[k] ? s.st[k] || 0 : 0); }, 0); };
  const NONE = function () { return L("(not informed)", "(não informado)"); };
  const eName = function (k) { return k && k === S().root ? k + L(" (main entity)", " (entidade principal)") : k || NONE(); };
  function pass(r, skip) {
    const y = (S().year || 0) * 12;
    if (f.m !== "" && skip !== "m" && ym(r.o) - y !== +f.m) return false;
    if (f.st && (f.st === "open" ? !OPEN[r.s] : f.st === "old" ? !(OPEN[r.s] && refMin() - r.o > 43200) : r.s !== f.st)) return false;
    if (f.y && r.y !== f.y) return false; if (f.p && r.p !== f.p) return false; if (f.g && (r.g || "-") !== f.g) return false; if (f.k && (r.k || "-") !== f.k) return false;
    if (f.e && (r.e || "-") !== f.e) return false; if (f.l && (r.l || "-") !== f.l) return false;
    if (f.c && r.c !== f.c && r.c.indexOf(f.c + " > ") !== 0) return false;
    if (f.q && norm(r.id + " " + r.t + " " + r.l + " " + r.c).indexOf(norm(f.q)) < 0) return false;
    return true;
  }

  /* ---------- view ---------- */
  function tile(l, n, c, key, val, small) { const on = key && f[key] === val; return '<button class="pf-tile tk-tile' + (on ? " on" : "") + '"' + (key ? ' data-set="' + key + '" data-v="' + esc(val) + '"' : " disabled") + ' style="--tc:' + c + ';color:var(--tc)"><span class="pf-tl">' + esc(l) + "</span><b>" + n + "</b>" + (small ? '<small class="muted">' + esc(small) + "</small>" : "") + "</button>"; }
  function chart(M, on, click) {
    const mx = Math.max.apply(null, M.map(function (x) { return Math.max(x.o, x.r); }).concat([1]));
    return '<div class="pf-yc tk-yc">' + M.map(function (x, m) { const t = mName(m, true) + ": " + num(x.o) + " " + L("opened", "abertos") + ", " + num(x.r) + " " + L("resolved", "resolvidos"), tag = click ? "button" : "div"; return "<" + tag + ' class="pf-ycol' + (on === String(m) ? " on" : "") + '"' + (click ? ' data-set="m" data-v="' + m + '"' : "") + ' title="' + esc(t) + '" aria-label="' + esc(t) + '"><b>' + num(x.o) + '</b><span class="tk-pair"><i style="height:' + x.o / mx * 100 + "%;background:" + C_OPEN + '"></i><i style="height:' + x.r / mx * 100 + "%;background:" + C_DONE + '"></i></span><span class="m">' + esc(mName(m)) + "</span></" + tag + ">"; }).join("") + "</div>" + legend([[C_OPEN, L("Opened", "Abertos")], [C_DONE, L("Resolved", "Resolvidos")]]);
  }
  const note = function () { return L("Only tickets opened in the year are counted; those still open from earlier years are not in the file.", "Contam só os chamados abertos no ano; os que vieram abertos de anos anteriores não entram."); };
  const legend = function (a) { return '<div class="pf-leg">' + a.map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + esc(x[1]) + "</span>"; }).join("") + "</div>"; };
  const MROWS = function () { return [["o", L("Opened", "Abertos")], ["i", L("Incidents", "Incidentes")], ["q", L("Requests", "Requisições")], ["r", L("Resolved", "Resolvidos")], ["b", L("Open at month end", "Em aberto no fim do mês")], ["med", L("Median time to resolve", "Tempo mediano de solução")]]; };
  function mTable(M, cls) {
    return '<table class="' + cls + '"><thead><tr><th>' + L("Indicator", "Indicador") + "</th>" + M.map(function (x, m) { return '<th class="mc">' + esc(mName(m)) + "</th>"; }).join("") + '<th class="mc">Total</th></tr></thead><tbody>' + MROWS().map(function (r) { const tot = r[0] === "b" || r[0] === "med" ? "–" : num(M.reduce(function (a, x) { return a + x[r[0]]; }, 0)); return "<tr><td>" + esc(r[1]) + "</td>" + M.map(function (x) { const v = x[r[0]]; return '<td class="mc num n">' + (v == null ? "–" : r[0] === "med" ? dur(v) : num(v)) + "</td>"; }).join("") + '<td class="mc num n"><b>' + tot + "</b></td></tr>"; }).join("") + "</tbody></table>";
  }
  function bars(g, key, name, max) {
    const mx = Math.max.apply(null, g.map(function (x) { return x.n; }).concat([1]));
    return '<div class="pf-hb">' + g.slice(0, max).map(function (x) { const v = x.v || x.k || "-"; return '<button class="pf-hbr tk-hbr" data-set="' + key + '" data-v="' + esc(v) + '" title="' + esc(name(x.k)) + '"><span class="l">' + esc(name(x.k)) + '</span><span class="t"><i style="width:' + x.n / mx * 100 + '%"></i></span><b>' + num(x.n) + '</b><small class="muted">' + (x.a ? num(x.a) + " " + L("open", "em aberto") : "") + "</small></button>"; }).join("") + (g.length > max ? '<p class="muted small">+' + (g.length - max) + " " + L("others", "outros") + "</p>" : "") + "</div>";
  }
  function crumb(all, parts, keyName) { return '<div class="pf-crumbs small">' + [["", all]].concat(parts).map(function (p, i, a) { return i === a.length - 1 ? "<b>" + esc(p[1]) + "</b>" : '<button data-goto="' + keyName + '" data-v="' + esc(p[0]) + '">' + esc(p[1]) + "</button>"; }).join(" › ") + "</div>"; }
  function render(v, api) {
    A = api; const s = S(), can = A.canEdit() && A.ws().canCreate;
    if (!s.on) {
      v.innerHTML = '<div class="rp pf"><header class="pf-head"><div><h2>' + L("Tickets", "Chamados") + '</h2></div></header><div class="pl-empty"><p>' + L("No tickets yet. Import the GLPI ticket export (.xlsx or .csv) to see the support results of the year.", "Ainda não há chamados. Importe a exportação de chamados do GLPI (.xlsx ou .csv) para ver os resultados do suporte no ano.") + "</p>" + (can ? '<button class="pl-btn primary" data-act="imp">' + IC("upload", 14) + " " + L("Import GLPI tickets", "Importar chamados do GLPI") + "</button>" : '<p class="muted small">' + L("The owner of the workspace imports them.", "Quem importa é o dono do workspace.") + "</p>") + "</div></div>"; bind(v); return;
    }
    if (s.nolist) { v.innerHTML = '<div class="rp pf"><header class="pf-head"><div><h2>' + esc(s.title) + '</h2></div></header><div class="pl-empty"><p>' + L("The results are in the Portfolio. To see the list and open each ticket, import the ticket file.", "Os resultados estão no Portfólio. Para ver a lista e filtrar cada chamado, importe o arquivo de chamados.") + "</p>" + (can ? '<button class="pl-btn primary" data-act="imp">' + IC("upload", 14) + " " + L("Import GLPI tickets", "Importar chamados do GLPI") + "</button>" : "") + "</div></div>"; bind(v); return; }
    load();
    const hd = '<header class="pf-head tk-head"><div><h2>' + esc(s.title) + '</h2><p class="muted small">' + L("Reference date: ", "Data-base: ") + fmt(s.ref) + " | " + L("Source: ", "Fonte: ") + "GLPI · " + esc(s.file || "") + '</p></div><div class="pf-acts">' + (can ? '<button class="pl-btn sm" data-act="imp">' + IC("upload", 14) + " " + L("Import GLPI tickets", "Importar chamados do GLPI") + "</button>" : "") + '<button class="pl-btn sm" data-act="csv">' + IC("export", 14) + ' CSV</button><button class="pl-btn sm primary" data-act="pdf">' + IC("export", 14) + " " + L("Executive PDF (A4)", "PDF executivo (A4)") + "</button></div></header>";
    if (!pack) { v.innerHTML = '<div class="rp pf">' + hd + (err ? '<p class="d-err">' + esc(err) + "</p>" : '<p class="muted">' + L("Loading the tickets…", "Carregando os chamados…") + "</p>") + "</div>"; bind(v); return; }
    const y = s.year, list = pack.filter(function (r) { return pass(r); }), sm = summary(list, y), M = months(pack.filter(function (r) { return pass(r, "m"); }), y), op = opened(sm);
    const opt = function (key, label, vals) { return "<label><span>" + esc(label) + '</span><select data-sel="' + key + '"><option value="">' + L("All", "Todos") + "</option>" + vals.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (f[key] === x[0] ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select></label>"; };
    const uniq = function (k) { const o = {}; pack.forEach(function (r) { o[r[k] || "-"] = 1; }); return Object.keys(o).sort(function (a, b) { return a.localeCompare(b); }).map(function (x) { return [x, x === "-" ? NONE() : k === "e" ? eName(x) : x]; }); };
    const any = Object.keys(f).some(function (k) { return f[k] !== ""; });
    const flt = '<section class="pf-filters"><label class="grow"><span>' + L("Search", "Pesquisar") + '</span><input type="search" id="tkQ" value="' + esc(f.q) + '" placeholder="' + L("Number, title, location or category", "Número, título, local ou categoria") + '"></label>' + opt("m", L("Opened in", "Aberto em"), M.map(function (x, m) { return [String(m), mName(m, true)]; })) + opt("st", "Status", [["open", L("All open", "Todos em aberto")]].concat(ORD.map(function (k) { return [k, ST[k].n()]; }))) + opt("y", L("Type", "Tipo"), uniq("y")) + opt("p", L("Priority", "Prioridade"), uniq("p")) + opt("e", L("Unit", "Unidade"), uniq("e")) + opt("g", L("Support group", "Grupo técnico"), uniq("g")) + opt("k", L("Technician", "Técnico"), uniq("k")) + (any ? '<button class="pl-btn sm" data-act="clear">' + L("Clear filters", "Limpar filtros") + "</button>" : "") + "</section>";
    const lvl = f.c ? f.c.split(" > ") : [], cg = group(list, function (r) { const p = r.c.split(" > "); return p.slice(0, Math.min(p.length, lvl.length + 1)).join(" > "); }), cN = function (k) { return k ? k.split(" > ").pop() : NONE(); };
    const ug = f.e ? group(list, function (r) { return r.l; }) : group(list, function (r) { return r.e; });
    const srt = list.slice().sort(sort === "old" ? function (a, b) { return (OPEN[b.s] || 0) - (OPEN[a.s] || 0) || a.o - b.o; } : sort === "slow" ? function (a, b) { return (b.r ? b.r - b.o : -1) - (a.r ? a.r - a.o : -1); } : function (a, b) { return b.o - a.o; });
    const np = Math.max(1, Math.ceil(srt.length / PAGE)); page = Math.min(page, np - 1);
    v.innerHTML = '<div class="rp pf">' + hd + flt + '<div class="pf-tiles">' + tile(UI_TOTAL(), num(sm.n), "var(--ink)") + tile(L("Open", "Em aberto"), num(op), "#b42318", "st", "open") + ORD.map(function (k) { return tile(ST[k].n(), num(sm.st[k]), k === "p" ? "#a06a00" : k === "s" ? "#2f7a56" : ST[k].c, "st", k); }).join("") + "</div>" +
      '<div class="pf-tiles small">' + Object.keys(sm.ty).filter(Boolean).sort().map(function (k) { return tile(k, num(sm.ty[k]), "var(--ink)", "y", k, pct(sm.ty[k], sm.n)); }).join("") + tile(L("Resolved", "Resolvidos"), pct(sm.sv, sm.n), "#1b7f4b", "", "", num(sm.sv)) + tile(L("Resolved within 24 h", "Resolvidos em até 24 h"), pct(sm.d1, sm.sv), "#1b7f4b", "", "", L("of the resolved ones", "dos resolvidos")) + tile(L("Median time to resolve", "Tempo mediano de solução"), dur(sm.med), "var(--ink)", "") + tile(L("Open for over 30 days", "Abertos há mais de 30 dias"), num(sm.old), "#b42318", "st", "old") + "</div>" +
      '<section class="rp-card"><h3>' + L("January to December ", "Janeiro a dezembro de ") + y + '</h3><p class="muted small">' + L("Opened by opening date, resolved by solution date. Click a month to filter.", "Abertos pela data de abertura, resolvidos pela data de solução. Clique num mês para filtrar.") + "</p>" + chart(M, f.m, true) + '<div class="rp-tw mt">' + mTable(M, "rp-t pf-t tk-mt") + '</div><p class="muted small">' + note() + "</p></section>" +
      '<div class="tk-two"><section class="rp-card"><h3>' + (f.e ? L("By location", "Por local") : L("By unit", "Por unidade")) + "</h3>" + (f.e ? crumb(L("All units", "Todas as unidades"), [[f.e, eName(f.e)]].concat(f.l ? [[f.l, f.l]] : []), "e") : '<p class="muted small">' + L("Click a unit to see its locations.", "Clique na unidade para ver os locais dela.") + "</p>") + bars(ug, f.e ? "l" : "e", f.e ? function (k) { return k || NONE(); } : eName, 14) + "</section>" +
      '<section class="rp-card"><h3>' + L("By category", "Por categoria") + "</h3>" + (f.c ? crumb(L("All categories", "Todas as categorias"), lvl.map(function (x, i) { return [lvl.slice(0, i + 1).join(" > "), x]; }), "c") : '<p class="muted small">' + L("Click a category to see its subcategories.", "Clique na categoria para ver as subcategorias.") + "</p>") + bars(cg, "c", cN, 14) + "</section></div>" +
      '<div class="tk-two"><section class="rp-card"><h3>' + L("By support group", "Por grupo técnico") + "</h3>" + bars(group(list, function (r) { return r.g; }), "g", function (k) { return k || NONE(); }, 14) + '</section><section class="rp-card"><h3>' + L("By priority", "Por prioridade") + "</h3>" + bars(group(list, function (r) { return r.p; }), "p", function (k) { return k || NONE(); }, 8) + "</section></div>" +
      '<section class="rp-card" id="tkList"><div class="tk-lh"><h3>' + L("Tickets", "Chamados") + " · " + num(srt.length) + '</h3><select id="tkSort" aria-label="' + L("Sort", "Ordenar") + '">' + [["new", L("Most recent", "Mais recentes")], ["old", L("Open the longest", "Em aberto há mais tempo")], ["slow", L("Slowest to resolve", "Mais demorados para resolver")]].map(function (x) { return '<option value="' + x[0] + '"' + (sort === x[0] ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + '</select></div><div class="rp-tw"><table class="rp-t pf-t"><thead><tr><th>' + [L("Number", "Número"), L("Title", "Título"), L("Unit / location", "Unidade / local"), L("Category", "Categoria"), L("Group / technician", "Grupo / técnico"), "Status", L("Opened", "Abertura")].map(esc).join("</th><th>") + "</th></tr></thead><tbody>" +
      srt.slice(page * PAGE, page * PAGE + PAGE).map(function (r) { return "<tr><td>" + esc(r.id) + '</td><td class="pf-name">' + esc(r.t || "–") + "<small>" + esc(r.y) + '</small></td><td class="pf-name">' + esc(r.e === s.root ? r.l || eName(r.e) : r.e || NONE()) + "<small>" + esc(r.e === s.root ? "" : r.l) + '</small></td><td class="pf-name">' + esc(cN(r.c)) + "<small>" + esc(r.c.split(" > ").slice(0, -1).join(" › ")) + '</small></td><td class="pf-name">' + esc(r.g || "–") + "<small>" + esc(r.k) + "</small></td><td class=\"pf-name\"><span class=\"tk-st\"><i style=\"background:" + ST[r.s].c + '"></i>' + esc(ST[r.s].n()) + "</span><small>" + L("Priority", "Prioridade") + ": " + esc(r.p || "–") + '</small></td><td class="pf-name tk-nw">' + fmt(r.o) + "<small>" + (r.r ? L("resolved in ", "resolvido em ") + dur(r.r - r.o) : L("open for ", "em aberto há ") + dur(refMin() - r.o)) + "</small></td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="tk-pg"><button class="pl-btn sm" data-pg="-1"' + (page ? "" : " disabled") + ">←</button><span>" + (page + 1) + " / " + num(np) + '</span><button class="pl-btn sm" data-pg="1"' + (page < np - 1 ? "" : " disabled") + ">→</button></div></section></div>";
    bind(v, list);
  }
  const UI_TOTAL = function () { return "Total"; };
  function bind(v, list) {
    const again = function () { page = 0; const y = window.scrollY, t = v.scrollTop; render(v, A); if (window.CMBrand) window.CMBrand.apply(v, A.data().settings, "tickets"); window.scrollTo(0, y); v.scrollTop = t; };
    const set = function (k, x) { f[k] = f[k] === x ? "" : x; if (k === "e") f.l = ""; again(); };
    v.querySelectorAll("[data-set]").forEach(function (b) { b.onclick = function () { set(b.dataset.set, b.dataset.v); }; });
    v.querySelectorAll("[data-sel]").forEach(function (b) { b.onchange = function () { f[b.dataset.sel] = b.value; if (b.dataset.sel === "e") f.l = ""; again(); }; });
    v.querySelectorAll("[data-goto]").forEach(function (b) { b.onclick = function () { f[b.dataset.goto] = b.dataset.v; if (b.dataset.goto === "e") f.l = ""; again(); }; });
    v.querySelectorAll("[data-pg]").forEach(function (b) { b.onclick = function () { const p = page + (+b.dataset.pg); again(); page = p; render(v, A); const t = document.getElementById("tkList"); if (t) t.scrollIntoView({ block: "start" }); }; });
    const q = v.querySelector("#tkQ"); if (q) { let t; q.oninput = function () { clearTimeout(t); t = setTimeout(function () { f.q = q.value.trim(); again(); const n = v.querySelector("#tkQ"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 350); }; }
    const so = v.querySelector("#tkSort"); if (so) so.onchange = function () { sort = so.value; again(); };
    v.querySelectorAll("[data-act]").forEach(function (b) { b.onclick = function () { const a = b.dataset.act; if (a === "imp") importDialog(); else if (a === "clear") { f = f0(); again(); } else if (a === "csv") csv(list || []); else if (a === "pdf") window.CMPortfolio.pdfDialog(A); }; });
  }
  function csv(list) {
    const q = function (x) { x = String(x == null ? "" : x); if (/^[=+\-@]/.test(x)) x = "'" + x; return /[";\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const rows = [[L("Number", "Número"), L("Title", "Título"), L("Type", "Tipo"), "Status", L("Priority", "Prioridade"), L("Unit", "Unidade"), L("Location", "Local"), L("Category", "Categoria"), L("Support group", "Grupo técnico"), L("Technician", "Técnico"), L("Opened", "Abertura"), L("Resolved", "Resolvido em"), L("Hours to resolve", "Horas até resolver")]];
    list.forEach(function (r) { rows.push([r.id, r.t, r.y, ST[r.s].n(), r.p, r.e, r.l, r.c, r.g, r.k, fmt(r.o), r.r ? fmt(r.r) : "", r.r ? ((r.r - r.o) / 60).toFixed(1).replace(".", ",") : ""]); });
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(function (r) { return r.map(q).join(";"); }).join("\n")], { type: "text/csv;charset=utf-8" })); a.download = "chamados-" + (S().year || "") + ".csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- Tickets inside the Portfolio and the PDF (only the saved summary, so they need no ticket list) ---------- */
  let unit = "";
  const packS = function (x) { x.m = x.m.map(function (z) { return [z.o, z.i, z.r, z.b, z.med == null ? null : Math.round(z.med * 10) / 10]; }); ["ent", "cat", "grp"].forEach(function (k) { x[k].forEach(function (z) { if (z[3] != null) z[3] = Math.round(z[3] * 10) / 10; }); }); return x; };
  const openS = function (x) { x.m = x.m.map(function (z) { return { o: z[0], i: z[1], q: z[0] - z[1], r: z[2], b: z[3], med: z[4] }; }); return x; };
  function fullSum(list, y) { /* the whole year plus one summary per unit (its locations take the place of the units) */
    const out = packS(summary(list, y)), by = {}; list.forEach(function (r) { (by[r.e] = by[r.e] || []).push(r); });
    out.u = Object.keys(by).map(function (k) { const x = packS(summary(by[k].map(function (r) { return Object.assign({}, r, { e: r.l }); }), y)); x.ent = x.ent.slice(0, 10); x.cat = x.cat.slice(0, 8); x.grp = x.grp.slice(0, 6); x.k = k; return x; }); return out;
  }
  function sumOf(settings, k) { const t = (settings || {}).tickets; if (!t || !t.on) return null; try { const x = JSON.parse(t.sum); if (k) { const z = (x.u || []).find(function (q) { return q.k === k; }); return z ? openS(z) : null; } return openS(x); } catch (e) { return null; } }
  function sum(k) { return sumOf(A.data().settings, k); }
  function has(api) { A = api; return !!sum(); }
  function strip(s) { return '<div class="pf-tiles small">' + tile(L("Tickets", "Chamados"), num(s.n), "var(--ink)") + tile(L("Open", "Em aberto"), num(opened(s)), "#b42318") + tile(L("Resolved", "Resolvidos"), pct(s.sv, s.n), "#1b7f4b") + tile(L("Resolved within 24 h", "Resolvidos em até 24 h"), pct(s.d1, s.sv), "#1b7f4b") + tile(L("Median time to resolve", "Tempo mediano de solução"), dur(s.med), "var(--ink)") + tile(L("Open for over 30 days", "Abertos há mais de 30 dias"), num(s.old), "#b42318") + "</div>"; }
  function top(api) { A = api; const s = sum(); return s ? strip(s) : ""; }
  function sbars(g, name, click) { const mx = Math.max.apply(null, g.map(function (x) { return x[1]; }).concat([1])), tag = click ? "button" : "div"; return '<div class="pf-hb">' + g.map(function (x) { return "<" + tag + ' class="pf-hbr tk-hbr"' + (click ? ' data-tku="' + esc(x[0]) + '"' : "") + ' title="' + esc(name(x[0])) + '"><span class="l">' + esc(name(x[0])) + '</span><span class="t"><i style="width:' + x[1] / mx * 100 + '%"></i></span><b>' + num(x[1]) + '</b><small class="muted">' + (x[2] ? num(x[2]) + " " + L("open", "em aberto") : "") + "</small></" + tag + ">"; }).join("") + "</div>"; }
  function card(api) {
    A = api; let s = sum(unit); if (!s) { unit = ""; s = sum(); } if (!s) return ""; const id = function (x) { return x || NONE(); }, list = !S().nolist;
    const kv = '<div class="pf-tiles small">' + ORD.map(function (k) { return tile(ST[k].n(), num(s.st[k]), k === "p" ? "#a06a00" : k === "s" ? "#2f7a56" : ST[k].c); }).join("") + Object.keys(s.ty).filter(Boolean).sort().map(function (k) { return tile(k, num(s.ty[k]), "var(--ink)", "", "", pct(s.ty[k], s.n)); }).join("") + "</div>";
    return '<section class="rp-card" id="pfTickets"><div class="tk-lh"><h3>' + esc(S().title) + (unit ? " · " + esc(eName(unit)) : "") + "</h3>" + (list ? '<button class="pl-btn sm" data-go-tk>' + L("Open the ticket list", "Ver a lista de chamados") + " →</button>" : "") + "</div>" + (unit ? '<div class="pf-crumbs small"><button data-tku="">' + L("All units", "Todas as unidades") + "</button> › <b>" + esc(eName(unit)) + "</b></div>" : "") + strip(s) + kv +
      "<h3 class=\"mt\">" + L("Tickets opened and resolved by month", "Chamados abertos e resolvidos por mês") + "</h3>" + chart(s.m, "", false) + '<div class="rp-tw mt">' + mTable(s.m, "rp-t pf-t tk-mt") + '</div><p class="muted small">' + note() + '</p><div class="tk-two mt"><div><h3>' + (unit ? L("By location", "Por local") : L("By unit", "Por unidade")) + big(s.ent, unit ? 10 : 20) + "</h3>" + (unit ? "" : '<p class="muted small">' + L("Click a unit to see its results.", "Clique na unidade para ver os resultados dela.") + "</p>") + sbars(s.ent, unit ? id : eName, !unit) + "</div><div><h3>" + L("By category", "Por categoria") + big(s.cat, unit ? 8 : 10) + "</h3>" + sbars(s.cat, id) + '<h3 class="mt">' + L("By support group", "Por grupo técnico") + big(s.grp, unit ? 6 : 12) + "</h3>" + sbars(s.grp, id) + "</div></div></section>";
  }
  const big = function (g, n) { return g.length === n ? " (" + n + " " + L("largest", "maiores") + ")" : ""; };
  function bindCard(v, api, again) {
    v.querySelectorAll("[data-tku]").forEach(function (b) { b.onclick = function () { unit = b.dataset.tku; again(); const c = document.getElementById("pfTickets"); if (c) c.scrollIntoView({ block: "start" }); }; });
    v.querySelectorAll("[data-go-tk]").forEach(function (b) { b.onclick = function () { f = f0(); if (unit) f.e = unit; page = 0; api.go("tickets"); window.scrollTo(0, 0); }; });
  }
  function pdf(api, h) {
    A = api; const s = sum(), T = h.T; if (!S().on || !s) return [];
    const mx = Math.max.apply(null, s.m.map(function (x) { return Math.max(x.o, x.r); }).concat([1]));
    const tb = function (t, g, name) { return "<section><h2>" + esc(t) + '</h2><table class="dense"><thead><tr><th></th><th>Total</th><th>' + L("Open", "Em aberto") + "</th><th>" + L("Median time", "Tempo mediano") + "</th></tr></thead><tbody>" + g.map(function (x) { return "<tr><td>" + esc(name(x[0])) + '</td><td class="n">' + num(x[1]) + '</td><td class="n">' + num(x[2]) + '</td><td class="n">' + dur(x[3]) + "</td></tr>"; }).join("") + "</tbody></table></section>"; };
    const k = [["Total", num(s.n)], [L("Open", "Em aberto"), num(opened(s))], [L("Closed", "Fechado"), num(s.st.c)], [L("Resolved", "Resolvidos"), pct(s.sv, s.n)], [L("Within 24 h", "Em até 24 h"), pct(s.d1, s.sv)], [L("Median time", "Tempo mediano"), dur(s.med)], [L("Over 30 days", "Há mais de 30 dias"), num(s.old)]];
    const id = function (x) { return x || NONE(); };
    const p1 = h.hd(S().title) + '<div class="kp tkp">' + k.map(function (x) { return "<div><span>" + esc(x[0]) + "</span><b>" + x[1] + "</b></div>"; }).join("") + "</div><h2>" + L("Opened and resolved by month", "Abertos e resolvidos por mês") + '</h2><div class="yc">' + s.m.map(function (x, m) { return "<div><b>" + num(x.o) + '</b><span style="flex-direction:row;align-items:flex-end;justify-content:center;gap:.6mm">' + [[x.o, C_OPEN], [x.r, C_DONE]].map(function (y) { return '<i style="width:38%;height:' + y[0] / mx * 100 + "%;background:" + y[1] + '"></i>'; }).join("") + "</span><em>" + esc(mName(m)) + "</em></div>"; }).join("") + '</div><div class="leg"><span><i style="background:' + C_OPEN + '"></i>' + L("Opened", "Abertos") + '</span><span><i style="background:' + C_DONE + '"></i>' + L("Resolved", "Resolvidos") + "</span></div>" + mTable(s.m, "dense tkm") + '<p class="ft">' + note() + "</p>";
    const p2 = h.hd(S().title) + '<div class="two">' + tb(L("By unit", "Por unidade") + big(s.ent, 20), s.ent, eName) + "<div>" + tb(L("By category", "Por categoria") + big(s.cat, 10), s.cat, id) + tb(L("By support group", "Por grupo técnico") + big(s.grp, 12), s.grp, id) + "</div></div>";
    return [p1, p2];
  }

  /* ---------- import: file → columns → status → review ---------- */
  const F = [
    { k: "id", req: 1, l: function () { return L("Ticket number", "Número do chamado"); }, n: ["numero do chamado", "id", "numero", "ticket", "number"] }, { k: "t", l: function () { return L("Title", "Título"); }, n: ["titulo", "title"] },
    { k: "s", req: 1, l: function () { return "Status"; }, n: ["status", "estado"] }, { k: "o", req: 1, l: function () { return L("Opening date", "Data de abertura"); }, n: ["data de abertura", "opening date", "aberto em"] },
    { k: "r", l: function () { return L("Solution date", "Data de solução"); }, n: ["data de solucao", "data da solucao", "resolution date"] }, { k: "x", l: function () { return L("Closing date", "Data de fechamento"); }, n: ["data de fechamento", "closing date"] },
    { k: "y", l: function () { return L("Type", "Tipo"); }, n: ["tipo", "type"] }, { k: "p", l: function () { return L("Priority", "Prioridade"); }, n: ["prioridade", "priority"] }, { k: "e", l: function () { return L("Unit (entity)", "Unidade (entidade)"); }, n: ["entidade", "entity"] },
    { k: "l", l: function () { return L("Location", "Local"); }, n: ["localizacao", "location"] }, { k: "c", l: function () { return L("Category", "Categoria"); }, n: ["categoria", "category"] }, { k: "g", l: function () { return L("Support group", "Grupo técnico"); }, n: ["grupo tecnico", "atribuido - grupo tecnico", "technician group"] }, { k: "k", l: function () { return L("Technician", "Técnico"); }, n: ["tecnico", "atribuido - tecnico", "technician"] }
  ];
  function minutes(v) {
    if (v == null || v === "") return 0; if (typeof v === "number") return v > 20000 && v < 80000 ? Math.round((v - 25569) * 1440) - E0 : 0;
    const s = String(v).trim(); let m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/), a = m && [m[1], m[2], m[3], m[4], m[5]];
    if (!a) { m = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})(?:[ ,]+(\d{2}):(\d{2}))?/); a = m && [m[3], m[2], m[1], m[4], m[5]]; }
    return a ? Date.UTC(+a[0], a[1] - 1, +a[2], +(a[3] || 0), +(a[4] || 0)) / 60000 - E0 : 0;
  }
  function stOf(v) { const n = norm(v); return /novo|new/.test(n) ? "n" : /penden|espera|aguard|pending|waiting/.test(n) ? "p" : /soluc|resolv|solved/.test(n) ? "s" : /fechad|closed|encerr/.test(n) ? "c" : /atend|atrib|planej|process|andament|assigned|progress/.test(n) ? "d" : ""; }
  function clean(t) { const d = document.createElement("textarea"); let s = String(t || ""); if (/&#?\w+;/.test(s)) { d.innerHTML = s.replace(/</g, "&lt;"); s = d.value; } return s.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[e-mail]").replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[CPF]").replace(/\s+/g, " ").trim().slice(0, 160); }
  /* a title with a line break splits the ticket in two lines of the export: joins them again */
  function repair(raw, heads, cols) {
    let fixed = 0; const out = [], hi = heads.indexOf(cols.id), ti = heads.indexOf(cols.t);
    for (let i = 0; i < raw.length; i++) {
      const a = raw[i], b = raw[i + 1];
      if (b && ti === hi + 1 && String(a[cols.id]) !== "" && a[cols.o] === "" && a[cols.s] === "" && !/^\d+$/.test(String(b[cols.id]).trim())) { const r = {}; r[cols.id] = a[cols.id]; r[cols.t] = a[cols.t] + " " + b[cols.id]; for (let j = ti + 1; j < heads.length; j++) r[heads[j]] = b[heads[j - 1]]; if (minutes(r[cols.o])) { out.push(r); i++; fixed++; continue; } }
      out.push(a);
    }
    return { rows: out, fixed: fixed };
  }
  function parse(raw, heads, cols, states, year) {
    const R = repair(raw, heads, cols), rows = [], seen = {}, bad = [], g = function (r, k) { const v = cols[k] ? r[cols[k]] : ""; return v == null ? "" : v; }; let other = 0, dup = 0, ref = 0, neg = 0;
    const ent = {}; R.rows.forEach(function (r) { const e = String(g(r, "e")).trim(); if (e) { const x = e.split(" > ")[0]; ent[x] = (ent[x] || 0) + 1; } });
    const root = Object.keys(ent).length === 1 ? Object.keys(ent)[0] : "";
    R.rows.forEach(function (r) {
      const id = String(g(r, "id")).trim(), o = minutes(g(r, "o")), sv = String(g(r, "s")).trim(), s = states[sv];
      if (s === "skip") return; if (!id || !o || !s) { bad.push(id || "?"); return; } if (seen[id]) { dup++; return; } seen[id] = 1;
      let z = OPEN[s] ? 0 : minutes(g(r, "r")) || minutes(g(r, "x")); if (z && z < o) { z = o; neg++; } ref = Math.max(ref, o, z);
      if (year && dt(o).getUTCFullYear() !== year) { other++; return; }
      const tx = function (k) { return String(g(r, k)).trim(); }, e = tx("e");
      rows.push({ id: id, t: clean(g(r, "t")), s: s, y: tx("y"), p: tx("p"), e: root && e.indexOf(root + " > ") === 0 ? e.slice(root.length + 3) : e, l: tx("l"), c: tx("c"), g: tx("g"), k: tx("k"), o: o, r: z });
    });
    return { rows: rows, bad: bad, other: other, dup: dup, neg: neg, fixed: R.fixed, ref: ref, root: root };
  }
  function nice(s) { return String(s || "").toLowerCase().replace(/(^|\s)(\S+)/g, function (_, a, w) { return a + (/^(d[aeo]s?|e)$/.test(w) ? w : /^(abc|ti)$/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)); }); }
  function readXlsx(file) { const go = function () { return file.arrayBuffer().then(window.XLSXLite.read).then(function (wb) { return wb.rows(wb.SheetNames[0]); }); }; if (window.XLSXLite) return go(); return new Promise(function (res, rej) { const s = document.createElement("script"); s.src = "../assets/js/xlsx-lite.js"; s.onload = res; s.onerror = function () { rej(new Error(L("Could not load the Excel reader.", "Não foi possível carregar o leitor de Excel."))); }; document.head.appendChild(s); }).then(go); }
  function importDialog(preset, after) {
    const s = S(), STEPS = [L("File", "Arquivo"), L("Columns", "Colunas"), "Status", L("Review", "Revisão")], y0 = s.year || ((A.data().settings || {}).portfolio || {}).year || new Date().getFullYear();
    A.modal("<h2>" + IC("upload", 18) + " " + L("Import GLPI tickets", "Importar chamados do GLPI") + '</h2><ol class="pf-steps" id="tkSteps"></ol><form class="pl-form" id="tkImp"><div id="tkS0"><p class="muted small">' + L("Choose the file. You will review the columns, the statuses and the result before importing; nothing is saved until you confirm.", "Escolha o arquivo. Você revisa as colunas, os status e o resultado antes de importar; nada é gravado até confirmar.") + "</p><label>" + L("Year (opening date)", "Ano (data de abertura)") + '<input type="number" name="year" min="2000" max="2100" value="' + y0 + '"></label><label>' + L("File (.xlsx or .csv)", "Arquivo (.xlsx ou .csv)") + '<input type="file" name="file" accept=".xlsx,.csv"></label><div id="tkFile"></div></div><div id="tkPrev"></div><div class="pl-row-end"><button type="button" class="pl-btn" data-close>' + L("Cancel", "Cancelar") + '</button><button type="button" class="pl-btn" id="tkBack" hidden>' + L("Back", "Voltar") + '</button><button class="pl-btn primary" id="tkGo" disabled>' + L("Next", "Avançar") + "</button></div></form>", function (box, close) {
      const fm = box.querySelector("#tkImp"), prev = box.querySelector("#tkPrev"), go = box.querySelector("#tkGo"), back = box.querySelector("#tkBack"), fi = box.querySelector("#tkFile"), card = box.querySelector(".pl-card"); if (card) card.classList.add("pf-impcard"); box.onclick = null;
      let step = 0, raw = null, heads = [], cols = {}, states = {}, P = null, title = "", saving = false, file = ""; const saved = {}; (s.states || []).forEach(function (x) { saved[x.n] = x.s; });
      const val = function (v) { return typeof v === "number" && v > 20000 && v < 80000 && v % 1 ? fmt(minutes(v)) : String(v == null ? "" : v).trim(); };
      const cnt = function (h) { const o = {}; if (h) repair(raw, heads, cols).rows.forEach(function (r) { const v = String(r[h] == null ? "" : r[h]).trim(); o[v] = (o[v] || 0) + 1; }); return o; };
      const ok = function () { return step === 0 ? !!(raw && raw.length) : step === 1 ? F.every(function (x) { return !x.req || cols[x.k]; }) : step === 2 ? Object.keys(states).every(function (v) { return states[v]; }) : !!(P && P.rows.length && title.trim()); };
      const warn = function (t) { return '<p class="pf-warn">' + IC("alert", 14) + " " + t + "</p>"; };
      function dCols() { const un = heads.filter(function (h) { return !F.some(function (x) { return cols[x.k] === h; }); }); return '<p class="muted small">' + L("Check which column of the file fills each field. The examples come from your file.", "Confira qual coluna do arquivo preenche cada campo. Os exemplos vêm do seu arquivo.") + '</p><div class="pf-rev"><table class="rp-t"><thead><tr><th>' + L("Field", "Campo") + "</th><th>" + L("Column in the file", "Coluna do arquivo") + "</th><th>" + L("Examples", "Exemplos") + "</th></tr></thead><tbody>" + F.map(function (x) { const ex = []; for (let i = 0; cols[x.k] && i < raw.length && i < 400 && ex.length < 3; i++) { const v = val(raw[i][cols[x.k]]); if (v && ex.indexOf(v) < 0) ex.push(v); } return '<tr class="' + (x.req && !cols[x.k] ? "miss" : "") + '"><td><b>' + esc(x.l()) + "</b>" + (x.req ? " *" : "") + '</td><td><select data-col="' + x.k + '" aria-label="' + esc(x.l()) + '"><option value="">' + L("(not imported)", "(não importar)") + "</option>" + heads.map(function (h) { return '<option value="' + esc(h) + '"' + (cols[x.k] === h ? " selected" : "") + ">" + esc(h) + "</option>"; }).join("") + '</select></td><td class="ex">' + esc((x.k === "t" ? ex.map(clean) : ex).map(function (v) { return v.length > 44 ? v.slice(0, 43) + "…" : v; }).join(" · ")) + "</td></tr>"; }).join("") + "</tbody></table></div>" + (un.length ? '<p class="muted small">' + L("Columns that will not be imported: ", "Colunas que não serão importadas: ") + esc(un.join(", ")) + "</p>" : "") + '<p class="muted small">' + L("Privacy: the requester is not imported; e-mails and CPF numbers in titles are hidden. If titles name patients, choose “not imported” in Title.", "Privacidade: o requerente não é importado; e-mails e CPFs nos títulos são ocultados. Se os títulos citarem pacientes, escolha “não importar” em Título.") + "</p>"; }
      function dSt() { const c = cnt(cols.s); return '<p class="muted small">' + L("Choose how each status of the file appears.", "Escolha como cada status do arquivo aparece.") + '</p><div class="pf-rev"><table class="rp-t"><thead><tr><th>' + L("Status in the file", "Status no arquivo") + "</th><th>" + L("Tickets", "Chamados") + "</th><th>" + L("Appears as", "Aparece como") + "</th></tr></thead><tbody>" + Object.keys(states).map(function (v, i) { return '<tr class="' + (states[v] ? "" : "miss") + '"><td><b>' + esc(v || L("(empty)", "(vazio)")) + '</b></td><td class="num">' + num(c[v]) + '</td><td><select data-st="' + i + '" aria-label="' + esc(v) + '"><option value="">' + L("Choose…", "Escolha…") + "</option>" + ORD.map(function (k) { return '<option value="' + k + '"' + (states[v] === k ? " selected" : "") + ">" + esc(ST[k].n()) + "</option>"; }).join("") + '<option value="skip"' + (states[v] === "skip" ? " selected" : "") + ">" + L("Do not import", "Não importar") + "</option></select></td></tr>"; }).join("") + "</tbody></table></div>"; }
      function dRev() {
        const y = Number(fm.year.value) || y0; P = parse(raw, heads, cols, states, y); if (!title) title = s.title || L("Support results · ", "Resultados Suporte · ") + (nice(P.root) || ((A.data().settings || {}).portfolio || {}).org || "") + " " + y;
        const c = {}; P.rows.forEach(function (r) { c[r.s] = (c[r.s] || 0) + 1; }); const M = []; for (let m = 0; m < 12; m++) M.push(0); P.rows.forEach(function (r) { M[dt(r.o).getUTCMonth()]++; });
        return "<label>" + L("Title shown on the page and in the PDF", "Título que aparece na página e no PDF") + '<input id="tkTitle" maxlength="90" value="' + esc(title) + '"></label><div class="pf-prev"><p><b>' + num(P.rows.length) + "</b> " + L("tickets of ", "chamados de ") + y + (P.other ? " · " + num(P.other) + " " + L("of other years (left out)", "de outros anos (fora)") : "") + (s.on ? " · " + L("replace the ", "substituem os ") + num(s.n) + L(" imported before", " importados antes") : "") + '</p><div class="pf-kv">' + ORD.map(function (k) { return "<div><span>" + esc(ST[k].n()) + "</span><b>" + num(c[k]) + "</b></div>"; }).join("") + '</div><div class="rp-tw"><table class="rp-t tk-mt"><thead><tr>' + M.map(function (_, m) { return '<th class="mc">' + esc(mName(m)) + "</th>"; }).join("") + "</tr></thead><tbody><tr>" + M.map(function (x) { return '<td class="mc num">' + num(x) + "</td>"; }).join("") + "</tr></tbody></table></div>" + (P.fixed ? '<p class="muted small">' + P.fixed + " " + L("ticket(s) split by a line break in the title were joined again.", "chamado(s) quebrado(s) em duas linhas pelo título foram recompostos.") + "</p>" : "") + (P.bad.length ? warn(P.bad.length + " " + L("lines without number, date or status (ignored)", "linhas sem número, data ou status (ignoradas)") + ": " + esc(P.bad.slice(0, 4).join(", "))) : "") + (P.dup ? warn(P.dup + " " + L("repeated numbers (only the first is kept)", "números repetidos (fica só o primeiro)")) : "") + (P.neg ? warn(P.neg + " " + L("with a solution before the opening (counted as zero time)", "com solução antes da abertura (tempo contado como zero)")) : "") + "</div>";
      }
      function draw() {
        box.querySelector("#tkSteps").innerHTML = STEPS.map(function (n, i) { return '<li class="' + (i === step ? "on" : i < step ? "ok" : "") + '"' + (i === step ? ' aria-current="step"' : "") + "><b>" + (i < step ? "✓" : i + 1) + "</b> " + esc(n) + "</li>"; }).join("");
        box.querySelector("#tkS0").hidden = step !== 0; back.hidden = !step; prev.innerHTML = step ? [null, dCols, dSt, dRev][step]() : ""; go.textContent = step === 3 ? L("Confirm import", "Confirmar importação") : L("Next", "Avançar"); go.disabled = !ok();
        prev.querySelectorAll("[data-col]").forEach(function (x) { x.onchange = function () { cols[x.dataset.col] = x.value; draw(); }; }); const vs = Object.keys(states); prev.querySelectorAll("[data-st]").forEach(function (x) { x.onchange = function () { states[vs[+x.dataset.st]] = x.value; go.disabled = !ok(); x.closest("tr").classList.toggle("miss", !x.value); }; });
        const ti = prev.querySelector("#tkTitle"); if (ti) ti.oninput = function () { title = ti.value; go.disabled = !ok(); }; if (card) card.scrollTop = 0;
      }
      fm.file.onchange = function () {
        const fl = fm.file.files[0]; raw = null; go.disabled = true; if (!fl) return; file = fl.name; fi.innerHTML = '<p class="muted small">' + L("Reading…", "Lendo…") + "</p>";
        setTimeout(function () { (/\.csv$/i.test(fl.name) ? fl.text().then(window.CMPortfolio.csvRows) : readXlsx(fl)).then(function (r) {
          if (fm.file.files[0] !== fl) return; const o = {}; r.slice(0, 300).forEach(function (x) { Object.keys(x).forEach(function (k) { if (k !== "__line") o[k] = 1; }); }); heads = Object.keys(o); raw = r; const used = {};
          F.forEach(function (x) { let h = s.cols && heads.indexOf(s.cols[x.k]) >= 0 ? s.cols[x.k] : ""; for (let i = 0; !h && i < x.n.length; i++) h = heads.find(function (y) { return !used[y] && norm(y) === x.n[i]; }) || ""; cols[x.k] = h; if (h) used[h] = 1; });
          fi.innerHTML = r.length ? '<p class="small"><b>' + num(r.length) + "</b> " + L("rows", "linhas") + " · <b>" + heads.length + "</b> " + L("columns", "colunas") + "</p>" : warn(L("The file has no rows.", "O arquivo não tem linhas.")); go.disabled = !ok();
        }).catch(function (e) { fi.innerHTML = '<p class="d-err">' + esc(e.message) + "</p>"; }); }, 30);
      };
      back.onclick = function () { step--; draw(); };
      fm.onsubmit = function (e) {
        e.preventDefault(); if (saving || !ok()) return;
        if (step < 3) { step++; if (step === 2) { const c = cnt(cols.s), o = {}; Object.keys(c).forEach(function (v) { o[v] = states[v] || saved[v] || stOf(v); }); states = o; } draw(); return; }
        saving = true; go.disabled = back.disabled = true; go.textContent = L("Importing…", "Importando…");
        const y = Number(fm.year.value) || y0, at = Date.now(), cfg = { on: true, title: title.trim(), year: y, ref: P.ref, root: P.root, n: P.rows.length, at: at, by: A.me.email, file: file, cols: cols, states: Object.keys(states).map(function (v) { return { n: v, s: states[v] }; }) };
        const D = A.data(); const keep = A; A = Object.assign({}, keep, { data: function () { return { settings: Object.assign({}, D.settings, { tickets: cfg }) }; } }); cfg.sum = JSON.stringify(fullSum(P.rows, y)); A = keep;
        const rows = P.rows; gz(encode(rows)).then(function (z) { const u = {}; u["tickets"] = { z: z, n: rows.length, at: at, by: A.me.email, file: file }; u["data/settings/tickets"] = cfg; return A.db.ref("planning/" + A.ID).update(u); }).then(function () { pack = rows; packAt = at; f = f0(); page = 0; unit = ""; close(); A.toast(num(rows.length) + " " + L("tickets imported", "chamados importados")); A.go("portfolio"); if (after) after(); }, function (er) { saving = false; back.disabled = go.disabled = false; go.textContent = L("Confirm import", "Confirmar importação"); A.fail(er); });
      };
      draw(); if (preset) { const dt = new DataTransfer(); dt.items.add(preset); fm.file.files = dt.files; fm.file.onchange(); }
    });
  }
  window.CMTickets = { render: render, card: card, top: top, has: has, bind: bindCard, sumOf: sumOf, opened: opened, dur: dur, pdf: pdf, importDialog: function (api, file, after) { A = api; importDialog(file, after); } };
})();
