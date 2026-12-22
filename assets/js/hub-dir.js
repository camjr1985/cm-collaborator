/* CM Collaborator – module directory in the hub: every space (workspace) and its items, by company, inside each module.
 * Hub calls CMHubDir.draw(el, view, ctx). ctx = { wss, admin, me, A, isOwner, wsMods, plan, owned, createBoard(ws), createPlan(ws), toast, planLimit }.
 * Views: boards · plans · itsm · games · sst (hash #colaboracao · #planejamento · #itsm · #business-game · #saude). */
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
  const st = { co: "", q: "", empty: false };
  try { st.co = localStorage.getItem("cm:dirCo") || ""; } catch (e) { /* ignore */ }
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
      const seen = {}; Object.keys(C.wss).forEach(function (w) { ["itsm", "games"].forEach(function (k) { Object.keys(C.wss[w][k] || {}).forEach(function (i) { seen[i] = 1; }); }); });
      Object.keys(r[2]).forEach(function (i) { if (!seen[i]) shared.itsm[i] = r[2][i] || {}; }); Object.keys(r[3]).forEach(function (i) { if (!seen[i]) shared.games[i] = r[3][i] || {}; });
    });
    return loaded;
  }
  function itemsOf(w, m) {
    if (m.v === "sst") return sst[w] ? [{ id: w, title: LL("Work health & safety centre", "Central de Saúde e Segurança do Trabalho"), sub: "", created: 0 }] : [];
    const o = (C.wss[w] || {})[m.key] || {};
    return Object.keys(o).map(function (i) { const x = o[i] || {}; const me = m.v === "plans" ? ((window.PLAN_METHODS || {})[x.method] || {}).name : ""; return { id: i, title: x.title || i, sub: me || "", created: x.created || 0 }; }).sort(function (a, b) { return b.created - a.created || a.title.localeCompare(b.title); });
  }
  function companies() {
    const g = {}, add = function (k, label, kind, oid) { return g[k] || (g[k] = { k: k, label: label, kind: kind, oid: oid || "", ws: [] }); };
    Object.keys(orgs).forEach(function (o) { const nm = (orgs[o].info || {}).name || o; add("co:" + nm.toLowerCase(), nm, "co", o); });
    Object.keys(C.wss).forEach(function (w) {
      const i = C.wss[w].info || {}, co = String(i.orgName || (i.org && ((orgs[i.org] || {}).info || {}).name) || i.company || "").trim();
      if (co) { const x = add("co:" + co.toLowerCase(), co, "co", i.org); if (!x.oid && i.org) x.oid = i.org; x.ws.push(w); }
      else { const who = String(i.ownerEmail || i.createdBy || "").toLowerCase(), m = who ? (C.wss[w].members || {})[C.A.key(who)] : null; add("pe:" + (who || "-"), (m && m.name) || (who ? who.split("@")[0] : LL("no owner", "sem dono")), "pe").ws.push(w); }
    });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return a.kind !== b.kind ? (a.kind === "co" ? -1 : 1) : a.label.localeCompare(b.label); });
  }
  const nm = function (w) { return ((C.wss[w] || {}).info || {}).name || w; };
  function tabs() {
    return '<nav class="mdir-tabs no-i18n" aria-label="' + esc(LL("Modules", "Módulos")) + '">' + MODS.map(function (m) {
      const n = Object.keys(C.wss).reduce(function (a, w) { return a + itemsOf(w, m).length; }, 0) + Object.keys(shared[m.key] || {}).length;
      return '<a href="#' + m.hash + '"' + (m.v === VIEW ? ' class="on" aria-current="page"' : "") + '><span class="mod-tile-ic" data-m="' + m.mod + '">' + mic(m.mod, 16) + "</span>" + esc(m.n()) + "<small>" + n + "</small></a>";
    }).join("") + (VIEW ? '<a href="#" data-home>' + esc(LL("Show everything", "Ver tudo")) + "</a>" : "") + "</nav>";
  }
  function row(m, x) { return '<li><a href="' + m.page + encodeURIComponent(x.id) + '">' + esc(x.title) + '</a><span class="muted small">' + esc([x.sub, x.created ? new Date(x.created).toLocaleDateString(window.MB_LOCALE || "pt-BR") : ""].filter(Boolean).join(" · ")) + "</span></li>"; }
  function space(w, m) {
    const q = st.q, all = itemsOf(w, m), hitWs = q && nm(w).toLowerCase().indexOf(q) >= 0, it = q && !hitWs ? all.filter(function (x) { return x.title.toLowerCase().indexOf(q) >= 0; }) : all;
    const own = C.admin || C.isOwner(w, C.wss[w]), can = own && C.wsMods(C.wss[w]).indexOf(m.mod) >= 0;
    const others = MODS.map(function (o) { return { o: o, n: itemsOf(w, o).length }; }).filter(function (x) { return x.n && x.o.v !== m.v; });
    return { w: w, n: it.length, hit: !q || hitWs || it.length, html: '<section class="mdir-ws"><header><h4>' + esc(nm(w)) + "</h4>" + (can && !(m.v === "sst" && all.length) ? '<button class="btn sm" data-add="' + esc(w) + '">+ ' + esc(m.add()) + "</button>" : "") + "</header>" +
      (it.length ? "<ul>" + it.map(function (x) { return row(m, x); }).join("") + "</ul>" : '<p class="muted small">' + esc(LL("Nothing in this module yet.", "Nada neste módulo ainda.")) + "</p>") +
      (others.length ? '<p class="mdir-oth small"><span class="muted">' + esc(LL("Also here:", "Também aqui:")) + "</span> " + others.map(function (x) { return '<button data-go="' + x.o.hash + '" data-ws="' + esc(w) + '">' + esc(x.o.n()) + " " + x.n + "</button>"; }).join("") + "</p>" : "") + "</section>" };
  }
  function body() {
    const m = MODS.find(function (x) { return x.v === VIEW; }), cs = companies(); if (st.co && !cs.some(function (c) { return c.k === st.co; })) st.co = "";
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
        C.wss[id] = { info: Object.assign({ created: Date.now() }, inf) }; C.owned[id] = 1; if (o) { orgs[o].workspaces = orgs[o].workspaces || {}; orgs[o].workspaces[id] = { name: name }; st.co = "co:" + (inf.orgName || o).toLowerCase(); } else st.co = "";
        st.empty = true; close(); paint(); C.toast(LL("Space created", "Espaço criado") + ": " + name);
      }, function (er) { b.disabled = false; C.toast(er.message); });
    };
  }
  function addItem(w) {
    const m = MODS.find(function (x) { return x.v === VIEW; });
    if (m.v === "boards") return C.createBoard(w); if (m.v === "plans") return C.createPlan(w);
    const go = function () { location.href = m.v === "itsm" ? "../itsm/?new=" + encodeURIComponent(w) : m.v === "games" ? "../game/?new=1&ws=" + encodeURIComponent(w) : "../sst/?ws=" + encodeURIComponent(w); };
    if (!window.CMModules) return go();
    window.CMModules.has(m.mod, w).then(function (ok) { if (ok) go(); else window.CMModules.contact(m.mod, w); });
  }
  function paintBody() {
    const b = EL.querySelector(".mdir-b"); if (!b) return; b.innerHTML = body();
    b.querySelectorAll("[data-co]").forEach(function (x) { x.onclick = function () { st.co = x.dataset.co; try { localStorage.setItem("cm:dirCo", st.co); } catch (e) { /* ignore */ } paintBody(); }; });
    b.querySelectorAll("[data-add]").forEach(function (x) { x.onclick = function () { addItem(x.dataset.add); }; });
    b.querySelectorAll("[data-go]").forEach(function (x) { x.onclick = function () { location.hash = x.dataset.go; }; });
    const em = b.querySelector("[data-empty]"); if (em) em.onclick = function () { st.empty = true; paintBody(); };
  }
  function paint() {
    let n = EL.querySelector(".mdir"); if (!n) n = document.createElement("div"); const ub = EL.querySelector(".userbar"); if (!ub) return;
    if (VIEW ? n.nextElementSibling !== ub : ub.nextElementSibling !== n) ub.insertAdjacentElement(VIEW ? "beforebegin" : "afterend", n); /* inside a module the list comes first */
    n.className = "mdir no-i18n" + (VIEW ? "" : " home");
    const m = MODS.find(function (x) { return x.v === VIEW; });
    n.innerHTML = tabs() + (m ? '<div class="mdir-h"><h2>' + esc(m.n()) + '</h2><input type="search" placeholder="' + esc(LL("Search by name", "Buscar pelo nome")) + '" aria-label="' + esc(LL("Search by name", "Buscar pelo nome")) + '" value="' + esc(st.q) + '">' + (C.admin || targets().length || Object.keys(C.owned).length || !Object.keys(C.wss).length ? '<button class="btn primary sm" data-space>+ ' + esc(LL("New space", "Novo espaço")) + "</button>" : "") + '</div><div class="mdir-b"></div>' : "");
    const h = n.querySelector("[data-home]"); if (h) h.onclick = function (e) { e.preventDefault(); history.replaceState(null, "", location.pathname + location.search); C.home(); };
    const s = n.querySelector("input[type=search]"); if (s) s.oninput = function () { st.q = s.value.trim().toLowerCase(); paintBody(); };
    const sp = n.querySelector("[data-space]"); if (sp) sp.onclick = newSpace;
    if (m) paintBody();
  }
  window.CMHubDir = { MODS: MODS, draw: function (el, view, ctx) { EL = el; C = ctx; VIEW = view || ""; paint(); load().then(paint); } };
})();
