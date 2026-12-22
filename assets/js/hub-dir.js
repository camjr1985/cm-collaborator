/* CM Collaborator – module directory in the hub: every space (workspace) and its items, by company, inside each module.
 * Hub calls CMHubDir.draw(el, view, ctx). ctx = { wss, admin, me, A, isOwner, wsMods, plan, owned, createBoard(ws), createPlan(ws), toast, planLimit }.
 * Routes: #planejamento (every company) · #planejamento:<company> · #empresa:<company> (overview: spaces, items of every module, people).
 *         #espaco:<workspace> (one space: its modules, items and people).
 * Back: item → module list of its company → company overview → all companies. */
(function () {
  "use strict";
  const LL = function (en, pt) { return window.MBL ? window.MBL(en, pt) : (window.MB_LANG === "pt" ? pt : en); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  const MODS = [
    { v: "boards", mod: "collab", hash: "colaboracao", key: "boards", page: "../board/?id=", n: function () { return LL("Collaboration", "Colaboração"); }, add: function () { return LL("New board", "Novo quadro"); } },
    { v: "plans", mod: "planning", hash: "planejamento", key: "plannings", page: "../planning/?id=", n: function () { return LL("Planning", "Planejamento"); }, add: function () { return LL("New planning", "Novo planejamento"); } },
    { v: "itsm", mod: "itsm", hash: "itsm", key: "itsm", page: "../itsm/?id=", n: function () { return "ITSM"; }, add: function () { return LL("New service centre", "Nova central"); } },
    { v: "games", mod: "game", hash: "business-game", key: "games", page: "../game/?id=", n: function () { return "Business Game"; }, add: function () { return LL("New game", "Nova partida"); } },
    { v: "sst", mod: "sst", hash: "saude", key: "", page: "../sst/?ws=", n: function () { return LL("Health", "Saúde"); }, add: function () { return LL("Open health centre", "Abrir central de Saúde"); } }
  ];
  const st = { co: "", sp: "", q: "", empty: false };
  let ready = false;
  let C = null, EL = null, VIEW = "", orgs = {}, sst = {}, shared = { itsm: {}, games: {} }, loaded = null;
  const mic = function (id, z) { return window.CMModules && window.CMModules.icon ? window.CMModules.icon(id, z || 16) : ""; };

  function load() { /* companies, health licences and items shared with the person outside their workspaces */
    if (loaded) return loaded;
    const db = C.A.db(), once = function (p) { return db.ref(p).once("value").then(function (x) { return x.val() || {}; }, function () { return {}; }); };
    const orgP = C.admin ? once("orgs") : once("userOrgs/" + C.me).then(function (m) { return Promise.all(Object.keys(m).map(function (o) { return once("orgs/" + o).then(function (x) { return [o, x, m[o]]; }); })).then(function (r) { const o = {}; r.forEach(function (x) { if (x[1].info) { o[x[0]] = x[1]; o[x[0]]._role = x[2]; } }); return o; }); });
    const live = function (g) { return !!(g && g.on && (!g.until || g.until > Date.now())); };
    const entP = C.admin ? once("entitlements/ws") : Promise.all(Object.keys(C.wss).map(function (w) { return once("entitlements/ws/" + w).then(function (e) { return [w, e]; }); })).then(function (r) { const o = {}; r.forEach(function (x) { o[x[0]] = x[1]; }); return o; });
    loaded = Promise.all([orgP, entP, once("userItsm/" + C.me), once("userGames/" + C.me)]).then(function (r) {
      orgs = r[0]; Object.keys(r[1]).forEach(function (w) { if (live((r[1][w] || {}).sst)) sst[w] = 1; });
      /* company owner / admin: every space of the company, even the ones they were not invited to */
      const miss = []; if (!C.admin) Object.keys(orgs).forEach(function (o) { if (orgs[o]._role === "owner" || orgs[o]._role === "admin") Object.keys(orgs[o].workspaces || {}).forEach(function (w) { if (!C.wss[w]) miss.push(w); }); });
      return Promise.all(miss.map(function (w) { return Promise.all([once("workspaces/" + w), once("entitlements/ws/" + w)]).then(function (x) { if (x[0].info) C.wss[w] = x[0]; if (live(x[1].sst)) sst[w] = 1; }); })).then(function () { return r; });
    }).then(function (r) {
      const seen = {}; Object.keys(C.wss).forEach(function (w) { ["itsm", "games"].forEach(function (k) { Object.keys(C.wss[w][k] || {}).forEach(function (i) { seen[i] = 1; }); }); });
      Object.keys(r[2]).forEach(function (i) { if (!seen[i]) shared.itsm[i] = r[2][i] || {}; }); Object.keys(r[3]).forEach(function (i) { if (!seen[i]) shared.games[i] = r[3][i] || {}; });
    });
    return loaded;
  }
  function canOpen(w) { const x = C.wss[w] || {}, m = (x.members || {})[C.me]; return C.admin || C.isOwner(w, x) || !!(m && (!m.expires || m.expires > Date.now())); }
  function manages(w) { const o = ((C.wss[w] || {}).info || {}).org, r = o && orgs[o] && orgs[o]._role; return C.admin || C.isOwner(w, C.wss[w]) || r === "owner" || r === "admin"; }
  function go(view, co) { const m = MODS.find(function (x) { return x.v === view; }), h = "#" + (view === "company" ? "empresa" : m ? m.hash : "") + (co ? ":" + encodeURIComponent(co) : ""); if (location.hash === h) paint(); else location.hash = h; }
  function spUrl(w) { return "#espaco:" + encodeURIComponent(w); }
  function url(view, co) { const m = MODS.find(function (x) { return x.v === view; }); return "#" + (view === "company" ? "empresa" : m.hash) + (co ? ":" + encodeURIComponent(co) : ""); }
  /* people of a space: members + the owner */
  function peopleOf(w) {
    const x = C.wss[w] || {}, i = x.info || {}, o = {};
    Object.keys(x.members || {}).forEach(function (k) { const m = x.members[k] || {}; o[k] = { k: k, email: m.email || k.replace(/,/g, "."), name: m.name || "", role: m.role || "viewer", expires: m.expires || 0 }; });
    if (i.owner) o[i.owner] = Object.assign({ k: i.owner, email: i.ownerEmail || i.owner.replace(/,/g, "."), name: "" }, o[i.owner], { role: "owner", expires: 0 });
    return Object.keys(o).map(function (k) { return o[k]; });
  }
  const ROLE = { owner: function () { return LL("Owner", "Dono"); }, admin: function () { return LL("Administrator", "Administrador"); }, billing: function () { return LL("Billing", "Cobrança"); }, editor: function () { return LL("Editor", "Editor"); }, viewer: function () { return LL("Reader", "Leitor"); } };
  const role = function (r) { return ROLE[r] ? ROLE[r]() : r; };
  const until = function (p) { return p.expires ? (p.expires < Date.now() ? LL("expired", "expirado") : LL("until ", "até ") + new Date(p.expires).toLocaleDateString(window.MB_LOCALE || "pt-BR")) : ""; };
  function join(w) { /* company admin gives himself access to a space of the company */
    const u = {}, me = C.A.user(), mem = { email: me.email, name: me.displayName || me.email.split("@")[0], role: "editor", invitedBy: me.email };
    u["workspaces/" + w + "/members/" + C.me] = Object.assign({ invitedAt: window.firebase.database.ServerValue.TIMESTAMP }, mem); u["userWorkspaces/" + C.me + "/" + w] = { name: nm(w) };
    C.A.db().ref().update(u).then(function () { C.wss[w].members = C.wss[w].members || {}; C.wss[w].members[C.me] = mem; paint(); C.toast(LL("Access granted", "Acesso liberado") + ": " + nm(w)); }, function (e) { C.toast(e.message); });
  }
  function itemsOf(w, m) {
    if (m.v === "sst") return sst[w] ? [{ id: w, title: LL("Work health & safety centre", "Central de Saúde e Segurança do Trabalho"), sub: "", created: 0 }] : [];
    const o = (C.wss[w] || {})[m.key] || {};
    return Object.keys(o).map(function (i) { const x = o[i] || {}; const me = m.v === "plans" ? ((window.PLAN_METHODS || {})[x.method] || {}).name : ""; return { id: i, title: x.title || i, sub: me || "", created: x.created || 0 }; }).sort(function (a, b) { return b.created - a.created || a.title.localeCompare(b.title); });
  }
  function companies() {
    const g = {}, add = function (k, label, kind, oid) { return g[k] || (g[k] = { k: k, label: label, kind: kind, oid: oid || "", ws: [] }); };
    Object.keys(orgs).forEach(function (o) { const nm = (orgs[o].info || {}).name || o; add(o, nm, "co", o); });
    Object.keys(C.wss).forEach(function (w) {
      const i = C.wss[w].info || {}, co = String(i.orgName || (i.org && ((orgs[i.org] || {}).info || {}).name) || i.company || "").trim();
      if (co) { const same = !i.org && Object.keys(g).find(function (k) { return g[k].kind === "co" && g[k].label.toLowerCase() === co.toLowerCase(); }); add(i.org || same || "co~" + co.toLowerCase(), co, "co", i.org).ws.push(w); }
      else { const who = String(i.ownerEmail || i.createdBy || "").toLowerCase(), m = who ? (C.wss[w].members || {})[C.A.key(who)] : null; add("pe~" + (who || "-"), (m && m.name) || (who ? who.split("@")[0] : LL("no owner", "sem dono")), "pe").ws.push(w); }
    });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return a.kind !== b.kind ? (a.kind === "co" ? -1 : 1) : a.label.localeCompare(b.label); });
  }
  const nm = function (w) { return ((C.wss[w] || {}).info || {}).name || w; };
  function tabs() {
    return '<nav class="mdir-tabs no-i18n" aria-label="' + esc(LL("Modules", "Módulos")) + '">' + MODS.map(function (m) {
      const cc = st.co && companies().find(function (c) { return c.k === st.co; }), n = (cc ? cc.ws : Object.keys(C.wss)).reduce(function (a, w) { return a + itemsOf(w, m).length; }, 0) + (cc ? 0 : Object.keys(shared[m.key] || {}).length);
      return '<a href="' + esc(url(m.v, st.co)) + '"' + (m.v === VIEW ? ' class="on" aria-current="page"' : "") + '><span class="mod-tile-ic" data-m="' + m.mod + '">' + mic(m.mod, 16) + "</span>" + esc(m.n()) + "<small>" + n + "</small></a>";
    }).join("") + (VIEW && !st.co ? '<a href="#" data-home>' + esc(LL("Show everything", "Ver tudo")) + "</a>" : "") + "</nav>";
  }
  function row(m, x, closed) { return '<li>' + (closed ? "<b>" + esc(x.title) + "</b>" : '<a href="' + m.page + encodeURIComponent(x.id) + '">' + esc(x.title) + "</a>") + '<span class="muted small">' + esc([x.sub, x.created ? new Date(x.created).toLocaleDateString(window.MB_LOCALE || "pt-BR") : ""].filter(Boolean).join(" · ")) + "</span></li>"; }
  function peopleLine(w) { /* access is by space: whoever is in it opens all its items */
    if (!manages(w)) return ""; const p = peopleOf(w);
    return '<details class="mdir-pp"><summary>' + p.length + " " + esc(p.length === 1 ? LL("person with access", "pessoa com acesso") : LL("people with access", "pessoas com acesso")) + "</summary><ul>" + p.map(function (x) { return "<li><span>" + esc(x.name || x.email) + (x.name ? ' <small class="muted">' + esc(x.email) + "</small>" : "") + '</span><span class="muted small">' + esc([role(x.role), until(x)].filter(Boolean).join(" · ")) + "</span></li>"; }).join("") + "</ul></details>";
  }
  /* company overview: totals, items of every module by space, people */
  function overview(c) {
    const ws = c.ws.slice().sort(function (a, b) { return nm(a).localeCompare(nm(b)); }), q = st.q, has = function (t) { return !q || String(t).toLowerCase().indexOf(q) >= 0; };
    const tot = function (m) { return ws.reduce(function (a, w) { return a + itemsOf(w, m).length; }, 0); };
    const mods = MODS.map(function (m) {
      const rows = ws.map(function (w) { const it = itemsOf(w, m).filter(function (x) { return has(x.title) || has(nm(w)); }); return it.length ? '<div class="mdir-sp"><h5>' + (c.space ? "" : '<a href="' + esc(spUrl(w)) + '">' + esc(nm(w)) + "</a>") + (!canOpen(w) && manages(w) ? ' <button class="btn sm" data-join="' + esc(w) + '">' + esc(LL("Give me access", "Liberar meu acesso")) + "</button>" : "") + "</h5><ul>" + it.map(function (x) { return row(m, x, !canOpen(w)); }).join("") + "</ul></div>" : ""; }).join("");
      return q && !rows ? "" : '<section class="mdir-ws" id="md-' + m.v + '"><header><h4><span class="mod-tile-ic" data-m="' + m.mod + '">' + mic(m.mod, 16) + "</span> " + esc(m.n()) + ' <small class="muted">' + tot(m) + '</small></h4>' + (!c.space ? '<a class="btn sm" href="' + esc(url(m.v, c.k)) + '">' + esc(LL("Open module", "Abrir módulo")) + "</a>" : (C.admin || C.isOwner(ws[0], C.wss[ws[0]])) && C.wsMods(C.wss[ws[0]]).indexOf(m.mod) >= 0 && !(m.v === "sst" && tot(m)) ? '<button class="btn sm" data-add="' + esc(ws[0]) + '" data-mod="' + m.v + '">+ ' + esc(m.add()) + "</button>" : "") + "</header>" + (rows || '<p class="muted small">' + esc(LL("Nothing in this module yet.", "Nada neste módulo ainda.")) + "</p>") + "</section>";
    }).join("");
    const mg = C.admin || (c.oid && orgs[c.oid] && /owner|admin/.test(orgs[c.oid]._role || "")) || (ws.length && ws.every(manages)); let ppl = "", np = 0;
    if (mg) {
      const P = {}, adm = (orgs[c.oid] || {}).admins || {}, get = function (k, e, n) { const p = P[k] || (P[k] = { k: k, email: e, name: "", sp: [] }); if (n && !p.name) p.name = n; return p; };
      ws.forEach(function (w) { peopleOf(w).forEach(function (x) { get(x.k, x.email, x.name).sp.push({ w: w, role: x.role, x: x }); }); });
      if (!c.space) Object.keys(adm).forEach(function (k) { get(k, k.replace(/,/g, "."), "").co = adm[k]; });
      const all = Object.keys(P).map(function (k) { return P[k]; }).sort(function (a, b) { return (a.name || a.email).localeCompare(b.name || b.email); }); np = all.length;
      const vis = all.filter(function (p) { return has(p.name) || has(p.email) || p.sp.some(function (s) { return has(nm(s.w)); }); });
      ppl = '<section class="mdir-ws" id="mdPeople"><header><h4>' + esc(LL("People", "Usuários")) + ' <small class="muted">' + np + '</small></h4><a class="btn sm" href="../admin/">' + esc(LL("Manage people", "Gerenciar usuários")) + '</a></header><p class="muted small">' + esc(LL("Access is by space: whoever is in a space opens every item in it.", "O acesso é por espaço: quem está num espaço abre todos os itens dele.")) + "</p>" +
        vis.map(function (p) {
          const live = p.sp.filter(function (s) { return !s.x.expires || s.x.expires > Date.now(); }), mm = MODS.map(function (m) { return { m: m, l: live.reduce(function (a, s) { return a.concat(itemsOf(s.w, m)); }, []) }; }).filter(function (x) { return x.l.length; });
          return '<details class="mdir-pp"><summary><b>' + esc(p.name || p.email) + "</b>" + (p.name ? ' <small class="muted">' + esc(p.email) + "</small>" : "") + (p.co ? ' <span class="own-tag">' + esc(role(p.co) + " · " + LL("company", "empresa")) + "</span>" : "") + ' <small class="muted">' + esc([p.sp.length + " " + (p.sp.length === 1 ? LL("space", "espaço") : LL("spaces", "espaços"))].concat(mm.map(function (x) { return x.m.n() + " " + x.l.length; })).join(" · ")) + "</small></summary>" +
            "<ul>" + p.sp.map(function (s) { return "<li><span>" + esc(nm(s.w)) + '</span><span class="muted small">' + esc([role(s.role), until(s.x)].filter(Boolean).join(" · ")) + "</span></li>"; }).join("") + "</ul>" + mm.map(function (x) { return '<p class="small"><span class="muted">' + esc(x.m.n()) + ":</span> " + x.l.map(function (y) { return esc(y.title); }).join(" · ") + "</p>"; }).join("") + "</details>";
        }).join("") + "</section>";
    }
    const tile = function (n, l, h) { return '<a class="mdir-tile" href="' + esc(h) + '"><b>' + n + "</b><span>" + esc(l) + "</span></a>"; };
    return '<div class="mdir-tiles">' + (c.space ? "" : tile(ws.length, LL("Spaces", "Espaços"), "#mdSpaces")) + MODS.map(function (m) { return tile(tot(m), m.n(), c.space ? "#md-" + m.v : url(m.v, c.k)); }).join("") + (mg ? tile(np, LL("People", "Usuários"), "#mdPeople") : "") + "</div>" +
      (c.space ? "" : '<section class="mdir-ws" id="mdSpaces"><header><h4>' + esc(LL("Spaces", "Espaços")) + ' <small class="muted">' + ws.length + "</small></h4></header>" + (ws.length ? "<ul>" + ws.filter(function (w) { return has(nm(w)); }).map(function (w) { return '<li><a href="' + esc(spUrl(w)) + '">' + esc(nm(w)) + '</a><span class="muted small">' + esc([String((C.wss[w].info || {}).group || "")].concat(MODS.map(function (m) { const n = itemsOf(w, m).length; return n ? m.n() + " " + n : ""; }), manages(w) ? [peopleOf(w).length + " " + (peopleOf(w).length === 1 ? LL("person", "usuário") : LL("people", "usuários"))] : []).filter(Boolean).join(" · ")) + "</span></li>"; }).join("") + "</ul>" : '<p class="muted small">' + esc(LL("This company has no spaces yet.", "Esta empresa ainda não tem espaços.")) + "</p>") + "</section>") + mods + ppl;
  }
  function space(w, m) {
    const q = st.q, all = itemsOf(w, m), hitWs = q && nm(w).toLowerCase().indexOf(q) >= 0, it = q && !hitWs ? all.filter(function (x) { return x.title.toLowerCase().indexOf(q) >= 0; }) : all;
    const own = C.admin || C.isOwner(w, C.wss[w]), can = own && C.wsMods(C.wss[w]).indexOf(m.mod) >= 0;
    const others = MODS.map(function (o) { return { o: o, n: itemsOf(w, o).length }; }).filter(function (x) { return x.n && x.o.v !== m.v; });
    return { w: w, n: it.length, hit: !q || hitWs || it.length, html: '<section class="mdir-ws"><header><h4><a href="' + esc(spUrl(w)) + '">' + esc(nm(w)) + "</a></h4>" + (!canOpen(w) && manages(w) ? '<button class="btn sm" data-join="' + esc(w) + '">' + esc(LL("Give me access", "Liberar meu acesso")) + "</button>" : "") + (can && !(m.v === "sst" && all.length) ? '<button class="btn sm" data-add="' + esc(w) + '">+ ' + esc(m.add()) + "</button>" : "") + "</header>" +
      (it.length ? "<ul>" + it.map(function (x) { return row(m, x, !canOpen(w)); }).join("") + "</ul>" : '<p class="muted small">' + esc(LL("Nothing in this module yet.", "Nada neste módulo ainda.")) + "</p>") +
      (others.length ? '<p class="mdir-oth small"><span class="muted">' + esc(LL("Also here:", "Também aqui:")) + "</span> " + others.map(function (x) { return '<button data-go="' + x.o.hash + '" data-ws="' + esc(w) + '">' + esc(x.o.n()) + " " + x.n + "</button>"; }).join("") + "</p>" : "") + peopleLine(w) + "</section>" };
  }
  function body() {
    const m = MODS.find(function (x) { return x.v === VIEW; }), cs = companies();
    const count = function (c) { return c.ws.reduce(function (a, w) { return a + itemsOf(w, m).length; }, 0); };
    const cur = cs.filter(function (c) { return !st.co || c.k === st.co; }); let hidden = 0, sh = "";
    const html = cur.map(function (c) {
      const sp = c.ws.slice().sort(function (a, b) { return nm(a).localeCompare(nm(b)); }).map(function (w) { return space(w, m); }).filter(function (s) { return s.hit; });
      const vis = sp.filter(function (s) { return s.n || st.co || st.empty || st.q; }); hidden += sp.length - vis.length;
      if (!vis.length && !st.co) return "";
      const areas = {}; vis.forEach(function (s) { const a = String((C.wss[s.w].info || {}).group || "").trim(); (areas[a] = areas[a] || []).push(s.html); });
      return '<div class="mdir-co"><h3><span class="ws-group-tag">' + esc(c.kind === "co" ? LL("Company", "Empresa") : LL("Personal", "Pessoal")) + "</span> " + esc(c.label) + "</h3>" + (vis.length ? Object.keys(areas).sort(function (a, b) { return a === "" ? 1 : b === "" ? -1 : a.localeCompare(b); }).map(function (a) { return (a ? '<h5>' + esc(a) + "</h5>" : "") + areas[a].join(""); }).join("") : '<p class="muted">' + esc(LL("This company has no spaces yet.", "Esta empresa ainda não tem espaços.")) + "</p>") + "</div>";
    }).join("");
    const s = shared[m.key] || {}, ids = Object.keys(s).filter(function (i) { return !st.q || String(s[i].title || i).toLowerCase().indexOf(st.q) >= 0; });
    if (ids.length && !st.co) sh = '<div class="mdir-co"><h3>' + esc(LL("Shared with me", "Compartilhados comigo")) + '</h3><section class="mdir-ws"><ul>' + ids.map(function (i) { return row(m, { id: i, title: s[i].title || i, sub: "", created: 0 }); }).join("") + "</ul></section></div>";
    const opt = function (k, l, n) { return '<button data-co="' + esc(k) + '"' + (st.co === k ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + "><span>" + esc(l) + "</span><small>" + n + "</small></button>"; };
    return '<div class="mdir-cos" role="group" aria-label="' + esc(LL("Companies", "Empresas")) + '">' + opt("", LL("All companies", "Todas as empresas"), cs.reduce(function (a, c) { return a + count(c); }, 0)) + cs.map(function (c) { return opt(c.k, c.label, count(c)); }).join("") + "</div>" +
      '<div class="mdir-list">' + (html + sh || '<p class="muted">' + esc(LL("Nothing found.", "Nada encontrado.")) + "</p>") + (hidden ? '<button class="btn sm" data-empty>' + esc(LL("Show spaces without items in this module", "Mostrar espaços sem itens neste módulo")) + " (" + hidden + ")</button>" : "") + "</div>";
  }
  function targets() { /* companies where the person may create a space */
    return Object.keys(orgs).filter(function (o) { return C.admin || orgs[o]._role === "owner" || orgs[o]._role === "admin"; }).sort(function (a, b) { return ((orgs[a].info || {}).name || "").localeCompare((orgs[b].info || {}).name || ""); });
  }
  function newSpace() {
    const T = targets(), cur = companies().find(function (c) { return c.k === st.co; });
    document.body.insertAdjacentHTML("beforeend", '<div class="modal-lite" id="spDlg"><div class="card"><h2>' + esc(LL("New space", "Novo espaço")) + '</h2><p class="muted small">' + esc(LL("A space (workspace) holds the boards, plannings and other modules of a team.", "Um espaço (workspace) reúne os quadros, planejamentos e demais módulos de uma equipe.")) + '</p><form id="spF"><label class="lbl-f">' + esc(LL("Name", "Nome")) + '<input name="n" required maxlength="80" autocomplete="off"></label>' +
      '<label class="lbl-f">' + esc(LL("Company", "Empresa")) + '<select name="o" class="no-i18n">' + T.map(function (o) { return '<option value="' + esc(o) + '"' + (cur && cur.oid === o ? " selected" : "") + ">" + esc((orgs[o].info || {}).name || o) + "</option>"; }).join("") + '<option value=""' + (cur && cur.oid && T.indexOf(cur.oid) >= 0 ? "" : " selected") + ">" + esc(LL("No company (personal)", "Sem empresa (pessoal)")) + '</option></select></label><label class="lbl-f" id="spA">' + esc(LL("Area (optional)", "Área (opcional)")) + '<select name="a" class="no-i18n"></select></label>' +
      '<div class="row-end"><button type="button" class="btn" data-x>' + esc(LL("Cancel", "Cancelar")) + '</button><button class="btn primary">' + esc(LL("Create space", "Criar espaço")) + "</button></div></form></div></div>");
    const d = document.getElementById("spDlg"), f = document.getElementById("spF"), close = function () { d.remove(); };
    d.querySelector("[data-x]").onclick = close; d.onclick = function (e) { if (e.target === d) close(); }; f.n.focus();
    const areas = function () { const r = ((orgs[f.o.value] || {}).areas) || {}; f.a.innerHTML = '<option value="">' + esc(LL("General (no area)", "Geral (sem área)")) + "</option>" + Object.keys(r).filter(function (k) { return r[k] && r[k].name; }).map(function (k) { return '<option value="' + esc(k) + '">' + esc(r[k].name) + "</option>"; }).join(""); d.querySelector("#spA").hidden = !f.o.value || f.a.options.length < 2; };
    f.o.onchange = areas; areas();
    f.onsubmit = function (e) {
      e.preventDefault(); const name = f.n.value.trim(), o = f.o.value, b = f.querySelector(".primary"); if (!name || b.disabled) return;
      if (o && !C.admin) { const pl = (window.CM_PLANS || {})[(orgs[o].info || {}).plan]; if (pl && Object.keys(orgs[o].workspaces || {}).length >= pl.workspaces) { close(); return C.planLimit(LL("The company plan allows ", "O plano da empresa permite ") + pl.workspaces + " workspaces."); } }
      if (!o && !C.admin && C.plan && Object.keys(C.owned).length >= C.plan.workspaces) { close(); return C.planLimit(LL("Your plan allows ", "Seu plano permite ") + C.plan.workspaces + " workspaces."); }
      const id = (name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "workspace") + "-" + Math.random().toString(36).slice(2, 6), u = {}, me = C.A.user();
      const inf = { name: name, createdBy: me.email, owner: C.me, ownerEmail: me.email };
      if (o) { inf.org = o; inf.orgName = (orgs[o].info || {}).name || null; if (f.a.value) { inf.areaId = f.a.value; inf.group = orgs[o].areas[f.a.value].name; } u["orgs/" + o + "/workspaces/" + id] = { name: name }; }
      u["workspaces/" + id + "/info"] = Object.assign({ created: window.firebase.database.ServerValue.TIMESTAMP }, inf); u["userWorkspaces/" + C.me + "/" + id] = { name: name, owner: true };
      b.disabled = true;
      C.A.db().ref().update(u).then(function () {
        C.wss[id] = { info: Object.assign({ created: Date.now() }, inf) }; C.owned[id] = 1; if (o) { orgs[o].workspaces = orgs[o].workspaces || {}; orgs[o].workspaces[id] = { name: name }; go(VIEW === "space" ? "company" : VIEW, o); } else go(VIEW === "company" || VIEW === "space" ? "plans" : VIEW, "");
        st.empty = true; close(); C.toast(LL("Space created", "Espaço criado") + ": " + name);
      }, function (er) { b.disabled = false; C.toast(er.message); });
    };
  }
  function addItem(w, v) {
    const m = MODS.find(function (x) { return x.v === (v || VIEW); });
    if (m.v === "boards") return C.createBoard(w); if (m.v === "plans") return C.createPlan(w);
    const go = function () { location.href = m.v === "itsm" ? "../itsm/?new=" + encodeURIComponent(w) : m.v === "games" ? "../game/?new=1&ws=" + encodeURIComponent(w) : "../sst/?ws=" + encodeURIComponent(w); };
    if (!window.CMModules) return go();
    window.CMModules.has(m.mod, w).then(function (ok) { if (ok) go(); else window.CMModules.contact(m.mod, w); });
  }
  function paintBody() {
    const b = EL.querySelector(".mdir-b"); if (!b) return; const cc = companies().find(function (c) { return c.k === st.co; });
    const one = VIEW === "company" || VIEW === "space"; if (one) b.classList.add("one"); b.innerHTML = one ? (cc && (VIEW !== "space" || C.wss[st.sp]) ? overview(VIEW === "space" ? Object.assign({}, cc, { ws: [st.sp], space: true }) : cc) : '<p class="muted">' + esc(ready ? LL("You do not have access to this company.", "Você não tem acesso a esta empresa.") : LL("Loading…", "Carregando…")) + "</p>") : body();
b.querySelectorAll("[data-co]").forEach(function (x) { x.onclick = function () { go(VIEW, x.dataset.co); }; });
    b.querySelectorAll("[data-join]").forEach(function (x) { x.onclick = function () { x.disabled = true; join(x.dataset.join); }; });
    b.querySelectorAll('a[href^="#md"]').forEach(function (x) { x.onclick = function (e) { e.preventDefault(); const t = document.getElementById(x.getAttribute("href").slice(1)); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }; });
    b.querySelectorAll("[data-add]").forEach(function (x) { x.onclick = function () { addItem(x.dataset.add, x.dataset.mod); }; });
    b.querySelectorAll("[data-go]").forEach(function (x) { x.onclick = function () { const m = MODS.find(function (y) { return y.hash === x.dataset.go; }); go(m.v, st.co); }; });
    const em = b.querySelector("[data-empty]"); if (em) em.onclick = function () { st.empty = true; paintBody(); };
  }
  function paint() {
    if (VIEW === "space") { const h = companies().find(function (c) { return c.ws.indexOf(st.sp) >= 0; }); st.co = h ? h.k : ""; }
    let n = EL.querySelector(".mdir"); if (!n) n = document.createElement("div"); const ub = EL.querySelector(".userbar"); if (!ub) return;
    if (VIEW ? n.nextElementSibling !== ub : ub.nextElementSibling !== n) ub.insertAdjacentElement(VIEW ? "beforebegin" : "afterend", n); /* inside a module the list comes first */
    n.className = "mdir no-i18n" + (VIEW ? "" : " home");
    const m = MODS.find(function (x) { return x.v === VIEW; }) || (VIEW === "space" ? { n: function () { return nm(st.sp); } } : VIEW === "company" ? { n: function () { return cc ? cc.label : LL("Company", "Empresa"); } } : null), cs = companies(), cc = cs.find(function (c) { return c.k === st.co; });
    const bk = !VIEW ? "" : VIEW === "company" ? (cs.length > 1 ? '<a class="mdir-back" href="#" data-home>← ' + esc(LL("All companies", "Todas as empresas")) + "</a>" : '<a class="mdir-back" href="#" data-home>← ' + esc(LL("My boards", "Meus quadros")) + "</a>") : st.co ? '<a class="mdir-back" href="' + esc(url("company", st.co)) + '">← ' + esc(LL("Overview of ", "Visão geral de ") + (cc ? cc.label : "")) + "</a>" : "";
    const hc = !VIEW && cs.some(function (c) { return c.kind === "co"; }) ? '<p class="mdir-oth mdir-hc"><span class="muted small">' + esc(LL("Companies:", "Empresas:")) + "</span> " + cs.filter(function (c) { return c.kind === "co"; }).map(function (c) { return '<a href="' + esc(url("company", c.k)) + '">' + esc(c.label) + "</a>"; }).join("") + "</p>" : "";
    n.innerHTML = bk + (VIEW === "company" || VIEW === "space" ? "" : tabs()) + hc + (m ? '<div class="mdir-h"><h2>' + esc(m.n()) + (cc && VIEW !== "company" ? ' <small class="muted">· ' + esc(cc.label) + "</small>" : "") + '</h2><input type="search" placeholder="' + esc(LL("Search by name", "Buscar pelo nome")) + '" aria-label="' + esc(LL("Search by name", "Buscar pelo nome")) + '" value="' + esc(st.q) + '">' + (C.admin || targets().length || Object.keys(C.owned).length || !Object.keys(C.wss).length ? '<button class="btn primary sm" data-space>+ ' + esc(LL("New space", "Novo espaço")) + "</button>" : "") + '</div><div class="mdir-b"></div>' : "");
    n.querySelectorAll("[data-home]").forEach(function (h) { h.onclick = function (e) { e.preventDefault(); history.replaceState(null, "", location.pathname + location.search); C.home(); }; });
    const s = n.querySelector("input[type=search]"); if (s) s.oninput = function () { st.q = s.value.trim().toLowerCase(); paintBody(); };
    const sp = n.querySelector("[data-space]"); if (sp) sp.onclick = newSpace;
    if (m) paintBody();
  }
  window.CMHubDir = { MODS: MODS, draw: function (el, view, ctx, co) { EL = el; C = ctx; VIEW = view || ""; if (VIEW === "space") { st.sp = co || ""; st.co = ""; } else st.co = co || ""; st.q = ""; paint(); load().then(function () { ready = true; paint(); }); } };
})();
