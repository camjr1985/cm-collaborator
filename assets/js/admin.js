/* CM Collaborator – Administration: workspaces, boards and people (admins only; enforced by database.rules.json) */
(function () {
  "use strict";
  const UI = function (s) { return typeof window !== "undefined" && window.CMUI ? window.CMUI.literal(s) : s; };
  const A = window.CMAuth;
  const el = document.getElementById("admin");
  const t = function (s) { return (window.MBt || String)(s); };
  const PT = window.MB_LANG === "pt";
  const TEMPLATES = (window.MBTemplateList ? window.MBTemplateList() : [{ id: "persona", name: "Persona Map + Priority Map" }, { id: "blank", name: "Blank board" }]).map(function (x) { return [x.id, x.name]; });
  let db, me, accounts = {}, invites = {}, NEWP = false, ws = {}, ent = { ws: {}, users: {} }, modReq = {}, feedback = {}, signups = {}, signupWs = null, signupDays = null, plans = {}, announcement = null, OWNER = false, PLAN = null, MEK = null, orgs = {}, myOrgs = {}, CUR_ORG = null;
  const DAY = 86400000;
  function daysLeft(exp) { return Math.ceil((exp - Date.now()) / DAY); }
  function fmtDate(ts) { return new Date(ts).toLocaleDateString(window.MB_LOCALE || (PT ? "pt-BR" : "en-GB"), { day: "2-digit", month: "short", year: "numeric" }); }
  function expiryBadge(m) {
    if (!m.expires) return '<span class="xp none">' + t("Full access") + "</span>";
    const d = daysLeft(m.expires);
    if (d <= 0) return '<span class="xp off">' + t("Expired") + " · " + fmtDate(m.expires) + "</span>";
    return '<span class="xp' + (d <= 2 ? " soon" : "") + '">' + (PT ? d + (d === 1 ? UI(" dia") : UI(" dias")) + UI(" · até ") : d + (d === 1 ? " day" : " days") + " left · until ") + fmtDate(m.expires) + "</span>";
  }
  function daysSelect(name, val) {
    return '<select name="' + name + '" aria-label="' + esc(t("Access period")) + '">' + [[7, "Temporary · 7 days"], [14, "Temporary · 14 days"], [30, "Temporary · 30 days"], [0, "Full access (no time limit)"]].map(function (o) {
      return '<option value="' + o[0] + '"' + (Number(val || 0) === o[0] ? " selected" : "") + ">" + esc(t(o[1])) + "</option>";
    }).join("") + "</select>";
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slug(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48); }
  function rnd() { return Math.random().toString(36).slice(2, 6); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
  function abs(rel) { return new URL(rel, location.href).href; }
  function TS() { return window.firebase.database.ServerValue.TIMESTAMP; }
  function sortByCreated(o) { return Object.keys(o || {}).sort(function (a, b) { return ((o[b] || {}).created || 0) - ((o[a] || {}).created || 0); }); }
  function tplName(k) { const x = TEMPLATES.find(function (p) { return p[0] === k; }); return x ? t(x[1]) : k; }
  function toast(msg) {
    let n = document.getElementById("toast");
    if (!n) { n = document.createElement("div"); n.id = "toast"; n.className = "site-toast"; n.setAttribute("role", "status"); document.body.appendChild(n); }
    n.textContent = t(msg); n.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { n.classList.remove("show"); }, 2600);
  }
  function fail(e) { console.warn(e); toast(e && e.message ? e.message : "Error"); }
  function screen(title, text, actions) {
    el.innerHTML = '<div class="card auth-card"><h2>' + t(title) + '</h2><p class="muted">' + text + "</p>" + (actions || "") + "</div>";
  }
  function setup() {
    screen("Setup required", t("Private access needs Firebase. Follow these steps once:"),
      '<ol class="setup"><li>Create a free project at <a href="https://console.firebase.google.com" target="_blank" rel="noopener">console.firebase.google.com</a>.</li>' +
      "<li>Authentication → Sign-in method: enable <b>Google</b> and <b>Email link (passwordless)</b>. In Settings → Authorized domains add <code>cmcollaborator.com</code>, <code>www.cmcollaborator.com</code> and <code>cm-collaborator.pages.dev</code>.</li>" +
      "<li>Realtime Database → Create database → Rules: paste the content of <code>database.rules.json</code> → Publish.</li>" +
      "<li>Realtime Database → Data: add <code>admins</code> → your e-mail with dots replaced by commas → <code>true</code>.</li>" +
      "<li>Project settings → Your apps → Web: copy the config into <code>assets/js/config.js</code> and push.</li></ol>");
  }

  /* ---------------- data ---------------- */
  function load() {
    if (OWNER) {
      return Promise.all([
        db.ref("userWorkspaces/" + MEK).once("value"),
        db.ref("plans/" + MEK).once("value").catch(function () { return { val: function () { return null; } }; })
      ]).then(function (r) {
        PLAN = window.CMPlan(r[1].val());
        const raw = r[0].val() || {}, ids = Object.keys(raw).filter(function (k) { return raw[k] && raw[k].owner; });
        return db.ref("userOrgs/" + MEK).once("value").then(function (s) { return s.val() || {}; }, function () { return {}; }).then(function (mo) {
          myOrgs = mo;
          return Promise.all(Object.keys(mo).map(function (o) { return db.ref("orgs/" + o).once("value").then(function (x) { return [o, x.val()]; }, function () { return [o, null]; }); }));
        }).then(function (os) {
          orgs = {}; os.forEach(function (x) { if (x[1]) orgs[x[0]] = x[1]; });
          if (!CUR_ORG || !orgs[CUR_ORG]) CUR_ORG = Object.keys(orgs)[0] || null;
          const all = ids.slice(); Object.keys(orgs).forEach(function (o) { Object.keys(orgs[o].workspaces || {}).forEach(function (w) { if (all.indexOf(w) < 0) all.push(w); }); });
          return Promise.all(all.map(function (id) { return db.ref("workspaces/" + id).once("value").then(function (x) { return [id, x.val()]; }, function () { return [id, null]; }); }));
        });
      }).then(function (rows) { ws = {}; rows.forEach(function (x) { if (x[1]) ws[x[0]] = x[1]; }); render(); });
    }
    return Promise.all([
      db.ref("announcement").once("value").catch(function () { return { val: function () { return null; } }; }),
      db.ref("plans").once("value").catch(function () { return { val: function () { return {}; } }; }),
      db.ref("workspaces").once("value"),
      db.ref("feedback").once("value").catch(function () { return { val: function () { return {}; } }; }),
      db.ref("signups").once("value").catch(function () { return { val: function () { return {}; } }; }),
      db.ref("entitlements").once("value").catch(function () { return { val: function () { return null; } }; }),
      db.ref("moduleRequests").once("value").catch(function () { return { val: function () { return null; } }; }),
      db.ref("users").once("value").catch(function () { return { val: function () { return {}; } }; }),
      db.ref("audit").orderByKey().limitToLast(1500).once("value").catch(function () { return { val: function () { return {}; } }; }),
      db.ref("orgs").once("value").catch(function () { return { val: function () { return {}; } }; }),
      db.ref("invites").once("value").catch(function () { return { val: function () { return {}; } }; })
    ]).then(function (r) { invites = r[10].val() || {}; orgs = r[9].val() || {}; auditLog = r[8].val() || {}; accounts = r[7].val() || {}; announcement = r[0].val(); plans = r[1].val() || {}; ws = r[2].val() || {}; feedback = r[3].val() || {}; signups = r[4].val() || {}; ent = Object.assign({ ws: {}, users: {} }, r[5].val() || {}); modReq = r[6].val() || {}; render(); });
  }
  function update(u, okMsg) {
    return db.ref().update(u).then(function () { audit(u, okMsg); if (okMsg) toast(okMsg); return load(); }).catch(fail);
  }
  /* ---- audit trail: every administrative change (audit/<push>, admins only) ---- */
  let auditLog = {};
  function AREAS() { return { workspaces: LL("Access & workspaces", "Acessos e workspaces"), entitlements: LL("Modules & licences", "Módulos e licenças"), plans: LL("Plans", "Planos"), signups: LL("Beta sign-ups", "Inscrições no beta"), announcement: LL("Announcement", "Comunicação"), feedback: UI("Feedback"), userWorkspaces: LL("Access & workspaces", "Acessos e workspaces"), boards: LL("Boards", "Quadros"), planning: LL("Plannings", "Planejamentos"), itsm: "ITSM", game: "Business Game", sst: LL("Health", "Saúde"), users: LL("Accounts", "Contas") }; }
  function audit(u, msg) {
    const AREA = AREAS();
    if (!db || !me) return;
    const ps = Object.keys(u || {}), areas = {}, who = {}, wsx = {};
    ps.forEach(function (p) {
      const s = p.split("/"); if (AREA[s[0]]) areas[AREA[s[0]]] = 1;
      s.forEach(function (x) { if (x.indexOf(",") > 0 && x.indexOf("@") > 0) who[x.replace(/,/g, ".")] = 1; });
      if ((s[0] === UI("workspaces") || (s[0] === "entitlements" && s[1] === "ws")) && s[s[0] === UI("workspaces") ? 1 : 2]) { const id = s[s[0] === UI("workspaces") ? 1 : 2]; wsx[(ws[id] && ws[id].info && ws[id].info.name) || id] = 1; }
      if (s[0] === "userWorkspaces" && s[2]) { const id = s[2]; wsx[(ws[id] && ws[id].info && ws[id].info.name) || id] = 1; }
    });
    const area = Object.keys(areas).join(", ");
    const e = { t: TS(), by: me.email.toLowerCase(), act: String(msg || area || LL("Change", "Alteração")).slice(0, 200), area: area.slice(0, 200), who: Object.keys(who).slice(0, 12).join(", ").slice(0, 600), ws: Object.keys(wsx).slice(0, 8).join(", ").slice(0, 400), n: ps.length, paths: ps.slice(0, 40).join("\n").slice(0, 2500) };
    if (!OWNER) db.ref("audit").push(e).catch(function () { /* audit rules not published yet */ });
    /* company trail: every company whose workspace was touched */
    const touched = {}; ps.forEach(function (p) { const s = p.split("/"); const id = s[0] === UI("workspaces") ? s[1] : s[0] === "userWorkspaces" ? s[2] : null; if (id && ws[id] && ws[id].info && ws[id].info.org) touched[ws[id].info.org] = 1; if (s[0] === "orgs" && s[1]) touched[s[1]] = 1; });
    Object.keys(touched).forEach(function (o) { db.ref("orgs/" + o + "/audit").push(e).catch(function () { /* not an admin of that company */ }); });
  }
  /* area of work (healthcare, retail, consulting, education, service management…) – drives the ready-made plannings */
  function areaSelect(name, cur, attrs) {
    const AR = window.PLAN_AREAS || {}, AO = window.PLAN_AREA_ORDER || [];
    if (!AO.length) return "";
    return '<select ' + (name ? 'name="' + name + '" ' : "") + (attrs || "") + ' class="no-i18n" title="' + esc(UI("Área de atuação")) + '"><option value="">' + esc(UI("Área de atuação…")) + "</option>" + AO.map(function (k) { return '<option value="' + k + '"' + (k === cur ? " selected" : "") + ">" + esc(AR[k].name) + "</option>"; }).join("") + "</select>";
  }
  function createWorkspace(f) {
    const name = f.wsname.value.trim();
    if (!name) return toast("Give the workspace a name");
    if (OWNER && Object.keys(ws).length >= PLAN.workspaces) return limit(t("Your plan allows") + " " + PLAN.workspaces + " " + t(PLAN.workspaces === 1 ? UI("workspace") : UI("workspaces")) + ".");
    const id = (slug(name) || UI("workspace")) + "-" + rnd(), u = {};
    const pros = !!(f.prospect && f.prospect.checked);
    const info = { name: name, created: TS(), createdBy: me.email, accessDays: Number(f.days.value) || (pros ? 14 : 0) };
    if (pros) info.prospect = true;
    if (f.area && f.area.value) info.area = f.area.value;
    if (OWNER) { info.owner = MEK; info.ownerEmail = me.email; u["userWorkspaces/" + MEK + "/" + id] = { name: name, owner: true }; }
    u["workspaces/" + id + "/info"] = info;
    f.reset();
    update(u, "Workspace created").then(function () { const x = document.getElementById("ws-" + id); if (x) x.scrollIntoView({ behavior: "smooth" }); });
  }
  function createBoard(wsId, f) {
    const title = f.title.value.trim(), template = f.template.value;
    let id = slug(f.bid.value);
    if (!title) return toast("Give the board a name");
    if (!id) id = (slug(title) || "board") + "-" + rnd();
    if (!/^[a-z0-9-]{2,60}$/.test(id)) return toast("Board id: use lowercase letters, numbers and dashes");
    if (OWNER && Object.keys(ws[wsId].boards || {}).length >= PLAN.boards) return limit(t("Your plan allows") + " " + PLAN.boards + " " + t("boards per workspace") + ".");
    db.ref("boards/" + id + "/info").once("value").then(function (s) {
      if (s.exists()) return toast("A board with this id already exists");
      const u = {};
      u["boards/" + id + "/info"] = { title: title, ws: wsId, template: template, created: TS(), createdBy: me.email };
      u["workspaces/" + wsId + "/boards/" + id] = { title: title, template: template, created: TS() };
      f.reset();
      return update(u, "Board created");
    }).catch(fail);
  }
  function addMember(wsId, f) {
    const email = f.email.value.trim().toLowerCase(), name = f.name.value.trim(), role = f.role.value;
    if (!validEmail(email)) return toast("Enter a valid e-mail");
    const k = A.key(email), u = {}, days = Number(f.days.value) || 0;
    if (OWNER && k !== MEK && !orgOfWs(wsId)) {
      const people = {}; Object.keys(ws).forEach(function (w) { Object.keys(ws[w].members || {}).forEach(function (m) { if (m !== MEK) people[m] = 1; }); });
      if (!people[k] && Object.keys(people).length >= PLAN.seats) return limit(t("Your plan includes") + " " + PLAN.seats + " " + t("invited people") + ".");
    }
    const oid = orgOfWs(wsId);
    if (oid && orgs[oid] && k !== MEK) { /* company seats and domain */
      const o = orgs[oid], L0 = orgLimits(o), ppl = orgPeople(oid), dom = ((o.info || {}).domain || "").toLowerCase();
      if (!ppl[k] && !(o.admins || {})[k] && Object.keys(ppl).length >= L0.seats) return limit(LL("All ", "Todos os ") + L0.seats + LL(" seats of the company are in use.", " assentos da empresa estão em uso."));
      if (dom && (o.settings || {}).domainOnly && email.split("@")[1] !== dom && OWNER) return toast(LL("This company only invites e-mails @", "Esta empresa só convida e-mails @") + dom);
    }
    const expires = days ? Date.now() + days * DAY : null;
    u["workspaces/" + wsId + "/members/" + k] = { email: email, name: name || email.split("@")[0], role: role, invitedAt: TS(), invitedBy: me.email, expires: expires };
    u["userWorkspaces/" + k + "/" + wsId] = { name: ws[wsId].info.name, expires: expires };
    const kind = f.mailType ? f.mailType.value : "welcome";
    f.reset();
    update(u, LL("Access granted: ", "Acesso concedido: ") + email).then(function () {
      if (kind !== "prospect") return inviteAndTell([email], wsId);
      // access is now real in the database → only then the prospecting e-mail (after explicit confirmation)
      if (window.confirm(t("Access created. Send the sales prospecting e-mail now to") + " " + email + "?")) sendProspect(wsId, [email]);
      else toast("Access created – the prospecting e-mail was not sent");
    });
  }
  function extendMember(wsId, k, days) {
    const m = ws[wsId].members[k], u = {};
    const expires = days ? Math.max(Date.now(), m.expires || Date.now()) + days * DAY : null;
    u["workspaces/" + wsId + "/members/" + k + "/expires"] = expires;
    u["userWorkspaces/" + k + "/" + wsId] = { name: ws[wsId].info.name, expires: expires };
    update(u, days ? "Access extended" : "Full access granted");
  }
  function removeMember(wsId, k) {
    const m = ws[wsId].members[k];
    if (!window.confirm(t("Remove access for") + " " + m.email + "?")) return;
    const u = {};
    u["workspaces/" + wsId + "/members/" + k] = null;
    u["userWorkspaces/" + k + "/" + wsId] = null;
    update(u, "Access removed");
  }
  function setRole(wsId, k, role) {
    db.ref("workspaces/" + wsId + "/members/" + k + "/role").set(role).then(function () { ws[wsId].members[k].role = role; const u = {}; u["workspaces/" + wsId + "/members/" + k + "/role"] = role; audit(u, LL("Role changed to ", "Papel alterado para ") + role); toast("Role updated"); }).catch(fail);
  }
  function renameBoard(wsId, id) {
    const cur = ws[wsId].boards[id].title;
    const v = window.prompt(t("New name for the board"), cur);
    if (!v || !v.trim() || v.trim() === cur) return;
    const u = {};
    u["boards/" + id + "/info/title"] = v.trim();
    u["workspaces/" + wsId + "/boards/" + id + "/title"] = v.trim();
    update(u, "Board renamed");
  }
  function deleteBoard(wsId, id) {
    const typed = window.prompt(t("This permanently deletes the board and its content. Type the board id to confirm:") + " " + id);
    if (typed !== id) return;
    const u = {};
    u["boards/" + id] = null;
    u["workspaces/" + wsId + "/boards/" + id] = null;
    update(u, "Board deleted");
  }
  function planList(wsId, w) {
    const pl = w.plannings || {}, ids = Object.keys(pl).sort(function (a, b) { return (pl[b].created || 0) - (pl[a].created || 0); }), M = window.PLAN_METHODS || {};
    const ic = function (n) { return window.CMIcon ? window.CMIcon(n, 15) : ""; };
    return '<h3 class="pl-adm-h">' + ic("planning") + " " + t("Plannings") + ' <span class="count">' + ids.length + "</span>" + (window.CMNewBadge ? window.CMNewBadge("planning") : "") + "</h3>" +
      '<ul class="members">' + (ids.map(function (pid) {
        const p = pl[pid], m = M[p.method] || {};
        return '<li class="brow"><span class="b-ic plan" aria-hidden="true">' + ic(m.icon || "planning") + '</span><span class="m-who"><b class="no-i18n">' + esc(p.title || pid) + '</b><span class="muted">' + esc(m.name || "") + ' · <span class="no-i18n">' + esc(pid) + "</span></span></span>" +
          '<a class="btn sm primary" href="../planning/?id=' + encodeURIComponent(pid) + '">Open</a>' +
          '<button class="btn sm" data-copyp="' + pid + '">Copy link</button>' +
          '<button class="btn sm ghost" data-renp="' + wsId + "|" + pid + '">Rename</button>' +
          '<button class="btn sm ghost danger-t" data-delp="' + wsId + "|" + pid + '">Delete</button></li>';
      }).join("") || '<li class="muted small">' + t("No plannings yet – create one in “My boards” → Planning.") + "</li>") + "</ul>";
  }
  /* Business Game (add-on module "game"): same pattern as plannings – list, open, rename, delete */
  function gameList(wsId, w) {
    const gl = w.games || {}, ids = Object.keys(gl).sort(function (a, b) { return (gl[b].created || 0) - (gl[a].created || 0); });
    if (!ids.length) return "";
    const ic = function (n) { return window.CMIcon ? window.CMIcon(n, 15) : ""; };
    return '<h3 class="pl-adm-h">' + ic("game") + " Business Game" + ' <span class="count">' + ids.length + "</span>" + (window.CMNewBadge ? window.CMNewBadge("game") : "") + "</h3>" +
      '<ul class="members">' + ids.map(function (gid) {
        const g = gl[gid];
        return '<li class="brow"><span class="b-ic plan" aria-hidden="true">' + ic("game") + '</span><span class="m-who"><b class="no-i18n">' + esc(g.title || gid) + '</b><span class="muted">' + esc(LL("Business simulation", "Simulação empresarial")) + ' · <span class="no-i18n">' + esc(gid) + "</span></span></span>" +
          '<a class="btn sm primary" href="../game/?id=' + encodeURIComponent(gid) + '">Open</a>' +
          '<button class="btn sm ghost" data-reng="' + wsId + "|" + gid + '">Rename</button>' +
          '<button class="btn sm ghost danger-t" data-delg="' + wsId + "|" + gid + '">Delete</button></li>';
      }).join("") + "</ul>";
  }
  /* ITSM (add-on module "itsm"): service centres – same pattern as plannings/games (list, open, rename, delete) */
  function itsmList(wsId, w) {
    const it = w.itsm || {}, ids = Object.keys(it).sort(function (a, b) { return (it[b].created || 0) - (it[a].created || 0); });
    if (!ids.length) return "";
    const ic = function (n) { return window.CMIcon ? window.CMIcon(n, 15) : ""; };
    return '<h3 class="pl-adm-h">' + ic("itsm") + " " + esc(LL("Service centres (ITSM)", "Centrais de serviços (ITSM)")) + ' <span class="count">' + ids.length + "</span>" + (window.CMNewBadge ? window.CMNewBadge("itsm") : "") + "</h3>" +
      '<ul class="members">' + ids.map(function (x) {
        const c = it[x];
        return '<li class="brow"><span class="b-ic plan" aria-hidden="true">' + ic("itsm") + '</span><span class="m-who"><b class="no-i18n">' + esc(c.title || x) + '</b><span class="muted">' + esc(c.home === false ? LL("connected service centre", "central conectada") : LL("Service centre · ITIL 4 and 5", "Central de serviços · ITIL 4 e 5")) + ' · <span class="no-i18n">' + esc(x) + "</span></span></span>" +
          '<a class="btn sm primary" href="../itsm/?id=' + encodeURIComponent(x) + '">Open</a>' +
          (c.home === false ? "" : '<button class="btn sm ghost" data-reni="' + wsId + "|" + x + '">Rename</button><button class="btn sm ghost danger-t" data-deli="' + wsId + "|" + x + '">Delete</button>') + "</li>";
      }).join("") + "</ul>";
  }
  function renameItsm(wsId, id) {
    const cur = ((ws[wsId] || {}).itsm || {})[id] || {};
    const v = window.prompt(LL("New name for the service centre", "Novo nome da central de serviços"), cur.title || "");
    if (!v || !v.trim()) return;
    const u = {}; u["itsm/" + id + "/info/title"] = v.trim(); u["workspaces/" + wsId + "/itsm/" + id + "/title"] = v.trim();
    update(u, LL("Service centre renamed", "Central renomeada"));
  }
  function deleteItsmAdm(wsId, id) {
    const typed = window.prompt(LL("This permanently deletes the service centre and all its records. Type the id to confirm:", "Isto exclui a central de serviços e todos os registros. Digite o id para confirmar:") + " " + id);
    if (typed !== id) return;
    db.ref("itsm/" + id + "/info").once("value").then(function (s) {
      const inf = s.val() || {}, u = {};
      Object.keys(inf.members || {}).forEach(function (k) { u["userItsm/" + k + "/" + id] = null; });
      Object.keys(inf.workspaces || {}).forEach(function (w) { u["workspaces/" + w + "/itsm/" + id] = null; });
      u["itsm/" + id] = null; u["workspaces/" + wsId + "/itsm/" + id] = null;
      update(u, LL("Service centre deleted", "Central excluída"));
    }, fail);
  }
  function renameGame(wsId, id) {
    const cur = ((ws[wsId] || {}).games || {})[id] || {};
    const v = window.prompt(LL("New name for the game", "Novo nome da partida"), cur.title || "");
    if (!v || !v.trim()) return;
    const u = {}; u["game/" + id + "/info/title"] = v.trim(); u["workspaces/" + wsId + "/games/" + id + "/title"] = v.trim();
    update(u, LL("Game renamed", "Partida renomeada"));
  }
  function deleteGameAdm(wsId, id) {
    const typed = window.prompt(LL("This permanently deletes the game, its decisions and results. Type the game id to confirm:", "Isto apaga a partida, as decisões e os resultados. Digite o id da partida para confirmar:") + " " + id);
    if (typed !== id) return;
    db.ref("game/" + id + "/people").once("value").then(function (s) {
      const u = {}; Object.keys(s.val() || {}).forEach(function (k) { u["userGames/" + k + "/" + id] = null; });
      u["game/" + id] = null; u["workspaces/" + wsId + "/games/" + id] = null;
      update(u, LL("Game deleted", "Partida excluída"));
    }, fail);
  }
  function renamePlanning(wsId, id) {
    const cur = ((ws[wsId] || {}).plannings || {})[id] || {};
    const v = window.prompt(t("New name for the planning"), cur.title || "");
    if (!v || !v.trim()) return;
    const u = {}; u["planning/" + id + "/info/title"] = v.trim(); u["workspaces/" + wsId + "/plannings/" + id + "/title"] = v.trim();
    update(u, "Planning renamed");
  }
  function deletePlanningAdm(wsId, id) {
    const typed = window.prompt(t("This permanently deletes the planning, its items, sprints and OKRs. Type the planning id to confirm:") + " " + id);
    if (typed !== id) return;
    const u = {}; u["planning/" + id] = null; u["workspaces/" + wsId + "/plannings/" + id] = null;
    update(u, "Planning deleted");
  }
  function confirmDlg(title, body, okLabel) {
    return new Promise(function (res) {
      const old = document.getElementById("cfDlg"); if (old) old.remove();
      document.body.insertAdjacentHTML("beforeend", '<div class="modal-lite" id="cfDlg" role="dialog" aria-modal="true"><div class="card cf-card"><h2>' + esc(title) + "</h2>" + body + '<div class="row-end"><button class="btn" data-cf="0">' + esc(LL("Cancel", "Cancelar")) + '</button><button class="btn danger" data-cf="1">' + esc(okLabel) + "</button></div></div></div>");
      const d = document.getElementById("cfDlg"), done = function (v) { d.remove(); document.removeEventListener("keydown", key); res(v); };
      const key = function (e) { if (e.key === "Escape") done(false); };
      document.addEventListener("keydown", key);
      d.onclick = function (e) { if (e.target === d) done(false); };
      d.querySelectorAll("[data-cf]").forEach(function (b) { b.onclick = function () { done(b.dataset.cf === "1"); }; });
      d.querySelector('[data-cf="0"]').focus();
    });
  }
  function canDeleteWs(wsId) { const i = ((ws[wsId] || {}).info) || {}; return isPlatformAdmin() || i.owner === MEK || (i.org && canOrg(i.org)); }
  function deleteWorkspace(wsId) {
    const w = ws[wsId]; if (!w) return;
    const i = w.info || {}, nb = Object.keys(w.boards || {}).length, np = Object.keys(w.plannings || {}).length, ni = Object.keys(w.itsm || {}).length, ng = Object.keys(w.games || {}).length, nm = Object.keys(w.members || {}).length;
    const li = [[nb, LL("board", "quadro"), LL("boards", "quadros")], [np, LL("planning", "planejamento"), LL("plannings", "planejamentos")], [ni, LL("service centre", "central ITSM"), LL("service centres", "centrais ITSM")], [ng, LL("game", "partida"), LL("games", "partidas")]].filter(function (x) { return x[0]; }).map(function (x) { return "<li>" + plural(x[0], x[1], x[2]) + "</li>"; }).join("");
    const body = '<p><b class="no-i18n">' + esc(i.name || wsId) + "</b>" + (i.orgName ? ' <span class="muted small no-i18n">· ' + esc(i.orgName) + "</span>" : "") + "</p>" +
      (li ? '<p class="muted small">' + LL("This permanently deletes:", "Isto apaga definitivamente:") + '</p><ul class="cf-list">' + li + "</ul>" : '<p class="muted small">' + LL("The workspace is empty.", "O workspace está vazio.") + "</p>") +
      (nm ? '<p class="muted small">' + plural(nm, LL("person loses", "pessoa perde"), LL("people lose", "pessoas perdem")) + " " + LL("access.", "o acesso.") + "</p>" : "") +
      '<p class="cf-warn">' + LL("This cannot be undone.", "Não é possível desfazer.") + "</p>";
    confirmDlg(LL("Delete workspace?", "Excluir workspace?"), body, LL("Delete workspace", "Excluir workspace")).then(function (ok) {
      if (!ok) return;
      const u = {}, full = isPlatformAdmin() || i.owner === MEK;
      Object.keys(w.boards || {}).forEach(function (id) { u["boards/" + id] = null; });
      Object.keys(w.plannings || {}).forEach(function (id) { u["planning/" + id] = null; });
      if (full) Object.keys(w.games || {}).forEach(function (id) { u["game/" + id] = null; });
      if (full) Object.keys(w.itsm || {}).forEach(function (id) { if (w.itsm[id].home !== false) u["itsm/" + id] = null; });
      Object.keys(w.members || {}).forEach(function (k) { u["userWorkspaces/" + k + "/" + wsId] = null; });
      if (i.owner) u["userWorkspaces/" + i.owner + "/" + wsId] = null;
      if (OWNER) u["userWorkspaces/" + MEK + "/" + wsId] = null;
      if (i.org && orgs[i.org]) u["orgs/" + i.org + "/workspaces/" + wsId] = null;
      if (isPlatformAdmin()) u["entitlements/ws/" + wsId] = null;
      u["workspaces/" + wsId] = null;
      update(u, LL("Workspace deleted: ", "Workspace excluído: ") + (i.name || wsId)).then(function () { if (UF.open === wsId) { UF.open = ""; saveUF(); } });
    });
  }
  /* move a workspace to another company (or to Global = no company) – platform admin */
  function moveWorkspace(wsId, oid) {
    const w = ws[wsId]; if (!w) return; const i = w.info || {}, u = {};
    if (i.org && i.org !== oid) u["orgs/" + i.org + "/workspaces/" + wsId] = null;
    if (oid) { u["orgs/" + oid + "/workspaces/" + wsId] = { name: i.name || wsId }; u["workspaces/" + wsId + "/info/org"] = oid; u["workspaces/" + wsId + "/info/orgName"] = ((orgs[oid] || {}).info || {}).name || null; }
    else { u["workspaces/" + wsId + "/info/org"] = null; u["workspaces/" + wsId + "/info/orgName"] = null; }
    u["workspaces/" + wsId + "/info/company"] = null; u["workspaces/" + wsId + "/info/group"] = null;
    update(u, LL("Workspace moved to ", "Workspace movido para ") + (oid ? ((orgs[oid] || {}).info || {}).name || oid : "Global"));
  }
  function limit(msg) {
    document.body.insertAdjacentHTML("beforeend", '<div class="modal-lite" id="limDlg"><div class="card"><h2>' + esc(t("Plan limit reached")) + '</h2><p class="muted">' + esc(msg) + " " + esc(t("Upgrade to create more and invite your team.")) + '</p><div class="row-end"><button class="btn" id="limX">' + esc(t("Close")) + '</button><a class="btn primary" href="../pricing/">' + esc(t("See plans")) + "</a></div></div></div>");
    const d = document.getElementById("limDlg"); document.getElementById("limX").onclick = function () { d.remove(); };
  }
  /* ---------------- announcement to all users (admin) ---------------- */
  function annSection() {
    const a = announcement || {};
    return '<section class="card fb-report" id="announce"><div class="br-head"><div><span class="eyebrow sm">' + t("Communication") + "</span><h2>" + t("Announcement to users") + '</h2><p class="muted small">' + t("Shown at the top of “My workspaces” for everyone signed in, until they click “Got it”. Saving a new text shows it again to everyone.") + "</p></div></div>" +
      '<form id="annForm" class="ann-form"><input name="title" maxlength="120" placeholder="' + esc(t("Title")) + '" value="' + esc(a.title || "") + '"><textarea name="text" rows="4" maxlength="1500" placeholder="' + esc(t("Message")) + '">' + esc(a.text || "") + '</textarea><label class="consent"><input type="checkbox" name="on"' + (a.on ? " checked" : "") + "><span>" + t("Show to users") + '</span></label><div class="row-end"><button class="btn primary">' + t("Save announcement") + "</button></div></form></section>";
  }

  /* ---------------- plans & licences (admin) ---------------- */
  function plansSection() {
    const P = window.CM_PLANS || {}, keys = Object.keys(plans).sort();
    const opts = function (v) { return Object.keys(P).map(function (id) { return '<option value="' + id + '"' + (id === v ? " selected" : "") + ">" + esc(P[id].name) + "</option>"; }).join(""); };
    let h = '<section class="card fb-report" id="plans"><div class="br-head"><div><span class="eyebrow sm">' + t("Licences") + "</span><h2>" + t("Plans & licences") + '</h2><p class="muted small">' + t("Give a customer a plan and number of seats (people they can invite). Payments will update this automatically later.") + "</p></div></div>";
    h += '<form class="form-grid3" id="planForm"><input name="email" type="email" required placeholder="cliente@email.com"><select name="plan">' + opts("pro") + '</select><input name="seats" type="number" min="1" max="999" value="5" aria-label="' + esc(t("Seats")) + '"><select name="months" aria-label="' + esc(t("Period")) + '"><option value="1">1 ' + t("month") + '</option><option value="12" selected>12 ' + t("months") + '</option><option value="0">' + t("No end date") + '</option></select><button class="btn primary">' + t("Save plan") + "</button></form>";
    if (keys.length) {
      h += UI('<div class="su-table-wrap"><table class="su-table"><thead><tr><th>E-mail</th><th>') + t("Plan") + "</th><th>" + t("Seats") + "</th><th>" + t("Until") + "</th><th></th></tr></thead><tbody>" + keys.map(function (k) {
        const x = plans[k] || {};
        return '<tr><td class="no-i18n">' + esc(x.email || k.replace(/,/g, ".")) + "</td><td><b>" + esc((P[x.plan] || {}).name || x.plan) + "</b></td><td>" + esc(x.seats || "") + '</td><td class="no-i18n">' + (x.until ? fmtDate(x.until) : "–") + '</td><td class="su-act"><div><button class="link" data-delplan="' + esc(k) + '">' + t("remove") + "</button></div></td></tr>";
      }).join("") + "</tbody></table></div>";
    } else h += '<p class="muted small">' + t("No paid plans yet – everyone starts on Free.") + "</p>";
    return h + "</section>";
  }
  function savePlan(f) {
    const email = f.email.value.trim().toLowerCase(); if (!validEmail(email)) return toast("Enter a valid e-mail");
    const months = Number(f.months.value) || 0;
    const rec = { email: email, plan: f.plan.value, seats: Math.max(1, Number(f.seats.value) || 1), until: months ? Date.now() + months * 30 * DAY : null, by: me.email, at: TS(), source: "admin" };
    const u = {}; u["plans/" + A.key(email)] = rec;
    update(u, "Plan saved");
  }

  /* ---------------- invitation ---------------- */
  function inviteText(wsId, m) {
    const w = ws[wsId], link = abs("../workspaces/"), fb = abs("../feedback/");
    if (PT) {
      return "Olá " + (m.name || "") + ",\n\nVocê foi convidado(a) para o workspace \"" + w.info.name + "\" no CM Collaborator.\n\n" +
        "1. Abra: " + link + "\n2. Entre com este e-mail: " + m.email + " (botão Google ou link de acesso por e-mail).\n3. Seus quadros aparecem em \"Meus quadros\"." +
        (m.expires ? "\n\nSeu acesso de teste é válido até " + fmtDate(m.expires) + ". Explore à vontade e, no fim, deixe sua opinião (5 perguntas, 3 minutos): " + fb : "") +
        "\n\nObrigado!";
    }
    return "Hi " + (m.name || "") + ",\n\nYou've been invited to the workspace \"" + w.info.name + "\" on CM Collaborator.\n\n" +
      "1. Open: " + link + "\n2. Sign in with this e-mail: " + m.email + " (Google button or e-mail sign-in link).\n3. Your boards appear under \"My boards\"." +
      (m.expires ? "\n\nYour test access is valid until " + fmtDate(m.expires) + ". Explore freely and, at the end, share your opinion (5 questions, 3 minutes): " + fb : "") +
      "\n\nThank you!";
  }
  /* Sends the invitation e-mail straight away: a passwordless sign-in link from Firebase Auth. */
  function sendInviteEmail(email) {
    try {
      const auth = window.firebase.auth();
      auth.languageCode = PT ? "pt" : "en";
      return auth.sendSignInLinkToEmail(email, { url: abs("../workspaces/?invite=1"), handleCodeInApp: true })
        .then(function () { return true; }, function (e) { console.warn(e); return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  /* Automatic welcome e-mail sent by the platform notifier (Apps Script under the platform's own account). */
  function mailWelcome(wsId, emails) {
    const url = window.CMCOLLAB_MAILER;
    if (!url || !wsId || !emails.length) return Promise.resolve(null);
    return window.firebase.auth().currentUser.getIdToken().then(function (tok) {
      return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ idToken: tok, ws: wsId, to: emails, lang: PT ? "pt" : "en", brand: window.CMCOLLAB_BRAND || "" }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.error || "notifier error");
      const st = {}; (j.sent || []).forEach(function (em) { st["workspaces/" + wsId + "/members/" + A.key(em) + "/welcomed"] = TS(); });
      if (Object.keys(st).length) db.ref().update(st).catch(function () { /* ignore */ });
      return j;
    }).catch(function (e) { console.warn("welcome mail", e); return { ok: false, error: String(e.message || e) }; });
  }
  function sendWelcome(wsId, emails) {
    if (!window.CMCOLLAB_MAILER) return toast(t("The e-mail notifier is not configured yet."));
    mailWelcome(wsId, emails).then(function (j) {
      if (j && j.ok) { toast(t("Welcome e-mail sent to") + " " + j.sent.length + " " + t("people")); load(); }
      else toast(t("Could not send the welcome e-mail") + (j && j.error ? " – " + j.error : ""));
    });
  }
  /* Commercial prospecting e-mail ("convite de teste para lideranças"), sent by the platform notifier
     from the platform account. Only to people who already are members of the workspace. */
  function sendProspect(wsId, emails) {
    const url = window.CMCOLLAB_MAILER;
    if (!url) return toast(t("The e-mail notifier is not configured yet."));
    if (!wsId || !emails.length) return;
    return window.firebase.auth().currentUser.getIdToken().then(function (tok) {
      return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ idToken: tok, kind: "prospect", ws: wsId, to: emails, lang: "pt", brand: window.CMCOLLAB_BRAND || "" }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.error || "notifier error");
      const st = {}; (j.sent || []).forEach(function (em) { st["workspaces/" + wsId + "/members/" + A.key(em) + "/prospected"] = TS(); });
      return (Object.keys(st).length ? db.ref().update(st) : Promise.resolve()).then(function () {
        toast(j.sent.length ? t("Prospecting e-mail sent to") + " " + j.sent.join(", ") : t("Not sent – the person is not an active member of this workspace"));
        load();
        return j;
      });
    }).catch(function (e) { console.warn("prospect mail", e); toast(t("Could not send the prospecting e-mail") + " – " + String(e.message || e)); });
  }
  function inviteAndTell(emails, wsId) {
    let ok = 0;
    mailWelcome(wsId, emails);
    return emails.reduce(function (p, em) { return p.then(function () { return sendInviteEmail(em).then(function (r) { if (r) ok++; }); }); }, Promise.resolve())
      .then(function () {
        if (ok === emails.length) toast(emails.length === 1 ? t("Invitation e-mailed to") + " " + emails[0] : ok + " " + t("invitations e-mailed"));
        else toast(t("Access granted, but some e-mails could not be sent – use “Resend invite”."));
        return ok;
      });
  }
  function openInvite(wsId, k) {
    const m = ((ws[wsId] || {}).members || {})[k]; if (!m) return;
    const txt = inviteText(wsId, m);
    const subject = PT ? "Convite: CM Collaborator – " + ws[wsId].info.name : "Invitation: CM Collaborator – " + ws[wsId].info.name;
    const dlg = document.getElementById("inviteDlg");
    dlg.querySelector("h2").textContent = t("Invitation sent to") + " " + (m.name || m.email);
    dlg.querySelector("textarea").value = txt;
    dlg.querySelector("#mailBtn").href = "mailto:" + encodeURIComponent(m.email) + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(txt);
    dlg.hidden = false;
  }

  /* ---------------- beta sign-ups ---------------- */
  const SROLES = [["ux", UI("UX")], ["ui", UI("UI")], ["designer", UI("Designer")], ["architect", "Architect"], ["pm", "Project manager (GP)"], ["process", "Process analyst"], ["other", "Other"]];
  function suList() { return Object.keys(signups).map(function (k) { return Object.assign({ k: k }, signups[k]); }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); }); }
  function betaWsDefault() {
    const ids = Object.keys(ws);
    if (signupWs && ws[signupWs]) return signupWs;
    const timed = ids.filter(function (id) { return ws[id].info && ws[id].info.accessDays; })
      .sort(function (a, b) { return (ws[b].info.created || 0) - (ws[a].info.created || 0); });
    const beta = timed.find(function (id) { return /beta/i.test(ws[id].info.name || ""); });
    return beta || timed[0] || ids[0] || null;
  }
  function suDays(wsId) { return signupDays !== null ? signupDays : (Number((ws[wsId].info || {}).accessDays) || 0); }
  function grantUpdates(wsId, x, u) {
    const days = suDays(wsId), k = A.key(x.email);
    const expires = days ? Date.now() + days * DAY : null;
    const m = { email: x.email, name: x.name || x.email.split("@")[0], role: "editor", invitedAt: TS(), invitedBy: me.email, expires: expires };
    u["workspaces/" + wsId + "/members/" + k] = m;
    u["userWorkspaces/" + k + "/" + wsId] = { name: ws[wsId].info.name, expires: expires };
    u["signups/" + x.k + "/status"] = "invited";
    u["signups/" + x.k + "/ws"] = wsId;
    u["signups/" + x.k + "/at"] = TS();
    return k;
  }
  function grantSignup(k) {
    const wsId = betaWsDefault(); if (!wsId) return toast("Create a workspace first");
    const x = Object.assign({ k: k }, signups[k]), u = {};
    const mk = grantUpdates(wsId, x, u);
    update(u).then(function () { inviteAndTell([x.email], wsId); });
  }
  function grantAllPending() {
    const wsId = betaWsDefault(); if (!wsId) return toast("Create a workspace first");
    const pend = suList().filter(function (x) { return x.status !== "invited"; });
    if (!pend.length) return toast("No pending requests");
    const dd = suDays(wsId);
    if (!window.confirm(t("Give access to all pending requests?") + " (" + pend.length + ") – " + (dd ? t("Temporary") + " · " + dd + " " + t("days") : t("Full access")))) return;
    const u = {};
    pend.forEach(function (x) { grantUpdates(wsId, x, u); });
    update(u).then(function () { inviteAndTell(pend.map(function (x) { return x.email; }), wsId); });
  }
  function openBulkInvite(wsId, emails) {
    const w = ws[wsId], days = suDays(wsId), until = days ? fmtDate(Date.now() + days * DAY) : "";
    const link = abs("../workspaces/"), fb = abs("../feedback/");
    const txt = PT
      ? "Olá,\n\nObrigado por se inscrever no beta do CM Collaborator! Seu acesso de teste já está ativo.\n\n1. Abra: " + link + "\n2. Entre com o e-mail com que se inscreveu (botão Google ou link de acesso por e-mail).\n3. O workspace \"" + w.info.name + "\" aparece em \"Meus quadros\"." + (until ? "\n\nO acesso é válido até " + until + "." : "") + "\n\nQuando puder, deixe sua opinião (5 perguntas, 3 minutos): " + fb + "\n\nObrigado!"
      : "Hi,\n\nThank you for joining the CM Collaborator beta! Your test access is now active.\n\n1. Open: " + link + "\n2. Sign in with the e-mail you signed up with (Google button or e-mail sign-in link).\n3. The workspace \"" + w.info.name + "\" appears under \"My boards\"." + (until ? "\n\nAccess is valid until " + until + "." : "") + "\n\nWhen you can, share your opinion (5 questions, 3 minutes): " + fb + "\n\nThank you!";
    const subject = PT ? "Seu acesso ao beta do CM Collaborator" : "Your CM Collaborator beta access";
    const dlg = document.getElementById("inviteDlg");
    dlg.querySelector("h2").textContent = t("Invite") + " " + emails.length + " " + t("people");
    dlg.querySelector("textarea").value = txt + "\n\n---\nBCC: " + emails.join(", ");
    dlg.querySelector("#mailBtn").href = "mailto:?bcc=" + encodeURIComponent(emails.join(",")) + "&subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(txt);
    dlg.hidden = false;
  }
  function exportSignups() {
    const cols = ["date", "name", "email", "role", "language", "source", "status", UI("workspace")];
    const q = function (v) { v = v == null ? "" : String(v); return '"' + v.replace(/"/g, '""') + '"'; };
    const rows = suList().map(function (x) { return [x.t ? new Date(x.t).toISOString() : "", x.name, x.email, label(SROLES, x.role), x.lang, x.src, x.status || "pending", x.ws ? ((ws[x.ws] || {}).info || {}).name || x.ws : ""].map(q).join(","); });
    const blob = new Blob(["\ufeff" + cols.join(",") + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "cm-collaborator-beta-signups-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function signupsSection() {
    const list = suList(), pend = list.filter(function (x) { return x.status !== "invited"; }).length, wsId = betaWsDefault();
    let h = '<section class="card fb-report su-report" id="signups"><div class="br-head"><div><span class="eyebrow sm">Beta</span><h2>' + t("Beta sign-ups") + '</h2><p class="muted small">' + t("Requests from the beta launch page. Choose the workspace and the access type (temporary or full), then give access in one click.") + "</p></div>" +
      '<div class="br-actions"><button class="btn sm" data-copy-beta>' + t("Copy beta page link") + "</button>" + (list.length ? '<button class="btn sm" id="suCsv">' + t("Export CSV") + "</button>" : "") + (pend ? '<button class="btn sm primary" id="suAll">' + t("Invite all pending") + " (" + pend + ")</button>" : "") + "</div></div>";
    h += '<div class="copy-row"><input readonly value="' + esc(abs("../beta/")) + '" class="no-i18n"></div>';
    h += '<div class="fb-kpis"><div><b>' + list.length + "</b><span>" + t("Sign-ups") + "</span></div><div><b>" + pend + "</b><span>" + t("Pending") + "</span></div><div><b>" + (list.length - pend) + "</b><span>" + t("Invited") + "</span></div></div>";
    if (Object.keys(ws).length) {
      h += '<label class="su-target">' + t("Give access to workspace") + ' <select id="suWs">' + Object.keys(ws).map(function (id) {
        return '<option value="' + esc(id) + '"' + (id === wsId ? " selected" : "") + ' class="no-i18n">' + esc(ws[id].info.name) + (ws[id].info.accessDays ? " · " + ws[id].info.accessDays + UI("d") : "") + "</option>";
      }).join("") + "</select></label>" + '<label class="su-target">' + t("Access type") + " " + daysSelect("suDays", wsId ? suDays(wsId) : 7).replace("<select ", '<select id="suDays" ') + "</label>";
    }
    if (!list.length) return h + '<div class="empty-big"><p class="muted">' + t("No sign-ups yet. Share the beta page link.") + "</p></div></section>";
    h += '<div class="su-table-wrap"><table class="su-table"><thead><tr><th>' + t("Name") + UI("</th><th>E-mail</th><th>") + t("Role") + "</th><th>" + t("Date") + "</th><th>" + t("Source") + "</th><th>" + t(UI("Status")) + "</th><th></th></tr></thead><tbody>" +
      list.map(function (x) {
        const inv = x.status === "invited";
        return "<tr><td class=\"no-i18n\"><b>" + esc(x.name) + '</b></td><td class="no-i18n">' + esc(x.email) + "</td><td>" + esc(label(SROLES, x.role)) + '</td><td class="no-i18n">' + (x.t ? fmtDate(x.t) : "") + '</td><td class="no-i18n muted">' + esc(x.src || "") + "</td>" +
          "<td>" + (inv ? '<span class="xp">' + t("Invited") + "</span>" : '<span class="xp soon">' + t("Pending") + "</span>") + "</td>" +
          '<td class="su-act"><div>' + (inv ? "" : '<button class="btn sm primary" data-grant="' + esc(x.k) + '">' + t("Give access") + "</button>") + '<button class="link" data-delsu="' + esc(x.k) + '">' + t("delete") + "</button></div></td></tr>";
      }).join("") + "</tbody></table></div></section>";
    return h;
  }

  /* ---------------- feedback report ---------------- */
  function fbList() { return Object.keys(feedback).map(function (k) { return Object.assign({ id: k }, feedback[k]); }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); }); }
  function avg(list, f) { const v = list.map(function (x) { return x[f]; }).filter(function (x) { return typeof x === "number"; }); return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; }
  function nps(list) {
    const v = list.map(function (x) { return x.nps; }).filter(function (x) { return typeof x === "number"; });
    if (!v.length) return null;
    const pro = v.filter(function (x) { return x >= 9; }).length, det = v.filter(function (x) { return x <= 6; }).length;
    return Math.round((pro - det) / v.length * 100);
  }
  function label(list, key) { const x = (list || []).find(function (p) { return p[0] === key; }); return x ? t(x[1]) : key; }
  function bars(counts, total, labels) {
    return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).map(function (k) {
      const pct = total ? Math.round(counts[k] / total * 100) : 0;
      return '<div class="fb-bar"><span class="fb-bl">' + esc(label(labels, k)) + '</span><span class="fb-bt"><i style="width:' + pct + '%"></i></span><span class="fb-bn">' + counts[k] + "</span></div>";
    }).join("");
  }
  function feedbackSection() {
    const list = fbList(), F = window.MBFeedback || { ROLES: [], FEATURES: [] };
    let h = UI('<section class="card fb-report" id="feedback"><div class="br-head"><div><span class="eyebrow sm">Feedback</span><h2>') + t("Tester feedback") + '</h2><p class="muted small">' + t("Answers from the feedback form (inside the boards and at the link below).") + '</p></div>' +
      '<div class="br-actions"><button class="btn sm" data-copy-fb>' + t("Copy form link") + "</button>" + (list.length ? '<button class="btn sm primary" id="fbCsv">' + t("Export CSV") + "</button>" : "") + "</div></div>";
    h += '<div class="copy-row"><input readonly value="' + esc(abs("../feedback/")) + '" class="no-i18n"></div>';
    if (!list.length) return h + '<div class="empty-big"><p class="muted">' + t("No feedback yet. Share the form link with your testers.") + "</p></div></section>";
    const a1 = avg(list, "sat"), a2 = avg(list, "ease"), n = nps(list);
    const roles = {}, feats = {};
    list.forEach(function (x) { if (x.role) roles[x.role] = (roles[x.role] || 0) + 1; Object.keys(x.features || {}).forEach(function (f) { feats[f] = (feats[f] || 0) + 1; }); });
    h += '<div class="fb-kpis"><div><b>' + list.length + "</b><span>" + t("Responses") + "</span></div>" +
      "<div><b>" + (a1 === null ? "–" : a1.toFixed(1)) + "<small>/5</small></b><span>" + t("Satisfaction") + "</span></div>" +
      "<div><b>" + (a2 === null ? "–" : a2.toFixed(1)) + "<small>/5</small></b><span>" + t("Ease of use") + "</span></div>" +
      "<div><b>" + (n === null ? "–" : (n > 0 ? UI("+") : "") + n) + "</b><span>NPS</span></div></div>";
    h += '<div class="fb-cols"><div><h3>' + t("Roles") + "</h3>" + bars(roles, list.length, F.ROLES) + "</div><div><h3>" + t("Features tried") + "</h3>" + bars(feats, list.length, F.FEATURES) + "</div></div>";
    h += "<h3>" + t("Responses") + '</h3><div class="fb-resp">' + list.map(function (x) {
      return '<article class="fb-item"><header><b class="no-i18n">' + esc(x.name || x.email || "") + '</b> <span class="muted small no-i18n">' + esc(x.email || "") + " · " + (x.t ? fmtDate(x.t) : "") + "</span>" +
        '<span class="fb-tags"><span>' + esc(label(F.ROLES, x.role)) + "</span><span>★ " + (x.sat || "–") + "</span><span>" + t("Ease") + " " + (x.ease || "–") + "</span><span>NPS " + (x.nps === undefined ? "–" : x.nps) + "</span></span>" +
        '<button class="link" data-delfb="' + x.id + '">' + t("delete") + "</button></header>" +
        (x.pain ? '<p><b>' + t("Difficulty / bug:") + '</b> <span class="no-i18n">' + esc(x.pain) + "</span></p>" : "") +
        (x.ideas ? '<p><b>' + t("Suggestions:") + '</b> <span class="no-i18n">' + esc(x.ideas) + "</span></p>" : "") + "</article>";
    }).join("") + "</div></section>";
    return h;
  }
  function exportCsv() {
    const F = window.MBFeedback || { FEATURES: [] };
    const cols = ["date", "name", "email", "role", "satisfaction_1_5", "ease_1_5", "nps_0_10", "features", "difficulty_bug", "suggestions", "board"];
    const q = function (v) { v = v == null ? "" : String(v); return '"' + v.replace(/"/g, '""') + '"'; };
    const rows = fbList().map(function (x) {
      return [x.t ? new Date(x.t).toISOString() : "", x.name, x.email, x.role, x.sat, x.ease, x.nps, Object.keys(x.features || {}).map(function (f) { return label(F.FEATURES, f); }).join("; "), x.pain, x.ideas, x.board].map(q).join(",");
    });
    const blob = new Blob(["\ufeff" + cols.join(",") + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "cm-collaborator-feedback-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------------- UI ---------------- */
  function templateOptions() { return TEMPLATES.map(function (p) { return '<option value="' + p[0] + '">' + t(p[1]) + "</option>"; }).join(""); }
  function roleSelect(name, val, attr) {
    return '<select ' + (name ? 'name="' + name + '" ' : "") + (attr || "") + ' aria-label="' + t("Access") + '"><option value="editor"' + (val !== "viewer" ? " selected" : "") + ">" + t("Can edit") + '</option><option value="viewer"' + (val === "viewer" ? " selected" : "") + ">" + t("View only") + "</option></select>";
  }
  function wsCard(id) {
      const w = ws[id], boards = w.boards || {}, members = w.members || {};
      const bIds = sortByCreated(boards), mIds = Object.keys(members).sort(function (a, b) { return (members[a].name || "").localeCompare(members[b].name || ""); });
      const bl = bIds.map(function (b) {
        const x = boards[b];
        return '<li class="brow"><span class="b-ic" aria-hidden="true"></span><span class="m-who"><b class="no-i18n">' + esc(x.title) + '</b><span class="muted">' + esc(tplName(x.template)) + ' · <span class="no-i18n">' + esc(b) + "</span></span></span>" +
          '<a class="btn sm primary" href="../board/?id=' + encodeURIComponent(b) + '">Open</a>' +
          '<button class="btn sm" data-copy="' + b + '">Copy link</button>' +
          '<button class="btn sm ghost" data-ren="' + id + "|" + b + '">Rename</button>' +
          '<button class="btn sm ghost danger-t" data-delb="' + id + "|" + b + '">Delete</button></li>';
      }).join("");
      const ml = mIds.map(function (k) {
        const m = members[k];
        return '<li class="member"><span class="av sm no-i18n">' + esc((m.name || m.email)[0].toUpperCase()) + '</span><span class="m-who"><b class="no-i18n">' + esc(m.name || "") + '</b><span class="muted no-i18n">' + esc(m.email) + "</span></span>" +
          roleSelect("", m.role, 'data-role="' + id + "|" + k + '"') +
          '<button class="btn sm" data-invite="' + id + "|" + k + '">Resend invite</button><button class="btn sm" data-welcome="' + id + "|" + k + '" title="' + esc(m.welcomed ? t("Welcome e-mail sent on") + " " + fmtDate(m.welcomed) : t("Welcome e-mail not sent yet")) + '">' + (m.welcomed ? "✓ " : "✉ ") + t("Welcome") + '</button><button class="btn sm" data-prospect="' + id + "|" + k + '" title="' + esc(m.prospected ? t("Prospecting e-mail sent on") + " " + fmtDate(m.prospected) : t("Prospecting e-mail not sent yet")) + '">' + (m.prospected ? "✓ " : "✉ ") + t("Prospecting") + '</button><button class="btn sm ghost danger-t" data-remove="' + id + "|" + k + '">Remove</button>' +
          (m.prospected ? '<span class="xp prospected">' + esc(t("Prospecting sent")) + " · " + fmtDate(m.prospected) + "</span>" : "") +
          '<span class="m-exp">' + expiryBadge(m) + '<button class="link" data-ext="' + id + "|" + k + '|7">' + t("+7 days") + "</button>" + (m.expires ? '<button class="link" data-ext="' + id + "|" + k + '|0">' + t("Make full access") + "</button>" : "") + "</span></li>";
      }).join("");
      return '<section class="card ws-card" id="ws-' + id + UI('"><div class="br-head"><div><span class="eyebrow sm">Workspace</span><h2 class="no-i18n">') + esc(w.info.name) + "</h2>" + (w.info.accessDays ? '<span class="xp">' + esc(t("Default access")) + ": " + w.info.accessDays + " " + esc(t("days")) + "</span>" : "") + (w.info.prospect ? ' <span class="xp">' + esc(t("Prospecting workspace")) + "</span>" : "") + "</div>" +
        areaSelect("", w.info.area || "", 'data-wsarea="' + id + '"') +
        '<button class="btn sm ghost danger-t" data-delws="' + id + '">Delete workspace</button></div>' +
        '<div class="ws-cols"><div><h3>Boards <span class="count">' + bIds.length + "</span></h3>" +
        '<ul class="members">' + (bl || '<li class="muted small">No boards yet.</li>') + "</ul>" +
        '<form class="form-grid3" data-newboard="' + id + '"><input name="title" required placeholder="' + esc(t("Board name, e.g. Project kickoff")) + '" autocomplete="off">' +
        UI('<select name="template" aria-label="Template">') + templateOptions() + '</select>' +
        '<input name="bid" placeholder="' + esc(t("Link id (optional)")) + '" autocomplete="off" pattern="[a-z0-9-]{2,60}">' +
        '<button class="btn primary">New board</button></form>' + planList(id, w) + gameList(id, w) + itsmList(id, w) + "</div>" +
        '<div><h3>People with access <span class="count">' + mIds.length + "</span>" + (mIds.length ? ' <button class="btn sm" data-welcomeall="' + id + '">✉ ' + t("Send welcome to all") + "</button>" : "") + "</h3>" +
        '<ul class="members">' + (ml || '<li class="muted small">No one has access yet.</li>') + "</ul>" +
        '<form class="form-grid3" data-add="' + id + '"><input name="name" placeholder="' + esc(t("Name")) + '" autocomplete="off"><input name="email" type="email" required placeholder="name@email.com" autocomplete="off">' +
        roleSelect("role", "editor") + daysSelect("days", w.info.accessDays || (w.info.prospect ? 14 : 0)) +
        '<label class="mail-type">' + esc(t("E-mail type")) + ' <select name="mailType" aria-label="' + esc(t("E-mail type")) + '"><option value="welcome"' + (w.info.prospect ? "" : " selected") + ">" + esc(t("Welcome (beta)")) + '</option><option value="prospect"' + (w.info.prospect ? " selected" : "") + ">" + esc(t("Sales prospecting")) + "</option></select></label>" +
        '<button class="btn primary">Grant access</button></form><p class="muted small">' + esc(t("Prospecting: access is created first, then the e-mail is sent from the platform account. Tip: one workspace per company, with a test period (14 days).")) + "</p></div></div></section>";
  }

  /* ---------- add-on modules (ITSM, Business Game): licences per company/workspace or per person ---------- */
  function MODS() { return (window.CMModules && window.CMModules.LIST) || []; }
  function PKGS() { return (window.CMModules && window.CMModules.PACKAGES) || []; }
  function gActive(g) { return !!(g && g.on && (!g.until || g.until > Date.now())); }
  function wsMods(id) { return (ent.ws || {})[id] || {}; }
  function userMods(k) { return (ent.users || {})[k] || {}; }
  function effMods(u) { // what a person can use, and why
    const out = {};
    MODS().forEach(function (m) {
      const via = [];
      if (gActive(userMods(u.k)[m.id])) via.push(LL("individual", "individual"));
      u.acc.forEach(function (a) { if (a.st !== "off" && gActive(wsMods(a.id)[m.id])) via.push(a.ws); });
      if (via.length) out[m.id] = via;
    });
    return out;
  }
  function pkgOf(id) { const on = MODS().filter(function (m) { return gActive(wsMods(id)[m.id]); }).map(function (m) { return m.id; }).sort().join(","); const p = PKGS().find(function (x) { return x.mods.slice().sort().join(",") === on; }); return p ? p.id : "custom"; }
  function grantTxt(g) { if (!g || !g.on) return LL("Off", "Desligado"); if (!gActive(g)) return LL("Expired ", "Expirou em ") + fmtShort(g.until); return (g.plan === "beta" ? "Beta" : g.plan === "trial" ? LL("Trial", "Teste") : LL("Paid", "Contratado")) + (g.until ? LL(" · until ", " · até ") + fmtShort(g.until) : LL(" · no limit", " · sem prazo")); }
  function periodSel(attr, gs) { return periodPick('<select ' + attr + ' aria-label="' + esc(LL("Period", "Período")) + '"><option value="30|beta">Beta · 30 ' + LL("days", "dias") + '</option><option value="14|trial">' + LL("Trial · 14 days", "Teste · 14 dias") + '</option><option value="90|beta">Beta · 90 ' + LL("days", "dias") + '</option><option value="365|paid">' + LL("Paid · 12 months", "Contratado · 12 meses") + '</option><option value="0|paid">' + LL("Paid · no limit", "Contratado · sem prazo") + "</option></select>", gs); }
  /* show the period that is really in force (the select used to always reset to "Beta · 30 days") */
  function periodPick(html, gs) {
    const g = (gs || []).filter(gActive)[0]; if (!g) return html;
    const v = g.until ? (g.plan === "paid" ? "365|paid" : g.plan === "trial" ? "14|trial" : (g.until - Date.now() > 45 * DAY ? "90|beta" : "30|beta")) : "0|paid";
    return html.replace('value="' + v + '"', 'value="' + v + '" selected');
  }
  function grantObj(per) { const p = String(per || "30|beta").split("|"), d = Number(p[0]) || 0; return { on: true, until: d ? Date.now() + d * DAY : null, plan: p[1] || "beta", by: me.email, at: TS() }; }
  function modChip(id, g) { const m = MODS().find(function (x) { return x.id === id; }) || { name: id }; return '<span class="lic ' + (gActive(g) ? "ok" : g && g.on ? "off" : "none") + '" title="' + esc(grantTxt(g)) + '">' + esc(m.name) + "</span>"; }
  function modulesPane(ids) {
    const reqs = Object.keys(modReq || {}).map(function (k) { return Object.assign({ k: k }, modReq[k]); }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    let h = '<section class="card adm-sec"><div class="sec-head"><div><h2>' + LL("Modules & packages", "Módulos e pacotes") + '</h2><p class="muted small">' + LL("Boards and Planning are always included. ITSM and Business Game are add-on licences: grant them to a whole company (workspace package) or to one person. Use Beta to let a company try them.", "Quadros e Planning estão sempre incluídos. ITSM e Business Game são licenças adicionais: conceda para uma empresa inteira (pacote do workspace) ou para uma pessoa. Use Beta para deixar uma empresa experimentar.") + "</p></div></div>";
    h += '<div class="pk-legend">' + PKGS().map(function (p) { return '<span><b>' + esc(p.name) + "</b> " + esc(p.desc) + "</span>"; }).join("") + "</div>";
    if (reqs.length) h += "<h3>" + LL("Access requests", "Pedidos de acesso") + ' <span class="count warn">' + reqs.length + '</span></h3><div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>' + LL("Person", "Pessoa") + "</th><th>" + LL("Module", "Módulo") + UI("</th><th>Workspace</th><th>") + LL("Date", "Data") + "</th><th></th></tr></thead><tbody>" + reqs.map(function (r) {
      const wn = r.ws && ws[r.ws] ? ws[r.ws].info.name : "—";
      return '<tr><td class="no-i18n"><b>' + esc(r.name || r.email) + '</b> <span class="muted">' + esc(r.email) + "</span></td><td>" + modChip(r.mod, null) + '</td><td class="no-i18n">' + esc(wn) + '</td><td class="tnum">' + (r.t ? fmtShort(r.t) : "") + '</td><td class="acts">' + periodSel('data-rqper="' + r.k + '"') + '<button class="btn sm" data-rqu="' + r.k + '">' + LL("Grant to person", "Conceder à pessoa") + "</button>" + (r.ws && ws[r.ws] ? '<button class="btn sm" data-rqw="' + r.k + '">' + LL("Grant to workspace", "Conceder ao workspace") + "</button>" : "") + '<button class="link" data-rqx="' + r.k + '">' + LL("dismiss", "descartar") + "</button></td></tr>";
    }).join("") + "</tbody></table></div>";
    h += "<h3>" + LL("Companies / workspaces", "Empresas / workspaces") + UI('</h3><div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>Workspace</th><th>') + LL("Package", "Pacote") + "</th>" + MODS().map(function (m) { return "<th>" + esc(m.name) + "</th>"; }).join("") + "<th>" + LL("Period for new grants", "Período ao conceder") + "</th></tr></thead><tbody>" +
      ids.map(function (id) {
        const pk = pkgOf(id);
        return '<tr><td class="no-i18n"><b>' + esc(ws[id].info.name) + '</b><span class="muted small"> · ' + plural(Object.keys(ws[id].members || {}).length, LL("person", "pessoa"), LL("people", "pessoas")) + '</span></td><td><select data-pkg="' + id + '">' + PKGS().map(function (p) { return '<option value="' + p.id + '"' + (p.id === pk ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + (pk === "custom" ? '<option value="custom" selected>' + LL("Custom", "Personalizado") + "</option>" : "") + "</select></td>" +
          MODS().map(function (m) { const g = wsMods(id)[m.id]; return '<td><label class="mtog"><input type="checkbox" data-wmod="' + id + "|" + m.id + '"' + (gActive(g) ? " checked" : "") + "> <span>" + esc(grantTxt(g)) + "</span></label></td>"; }).join("") +
          "<td>" + periodSel('data-wper="' + id + '"', MODS().map(function (m) { return wsMods(id)[m.id]; })) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    const uk = Object.keys(ent.users || {}).filter(function (k) { return Object.keys(ent.users[k] || {}).length; });
    h += "<h3>" + LL("Individual licences", "Licenças individuais") + ' <span class="count">' + uk.length + "</span></h3>" +
      (uk.length ? '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>' + LL("Person", "Pessoa") + "</th>" + MODS().map(function (m) { return "<th>" + esc(m.name) + "</th>"; }).join("") + "</tr></thead><tbody>" + uk.map(function (k) {
        return '<tr><td class="no-i18n"><b>' + esc(k.replace(/,/g, ".")) + "</b></td>" + MODS().map(function (m) { const g = userMods(k)[m.id]; return '<td><label class="mtog"><input type="checkbox" data-umod="' + esc(k) + "|" + m.id + '"' + (gActive(g) ? " checked" : "") + "> <span>" + esc(grantTxt(g)) + "</span></label></td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" : '<p class="muted small">' + LL("None yet – grant from here or from a person's panel in Users & licences.", "Nenhuma ainda – conceda aqui ou no painel da pessoa em Usuários e licenças.") + "</p>") +
      '<form id="umForm" class="fbar f2 um-form"><input name="email" type="email" required placeholder="' + esc(LL("Person's e-mail", "E-mail da pessoa")) + '"><select name="mod">' + MODS().map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + "</option>"; }).join("") + "</select>" + periodSel('name="per"') + '<button class="btn sm primary">' + LL("Grant module", "Conceder módulo") + "</button></form>";
    return h + "</section>";
  }
  function bindModules() {
    const ref = function (path, val, msg) { const u = {}; u[path] = val; update(u, msg); };
    el.querySelectorAll("[data-pkg]").forEach(function (sel) { sel.onchange = function () {
      const id = sel.dataset.pkg, p = PKGS().find(function (x) { return x.id === sel.value; }); if (!p) return;
      const per = (el.querySelector('[data-wper="' + id + '"]') || {}).value, u = {};
      MODS().forEach(function (m) { const cur = wsMods(id)[m.id], want = p.mods.indexOf(m.id) >= 0; if (want && !gActive(cur)) u["entitlements/ws/" + id + "/" + m.id] = Object.assign(grantObj(per), { pkg: p.id }); else if (!want && cur) u["entitlements/ws/" + id + "/" + m.id] = null; else if (want && cur) u["entitlements/ws/" + id + "/" + m.id + "/pkg"] = p.id; });
      if (Object.keys(u).some(function (k) { return u[k] === null; }) && !window.confirm(LL("Remove modules from this company? People lose access to them.", "Remover módulos desta empresa? As pessoas perdem o acesso a eles."))) { sel.value = pkgOf(id); return; }
      update(u, LL("Package updated", "Pacote atualizado"));
    }; });
    el.querySelectorAll("[data-wmod]").forEach(function (c) { c.onchange = function () {
      const q = c.dataset.wmod.split("|"), per = (el.querySelector('[data-wper="' + q[0] + '"]') || {}).value;
      if (!c.checked && !window.confirm(LL("Turn this module off for the whole company?", "Desligar este módulo para a empresa inteira?"))) { c.checked = true; return; }
      ref("entitlements/ws/" + q[0] + "/" + q[1], c.checked ? grantObj(per) : null, c.checked ? LL("Module granted", "Módulo concedido") : LL("Module turned off", "Módulo desligado"));
    }; });
    el.querySelectorAll("[data-umod]").forEach(function (c) { c.onchange = function () {
      const q = c.dataset.umod.split("|"); ref("entitlements/users/" + q[0] + "/" + q[1], c.checked ? grantObj("30|beta") : null, c.checked ? LL("Module granted", "Módulo concedido") : LL("Module turned off", "Módulo desligado"));
    }; });
    /* person drawer: nothing is written until Save (workspace access + modules + period together) */
    const ds = el.querySelector("[data-dsave]");
    if (ds) {
      const k = ds.dataset.dsave, usr = buildUsers()[k], q = function (a) { return el.querySelector("[" + a + '="' + k + '"]'); };
      const init = {}; el.querySelectorAll("[data-umod2]").forEach(function (c) { init[c.dataset.umod2] = c.checked; });
      const per0 = q("data-uper") ? q("data-uper").value : "";
      const pending = function () {
        const out = [], gw = q("data-gws");
        if (gw && gw.value) out.push(LL("access to ", "acesso a ") + ((ws[gw.value] || {}).info || {}).name);
        el.querySelectorAll("[data-umod2]").forEach(function (c) { const m = c.dataset.umod2.split("|")[1], nm = ((MODS().find(function (x) { return x.id === m; }) || {}).name || m); if (c.checked !== init[c.dataset.umod2]) out.push((c.checked ? UI("+ ") : "− ") + nm); });
        if (q("data-uper") && q("data-uper").value !== per0 && Array.prototype.some.call(el.querySelectorAll("[data-umod2]"), function (c) { return c.checked; })) out.push(LL("period: ", "período: ") + q("data-uper").selectedOptions[0].textContent);
        return out;
      };
      const refresh = function () { const p = pending(); ds.querySelector("[data-dsum]").textContent = p.length ? LL("To save: ", "A salvar: ") + p.join(" · ") : LL("No changes yet", "Nenhuma alteração ainda"); ds.querySelector("[data-dok]").disabled = !p.length; ds.classList.toggle("dirty", !!p.length); };
      el.querySelectorAll('[data-umod2], [data-uper="' + k + '"], [data-gws="' + k + '"], [data-grole="' + k + '"], [data-gdays="' + k + '"]').forEach(function (x) { x.onchange = refresh; });
      ds.querySelector("[data-dcancel]").onclick = function () { render(); };
      ds.querySelector("[data-dok]").onclick = function () {
        const u = {}, parts = [], gw = q("data-gws");
        if (gw && gw.value && usr && ws[gw.value]) {
          const days = Number((q("data-gdays") || {}).value) || 0, expires = days ? Date.now() + days * DAY : null;
          u["workspaces/" + gw.value + "/members/" + k] = { email: usr.email, name: usr.name || usr.email.split("@")[0], role: (q("data-grole") || {}).value || "editor", invitedAt: TS(), invitedBy: me.email, expires: expires };
          u["userWorkspaces/" + k + "/" + gw.value] = { name: ws[gw.value].info.name, expires: expires };
          parts.push(LL("access to ", "acesso a ") + ws[gw.value].info.name);
        }
        const per = (q("data-uper") || {}).value, perCh = q("data-uper") && per !== per0;
        el.querySelectorAll("[data-umod2]").forEach(function (c) {
          const m = c.dataset.umod2.split("|")[1];
          if (c.checked && (c.checked !== init[c.dataset.umod2] || perCh)) { u["entitlements/users/" + k + "/" + m] = grantObj(per); parts.push(UI("+ ") + m); }
          else if (!c.checked && init[c.dataset.umod2]) { u["entitlements/users/" + k + "/" + m] = null; parts.push("− " + m); }
        });
        if (!Object.keys(u).length) return;
        update(u, LL("Saved: ", "Salvo: ") + parts.join(" · "));
      };
    }
    /* changing the period applies it right away to the modules already ticked (there is no separate Save) */
    el.querySelectorAll("[data-wper]").forEach(function (sl) { sl.onchange = function () {
      const isU = sl.hasAttribute("data-uper"), id = isU ? sl.dataset.uper : sl.dataset.wper, u = {};
      el.querySelectorAll(isU ? "[data-umod2]" : "[data-wmod]").forEach(function (c) { const q = (isU ? c.dataset.umod2 : c.dataset.wmod).split("|"); if (q[0] === id && c.checked) u["entitlements/" + (isU ? "users/" : "ws/") + id + "/" + q[1]] = grantObj(sl.value); });
      if (!Object.keys(u).length) return toast(LL("Period chosen – tick a module to grant it", "Período escolhido – marque um módulo para conceder"));
      update(u, LL("Period saved for ", "Período salvo para ") + Object.keys(u).length + " " + LL("module(s)", "módulo(s)"));
    }; });
    el.querySelectorAll("[data-gbtn]").forEach(function (b) { b.onclick = function () {
      const k = b.dataset.gbtn, q = function (a) { return (el.querySelector("[" + a + '="' + k + '"]') || {}).value; }, wsId = q("data-gws"), days = Number(q("data-gdays")) || 0;
      const usr = buildUsers()[k]; if (!wsId || !usr || !ws[wsId]) return;
      const expires = days ? Date.now() + days * DAY : null, u = {};
      u["workspaces/" + wsId + "/members/" + k] = { email: usr.email, name: usr.name || usr.email.split("@")[0], role: q("data-grole") || "editor", invitedAt: TS(), invitedBy: me.email, expires: expires };
      u["userWorkspaces/" + k + "/" + wsId] = { name: ws[wsId].info.name, expires: expires };
      update(u, LL("Access granted", "Acesso concedido"));
    }; });
    const uf = document.getElementById("umForm"); if (uf) uf.onsubmit = function (e) {
      e.preventDefault(); const em = uf.email.value.trim().toLowerCase(); if (!validEmail(em)) return toast(LL("Enter a valid e-mail", "Informe um e-mail válido"));
      ref("entitlements/users/" + A.key(em) + "/" + uf.mod.value, grantObj(uf.per.value), LL("Module granted", "Módulo concedido"));
    };
    el.querySelectorAll("[data-rqu],[data-rqw]").forEach(function (b) { b.onclick = function () {
      const k = b.dataset.rqu || b.dataset.rqw, r = modReq[k]; if (!r) return;
      const per = (el.querySelector('[data-rqper="' + k + '"]') || {}).value, u = {};
      if (b.dataset.rqu) u["entitlements/users/" + A.key(r.email) + "/" + r.mod] = grantObj(per); else u["entitlements/ws/" + r.ws + "/" + r.mod] = grantObj(per);
      u["moduleRequests/" + k] = null; update(u, LL("Module granted", "Módulo concedido"));
    }; });
    el.querySelectorAll("[data-rqx]").forEach(function (b) { b.onclick = function () { const u = {}; u["moduleRequests/" + b.dataset.rqx] = null; update(u); }; });
  }

  /* ---------- administration shell (Jira-like side menu) ---------- */
  const LL = function (en, pt) { return window.MBL ? window.MBL(en, pt) : (window.MB_LANG === "pt" ? pt : en); };
  const SEL = {}; let drawerK = null;
  const UF = (function () { try { return JSON.parse(localStorage.getItem("cmcollab:admuf") || "{}"); } catch (e) { return {}; } })();
  function saveUF() { try { localStorage.setItem("cmcollab:admuf", JSON.stringify(UF)); } catch (e) { /* ignore */ } }
  function accSt(m) { if (!m.expires) return "none"; const d = daysLeft(m.expires); return d <= 0 ? "off" : d <= 7 ? "soon" : "ok"; }
  function fmtShort(ts) { return new Date(ts).toLocaleDateString(window.MB_LOCALE || (PT ? "pt-BR" : "en-GB"), { day: "2-digit", month: "2-digit", year: "numeric" }); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function buildUsers() {
    const map = {};
    Object.keys(ws).forEach(function (id) {
      const w = ws[id], mm = w.members || {};
      Object.keys(mm).forEach(function (k) {
        const m = mm[k]; if (!m) return;
        const u = map[k] || (map[k] = { k: k, name: "", email: m.email || k.replace(/,/g, "."), acc: [] });
        if (m.name && !u.name) u.name = m.name;
        u.acc.push({ id: id, k: k, ws: (w.info || {}).name || id, m: m, st: accSt(m), boards: Object.keys(w.boards || {}).length, plans: Object.keys(w.plannings || {}).length, games: Object.keys(w.games || {}).length, itsm: Object.keys(w.itsm || {}).length });
      });
    });
    /* signed-in accounts that have no access yet (users/<key>, written by auth.js at every sign-in) */
    if (!OWNER) Object.keys(accounts).forEach(function (k) {
      const a = accounts[k] || {}; if (!a.email) return;
      const u = map[k] || (map[k] = { k: k, name: a.name || "", email: a.email, acc: [] });
      u.acct = a; if (!u.name && a.name) u.name = a.name;
    });
    /* people registered by an admin (invites/<key>) – they show up even before any workspace or sign-in */
    if (!OWNER) Object.keys(invites).forEach(function (k) {
      const v = invites[k] || {}; if (!v.email) return;
      const u = map[k] || (map[k] = { k: k, name: v.name || "", email: v.email, acc: [] });
      u.inv = v; if (!u.name && v.name) u.name = v.name;
    });
    Object.keys(map).forEach(function (k) {
      const u = map[k], act = u.acc.filter(function (a) { return a.st !== "off"; });
      if (!u.acc.length) { u.st = "noacc"; u.next = null; u.off = 0; u.boards = u.plans = u.games = u.itsm = 0; u.noRenew = false; u.role = "editor"; return; }
      const lim = act.filter(function (a) { return a.st !== "none"; }).map(function (a) { return a.m.expires; });
      u.next = lim.length ? Math.min.apply(null, lim) : null;
      u.st = act.some(function (a) { return a.st === "soon"; }) ? "soon" : !act.length ? "off" : act.some(function (a) { return a.st === "ok"; }) ? "ok" : "none";
      if (u.st === "off") u.next = Math.max.apply(null, u.acc.map(function (a) { return a.m.expires || 0; }));
      u.off = u.acc.length - act.length;
      u.boards = u.acc.reduce(function (s, a) { return s + a.boards; }, 0);
      u.plans = u.acc.reduce(function (s, a) { return s + a.plans; }, 0);
      u.games = u.acc.reduce(function (s, a) { return s + (a.games || 0); }, 0);
      u.itsm = u.acc.reduce(function (s, a) { return s + (a.itsm || 0); }, 0);
      u.noRenew = u.acc.some(function (a) { return a.m.noRenew; });
      const roles = {}; u.acc.forEach(function (a) { roles[a.m.role === "viewer" ? "viewer" : "editor"] = 1; });
      u.role = Object.keys(roles).length > 1 ? "mixed" : Object.keys(roles)[0];
    });
    return map;
  }
  function stLabel(u) {
    if (u.st === "noacc") return u.inv && !u.acct ? '<span class="lic soon">' + (u.inv.sent ? LL("Invited ", "Convidado em ") + fmtShort(u.inv.sent) : LL("Registered", "Cadastrado")) + "</span>" : '<span class="lic off">' + LL("No access yet", "Sem acesso ainda") + "</span>";
    if (u.st === "none") return '<span class="lic none">' + LL("No time limit", "Sem prazo") + "</span>";
    if (u.st === "off") return '<span class="lic off">' + LL("Expired", "Expirado") + "</span>";
    const d = daysLeft(u.next);
    return '<span class="lic ' + u.st + '">' + (u.st === "soon" ? LL("Expires in ", "Vence em ") + plural(d, LL("day", "dia"), LL("days", "dias")) : LL("Active", "Ativo")) + "</span>";
  }
  function roleLabel(r) { return r === "mixed" ? LL("Mixed", "Misto") : r === "viewer" ? LL("Viewer", "Leitor") : LL("Editor", "Editor"); }
  function accSel(u) { // accesses the bulk/row actions apply to (respects the workspace filter)
    return u.acc.filter(function (a) { return !UF.ws || a.id === UF.ws; });
  }
  function expUpdates(list, mode, val) {
    const u = {}, now = Date.now();
    list.forEach(function (a) {
      const base = "workspaces/" + a.id + "/members/" + a.k;
      if (mode === "norenew") { u[base + "/noRenew"] = val ? true : null; return; }
      if (mode === "add" && !a.m.expires) return; // "no time limit" stays unlimited when extending
      let e = null;
      if (mode === "add") e = Math.max(now, a.m.expires) + val * DAY;
      else if (mode === "date") e = val;
      else if (mode === "end") e = now - 1000;
      u[base + "/expires"] = e;
      if (mode !== "end") u[base + "/noRenew"] = null;
      u["userWorkspaces/" + a.k + "/" + a.id] = { name: ws[a.id].info.name, expires: e };
    });
    return u;
  }
  const MSG = { add: ["Access extended", UI("Acesso prorrogado")], date: ["Expiry date updated", "Validade atualizada"], full: ["Full access granted", UI("Acesso sem prazo concedido")], end: ["Access ended", UI("Acesso encerrado")], norenew: ["Renewal preference saved", UI("Preferência de renovação salva")] };
  function applyExp(list, mode, val) {
    if (!list.length) return false;
    if (mode === "end" && !window.confirm(LL("End access now for ", "Encerrar agora o acesso de ") + plural(list.length, LL("access", "acesso"), LL("accesses", "acessos")) + "?\n\n" + list.map(function (a) { return a.m.email + " · " + a.ws; }).join("\n"))) return false;
    update(expUpdates(list, mode, val), LL(MSG[mode][0], MSG[mode][1]));
    return true;
  }
  function usersFiltered(map) {
    const q = (UF.q || "").toLowerCase();
    return Object.keys(map).map(function (k) { return map[k]; }).filter(function (u) {
      if (UF.ws && !u.acc.some(function (a) { return a.id === UF.ws; })) return false;
      if (UF.st && UF.st !== "all") { if (UF.st === "norenew" ? !u.noRenew : u.st !== UF.st) return false; }
      if (q && (u.name + " " + u.email + " " + u.acc.map(function (a) { return a.ws; }).join(" ")).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) {
      if (UF.sort === "exp") { const x = a.st === "none" ? 9e15 : a.next || 0, y = b.st === "none" ? 9e15 : b.next || 0; if (x !== y) return x - y; }
      return (a.name || a.email).localeCompare(b.name || b.email);
    });
  }
  function overviewPane(ids, map) {
    const users = Object.keys(map).map(function (k) { return map[k]; });
    const nB = ids.reduce(function (a, id) { return a + Object.keys(ws[id].boards || {}).length; }, 0);
    const nP = ids.reduce(function (a, id) { return a + Object.keys(ws[id].plannings || {}).length; }, 0);
    const cnt = function (st) { return users.filter(function (u) { return u.st === st; }).length; };
    const att = [];
    users.forEach(function (u) { u.acc.forEach(function (a) { if (a.st === "soon" || (a.st === "off" && daysLeft(a.m.expires) > -30)) att.push({ u: u, a: a }); }); });
    att.sort(function (x, y) { return x.a.m.expires - y.a.m.expires; });
    const tile = function (n, l, go, cls) { return '<button class="ov-tile' + (cls ? " " + cls : "") + '"' + (go ? ' data-go="' + go + '"' : "") + "><b>" + n + "</b><span>" + l + "</span></button>"; };
    let h = '<section class="card adm-sec"><div class="sec-head"><div><h2>' + LL("Overview", "Visão geral") + '</h2><p class="muted small">' + LL("Everything that needs a decision first: accesses about to expire and recently expired.", "Primeiro, o que pede decisão: acessos vencendo e expirados recentemente.") + "</p></div></div>" +
      '<div class="ov-grid">' + tile(users.length, LL("People", "Pessoas"), "users:all") + tile(cnt("ok") + cnt("none"), LL("Active", "Ativos"), "users:ok") + tile(cnt("soon"), LL("Expiring ≤ 7 days", "Vencendo em até 7 dias"), "users:soon", cnt("soon") ? "warn" : "") + tile(cnt("off"), LL("Expired", "Expirados"), "users:off", cnt("off") ? "bad" : "") +
      tile(ids.length, UI("Workspaces"), "ws") + tile(nB, LL("Boards", "Quadros"), "ws") + tile(nP, LL("Plannings & dashboards", "Planejamentos e painéis"), "ws") +
      (!OWNER ? tile(Object.keys(signups).filter(function (k) { return (signups[k] || {}).status !== "invited"; }).length, LL("Pending sign-ups", "Inscrições pendentes"), "signups") : "") + "</div>";
    h += "<h3>" + LL("Needs attention", "Requer atenção") + ' <span class="count">' + att.length + "</span></h3>";
    h += att.length ? '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>' + LL("Person", "Pessoa") + UI("</th><th>Workspace</th><th>") + LL("Valid until", "Validade") + "</th><th>" + LL("Status", "Situação") + "</th><th>" + LL("Decision", "Decisão") + "</th></tr></thead><tbody>" + att.map(function (x) {
      const a = x.a, ref = a.id + "|" + a.k;
      return '<tr><td><button class="lnk-u" data-user="' + esc(x.u.k) + '"><b class="no-i18n">' + esc(x.u.name || x.u.email) + '</b><span class="muted no-i18n">' + esc(x.u.email) + '</span></button></td><td class="no-i18n">' + esc(a.ws) + "</td><td class=\"tnum\">" + fmtShort(a.m.expires) + "</td><td>" + stLabel({ st: a.st, next: a.m.expires }) + (a.m.noRenew ? ' <span class="lic nr">' + LL("Won't renew", "Não renovar") + "</span>" : "") + '</td><td class="acts"><button class="btn sm" data-aexp="' + ref + '|add|7">+7</button><button class="btn sm" data-aexp="' + ref + '|add|30">+30</button><button class="btn sm ghost" data-aexp="' + ref + '|norenew|' + (a.m.noRenew ? 0 : 1) + '">' + (a.m.noRenew ? LL("Renew", "Renovar") : LL("Don't renew", "Não renovar")) + "</button></td></tr>";
    }).join("") + "</tbody></table></div>" : '<p class="muted small">' + LL("Nothing expiring in the next 7 days.", "Nenhum acesso vencendo nos próximos 7 dias.") + "</p>";
    return h + "</section>";
  }
  /* ---- Usage & adoption (from users/<key>: last, first, days/<date>, mods/<module>) ---- */
  const AF = { q: "", per: "30", by: "" }; /* audit filters */
  function usagePane(ids, map) {
    const now = Date.now(), d7 = now - 7 * DAY, d30 = now - 30 * DAY;
    const acc = Object.keys(accounts).map(function (k) { return Object.assign({ k: k }, accounts[k]); }).filter(function (a) { return a.email; });
    const lastOf = function (a) { const ds = Object.keys(a.days || {}).sort(); const ld = ds.length ? Date.parse(ds[ds.length - 1] + "T12:00:00Z") : 0; return Math.max(Number(a.last) || 0, ld); };
    const a7 = acc.filter(function (a) { return lastOf(a) >= d7; }).length, a30 = acc.filter(function (a) { return lastOf(a) >= d30; }).length;
    const inact = acc.filter(function (a) { return lastOf(a) && lastOf(a) < d30; });
    const members = Object.keys(map).filter(function (k) { return map[k].acc.some(function (x) { return x.st !== "off"; }); });
    const never = members.filter(function (k) { return !accounts[k]; });
    const nw = acc.filter(function (a) { return Number(a.first) >= d30; }).length;
    const tile = function (n, l, sub, cls) { return '<div class="ov-tile' + (cls ? " " + cls : "") + '"><b>' + n + "</b><span>" + l + "</span>" + (sub ? '<small class="muted">' + sub + "</small>" : "") + "</div>"; };
    const pc = function (a, b) { return b ? Math.round(a / b * 100) + "%" : "–"; };
    /* daily actives – last 30 days */
    const days = []; for (let i = 29; i >= 0; i--) { const d = new Date(now - i * DAY).toISOString().slice(0, 10); days.push([d, acc.filter(function (a) { return a.days && a.days[d]; }).length]); }
    const mx = Math.max(1, Math.max.apply(null, days.map(function (d) { return d[1]; })));
    const chart = '<div class="us-bars" role="img" aria-label="' + esc(LL("Active people per day", "Pessoas ativas por dia")) + '">' + days.map(function (d) { return '<span title="' + esc(fmtShort(Date.parse(d[0] + "T12:00:00Z")) + " · " + d[1]) + '"><i style="height:' + Math.max(2, d[1] / mx * 100) + '%"></i></span>'; }).join("") + '</div><div class="us-ax muted small"><span>' + fmtShort(Date.parse(days[0][0] + "T12:00:00Z")) + "</span><span>" + LL("today", "hoje") + "</span></div>";
    /* adoption per module (used in the last 30 days) */
    const MODL = [["collab", LL("Collaboration (boards)", "Colaboração (quadros)")], ["planning", LL("Planning", "Planejamento")], ["itsm", "ITSM"], ["game", "Business Game"], ["sst", LL("Health", "Saúde")]];
    const modRows = MODL.map(function (m) { const n = acc.filter(function (a) { return a.mods && Number(a.mods[m[0]]) >= d30; }).length; return '<div class="us-row"><span>' + m[1] + '</span><span class="us-tr"><i style="width:' + (a30 ? n / Math.max(a30, 1) * 100 : 0) + '%"></i></span><b>' + n + '</b><small class="muted">' + pc(n, a30) + "</small></div>"; }).join("");
    /* per workspace */
    const wsRows = ids.map(function (id) {
      const w = ws[id], mm = w.members || {}, ks = Object.keys(mm).filter(function (k) { return !mm[k].expires || mm[k].expires > now; });
      const act = ks.filter(function (k) { return accounts[k] && lastOf(Object.assign({}, accounts[k])) >= d30; }).length;
      const last = Math.max.apply(null, [0].concat(ks.map(function (k) { return accounts[k] ? lastOf(accounts[k]) : 0; })));
      return { id: id, name: (w.info || {}).name || id, n: ks.length, act: act, last: last, b: Object.keys(w.boards || {}).length, p: Object.keys(w.plannings || {}).length };
    }).sort(function (a, b) { return b.act - a.act || b.n - a.n; });
    let h = '<section class="card adm-sec"><div class="sec-head"><div><h2>' + LL("Usage & adoption", "Uso e adoção") + '</h2><p class="muted small">' + LL("Who is really using the platform, which modules and in which workspaces – to act before a licence is wasted.", "Quem está usando de verdade, quais módulos e em quais workspaces – para agir antes de uma licença ser desperdiçada.") + '</p></div><button class="btn sm" id="usCsv">' + LL("Export CSV", "Exportar CSV") + "</button></div>" +
      '<div class="ov-grid">' + tile(acc.length, LL("Accounts", "Contas"), LL("signed in at least once", "entraram pelo menos uma vez")) + tile(a7, LL("Active in 7 days", "Ativos em 7 dias"), pc(a7, acc.length)) + tile(a30, LL("Active in 30 days", "Ativos em 30 dias"), pc(a30, acc.length), "ok") +
      tile(inact.length, LL("Inactive > 30 days", "Inativos há mais de 30 dias"), "", inact.length ? "warn" : "") + tile(never.length, LL("Never signed in", "Nunca entraram"), LL("have access", "têm acesso"), never.length ? "warn" : "") + tile(nw, LL("New in 30 days", "Novos em 30 dias")) + "</div>" +
      '<div class="us-g2"><div class="us-card"><h3>' + LL("Active people per day · 30 days", "Pessoas ativas por dia · 30 dias") + "</h3>" + chart + '</div><div class="us-card"><h3>' + LL("Adoption by module · 30 days", "Adoção por módulo · 30 dias") + "</h3>" + modRows + '<p class="muted small">' + LL("% of the people active in 30 days.", "% das pessoas ativas em 30 dias.") + "</p></div></div>" +
      '<h3>' + LL("By workspace", "Por workspace") + UI('</h3><div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>Workspace</th><th>') + LL("People with access", "Pessoas com acesso") + "</th><th>" + LL("Active 30 d", "Ativas 30 d") + "</th><th>" + LL("Adoption", "Adoção") + "</th><th>" + LL("Last activity", "Última atividade") + "</th><th>" + LL("Boards", "Quadros") + "</th><th>" + LL("Plannings", "Planejamentos") + "</th></tr></thead><tbody>" +
      wsRows.map(function (r) { return '<tr><td data-l="Workspace" class="no-i18n"><b>' + esc(r.name) + '</b></td><td data-l="' + esc(LL("People", "Pessoas")) + '" class="tnum">' + r.n + '</td><td data-l="' + esc(LL("Active", "Ativas")) + '" class="tnum">' + r.act + '</td><td data-l="' + esc(LL("Adoption", "Adoção")) + '"><span class="us-tr sm"><i style="width:' + (r.n ? r.act / r.n * 100 : 0) + '%"></i></span> ' + pc(r.act, r.n) + '</td><td data-l="' + esc(LL("Last activity", "Última atividade")) + '" class="tnum">' + (r.last ? fmtShort(r.last) : "—") + '</td><td data-l="' + esc(LL("Boards", "Quadros")) + '" class="tnum">' + r.b + '</td><td data-l="' + esc(LL("Plannings", "Planejamentos")) + '" class="tnum">' + r.p + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      "<h3>" + LL("Inactive or never signed in", "Inativos ou que nunca entraram") + ' <span class="count">' + (inact.length + never.length) + "</span></h3>" +
      (inact.length + never.length ? '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>' + LL("Person", "Pessoa") + "</th><th>" + LL("Last access", "Último acesso") + UI("</th><th>Workspaces</th><th></th></tr></thead><tbody>") +
        never.map(function (k) { return { k: k, u: map[k], last: 0 }; }).concat(inact.map(function (a) { return { k: a.k, u: map[a.k], a: a, last: lastOf(a) }; })).slice(0, 200).map(function (x) {
          const nm = x.u ? (x.u.name || x.u.email) : (x.a.name || x.a.email), em = x.u ? x.u.email : x.a.email;
          return '<tr><td data-l="' + esc(LL("Person", "Pessoa")) + '"><b class="no-i18n">' + esc(nm) + '</b> <span class="muted small no-i18n">' + esc(em) + '</span></td><td data-l="' + esc(LL("Last access", "Último acesso")) + '" class="tnum">' + (x.last ? fmtShort(x.last) + ' <span class="muted small">(' + Math.floor((now - x.last) / DAY) + " " + LL("days", "dias") + ")</span>" : '<span class="lic nr">' + LL("never", "nunca") + "</span>") + '</td><td data-l="Workspaces" class="no-i18n">' + esc(x.u ? x.u.acc.map(function (a) { return a.ws; }).join(" · ") : "—") + '</td><td class="go">' + (map[x.k] ? '<button class="btn sm" data-user="' + esc(x.k) + '">' + LL("Manage", "Gerenciar") + " ›</button>" : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>" : '<p class="muted small">' + LL("Everyone with access used the platform in the last 30 days.", "Todos com acesso usaram a plataforma nos últimos 30 dias.") + "</p>") +
      '<p class="muted small">' + LL("Usage is recorded from today on (one mark per person, day and module). Days before that only show the last sign-in.", "O uso passa a ser registrado a partir de hoje (uma marca por pessoa, dia e módulo). Antes disso, só aparece o último acesso.") + "</p></section>";
    return h;
  }
  /* ---- Audit trail ---- */
  function auditRows() {
    const now = Date.now(), lim = AF.per === "all" ? 0 : now - Number(AF.per) * DAY, q = (AF.q || "").toLowerCase();
    return Object.keys(auditLog).map(function (k) { return Object.assign({ id: k }, auditLog[k]); }).filter(function (e) {
      if ((Number(e.t) || 0) < lim) return false; if (AF.by && e.by !== AF.by) return false;
      return !q || [e.act, e.area, e.who, e.ws, e.by].join(" ").toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
  }
  function auditPane() {
    const rows = auditRows(), bys = {}; Object.keys(auditLog).forEach(function (k) { if (auditLog[k].by) bys[auditLog[k].by] = 1; });
    const when = function (ts) { return new Date(ts).toLocaleString(window.MB_LOCALE || (PT ? "pt-BR" : "en-GB"), { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
    return '<section class="card adm-sec"><div class="sec-head"><div><h2>' + LL("Audit trail", "Auditoria") + '</h2><p class="muted small">' + LL("Every administrative change – who did it, what, for whom and when. Kept for governance and can be exported.", "Toda alteração administrativa – quem fez, o quê, para quem e quando. Fica guardada para governança e pode ser exportada.") + '</p></div><button class="btn sm" id="auCsv">' + LL("Export CSV", "Exportar CSV") + "</button></div>" +
      '<div class="fbar f2"><input id="auQ" type="search" value="' + esc(AF.q) + '" placeholder="' + esc(LL("Search action, person, workspace…", "Buscar ação, pessoa, workspace…")) + '"><select id="auPer"><option value="7"' + (AF.per === "7" ? " selected" : "") + ">" + LL("Last 7 days", "Últimos 7 dias") + '</option><option value="30"' + (AF.per === "30" ? " selected" : "") + ">" + LL("Last 30 days", "Últimos 30 dias") + '</option><option value="90"' + (AF.per === "90" ? " selected" : "") + ">" + LL("Last 90 days", "Últimos 90 dias") + '</option><option value="all"' + (AF.per === "all" ? " selected" : "") + ">" + LL("All", "Tudo") + '</option></select><select id="auBy" class="no-i18n"><option value="">' + LL("Everyone", "Todos") + "</option>" + Object.keys(bys).sort().map(function (b) { return '<option value="' + esc(b) + '"' + (AF.by === b ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("") + "</select></div>" +
      (rows.length ? '<div class="tbl-wrap"><table class="adm-tbl au-tbl"><thead><tr><th>' + LL("When", "Quando") + "</th><th>" + LL("Who", "Quem") + "</th><th>" + LL("Action", "Ação") + "</th><th>" + LL("Area", "Área") + "</th><th>" + LL("For", "Para") + UI("</th><th>Workspace</th></tr></thead><tbody>") +
        rows.slice(0, 400).map(function (e) { return '<tr><td data-l="' + esc(LL("When", "Quando")) + '" class="tnum">' + (e.t ? when(e.t) : "—") + '</td><td data-l="' + esc(LL("Who", "Quem")) + '" class="no-i18n">' + esc(e.by || "") + '</td><td data-l="' + esc(LL("Action", "Ação")) + '"><b>' + esc(e.act || "") + '</b><details class="au-d"><summary>' + (e.n || 0) + " " + LL("field(s)", "campo(s)") + '</summary><pre class="no-i18n">' + esc(e.paths || "") + '</pre></details></td><td data-l="' + esc(LL("Area", "Área")) + '">' + esc(e.area || "") + '</td><td data-l="' + esc(LL("For", "Para")) + '" class="no-i18n">' + esc(e.who || "—") + '</td><td data-l="Workspace" class="no-i18n">' + esc(e.ws || "—") + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        (rows.length > 400 ? '<p class="muted small">' + LL("Showing 400 – export the CSV for all.", "Mostrando 400 – exporte o CSV para ver todos.") + "</p>" : "")
        : '<p class="muted small">' + (Object.keys(auditLog).length ? LL("Nothing matches the filters.", "Nada corresponde aos filtros.") : LL("The audit trail starts with the next administrative change.", "A auditoria começa a partir da próxima alteração administrativa.")) + "</p>") + "</section>";
  }
  function csvDl(name, head, rows) {
    const q = function (v) { v = v == null ? "" : String(v); return '"' + v.replace(/"/g, '""') + '"'; };
    const blob = new Blob(["﻿" + [head].concat(rows).map(function (r) { return r.map(q).join(";"); }).join("\n")], { type: "text/csv;charset=utf-8" });
    const x = document.createElement("a"); x.href = URL.createObjectURL(blob); x.download = name + "-" + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(x); x.click(); x.remove();
  }
  /* ---------------- Companies (organizations): company admin view + platform view ---------------- */
  function ORG_ROLES() { return { owner: LL("Owner", "Proprietário"), admin: LL("Company admin", "Admin da empresa"), billing: LL("Billing admin", "Admin de cobrança") }; }
  function orgLimits(o) {
    const inf = (o && o.info) || {}, P = window.CM_PLANS || {}, id = P[inf.plan] ? inf.plan : "free", b = P[id] || { seats: 2, workspaces: 1 };
    const seats = Number(inf.seats) || b.seats;
    const wsLim = id === "pro" ? 11 : id === "team" ? 50 * Math.max(seats, 1) : id === "enterprise" ? 9999 : (b.workspaces || 1);
    return { id: id, name: b.name || id, seats: seats, ws: wsLim, admins: id === "pro" || id === "free" ? 1 : 999, until: inf.until || null };
  }
  function orgPeople(oid) { /* distinct people with active access in the company's workspaces (company admins not counted) */
    const o = orgs[oid] || {}, adm = o.admins || {}, out = {};
    Object.keys(o.workspaces || {}).forEach(function (w) { const mm = (ws[w] || {}).members || {}; Object.keys(mm).forEach(function (k) { const m = mm[k]; if (!adm[k] && m && (!m.expires || m.expires > Date.now())) out[k] = m.email || k.replace(/,/g, "."); }); });
    return out;
  }
  function orgOfWs(id) { return ((ws[id] || {}).info || {}).org || null; }
  function myOrgRole(oid) { return isPlatformAdmin() ? "owner" : ((orgs[oid] || {}).admins || {})[MEK] || null; }
  function isPlatformAdmin() { return !OWNER; }
  function canOrg(oid) { const r = myOrgRole(oid); return r === "owner" || r === "admin"; }
  function meter(used, lim) { const pc = lim >= 9999 ? 0 : Math.min(100, used / Math.max(lim, 1) * 100); return '<span class="org-meter' + (pc >= 100 ? " full" : pc >= 85 ? " near" : "") + '"><i style="width:' + pc + '%"></i></span><b class="tnum">' + used + " / " + (lim >= 9999 ? "∞" : lim) + "</b>"; }
  /* ================= Companies (Jira-style): compact list → company page with tabs ================= */
  /* areas = optional sub-groups of workspaces inside a company (workspaces/<id>/info/group) */
  const GLOBAL = "~global";
  function wsGroup(id) { return String((((ws[id] || {}).info) || {}).group || "").trim(); }
  function orgGroups(ids) { const g = {}; ids.forEach(function (id) { const x = wsGroup(id); if (x) g[x] = (g[x] || 0) + 1; }); return g; }
  function wsNm(id) { return (((ws[id] || {}).info) || {}).name || id; }
  function wsOwnerTxt(id) { const i = ((ws[id] || {}).info) || {}; return i.ownerEmail || String(i.owner || i.createdBy || "—").replace(/,/g, "."); }
  function orgWsIds(oid) { return oid === GLOBAL ? Object.keys(ws).filter(function (id) { return !orgOfWs(id) || !orgs[orgOfWs(id)]; }) : Object.keys((orgs[oid] || {}).workspaces || {}).filter(function (id) { return ws[id]; }); }
  function OS(oid) { UF.os = UF.os || {}; UF.os[oid] = UF.os[oid] || {}; return UF.os[oid]; } /* per-company UI state: tab, q, area, flat, pq */
  function inArea(oid, id) { const a = OS(oid).area || ""; return !a || (a === "~" ? !wsGroup(id) : wsGroup(id) === a); }
  function initials(s) { const p = String(s || "?").replace(/@.*/, "").replace(/[._-]+/g, " ").split(/\s+/).map(function (w) { return w.replace(/[^0-9A-Za-zÀ-ÿ]/g, ""); }).filter(Boolean); return ((p[0] || "?")[0] + (p[1] ? p[1][0] : "")).toUpperCase(); }
  function dots(attr) { return '<button class="btn sm ghost kebab" ' + attr + ' aria-label="' + esc(LL("Actions", "Ações")) + '" title="' + esc(LL("Actions", "Ações")) + '">⋯</button>'; }
  function canManageWs(id) { const i = ((ws[id] || {}).info) || {}; return isPlatformAdmin() || i.owner === MEK || !!(i.org && canOrg(i.org)); }
  /* ---------- small dialogs ---------- */
  function formDlg(title, fields, okLabel) { /* resolves with the form element, or null */
    return new Promise(function (res) {
      const old = document.getElementById("fmDlg"); if (old) old.remove();
      document.body.insertAdjacentHTML("beforeend", '<div class="modal-lite" id="fmDlg" role="dialog" aria-modal="true"><form class="card cf-card fm-card"><h2>' + esc(title) + "</h2>" + fields + '<div class="row-end"><button type="button" class="btn" data-fx>' + esc(LL("Cancel", "Cancelar")) + '</button><button class="btn primary">' + esc(okLabel) + "</button></div></form></div>");
      const d = document.getElementById("fmDlg"), f = d.querySelector("form"), done = function (v) { d.remove(); document.removeEventListener("keydown", key); res(v); };
      const key = function (e) { if (e.key === "Escape") done(null); };
      document.addEventListener("keydown", key);
      d.onclick = function (e) { if (e.target === d) done(null); };
      d.querySelector("[data-fx]").onclick = function () { done(null); };
      f.onsubmit = function (e) { e.preventDefault(); const vals = {}; Array.prototype.forEach.call(f.elements, function (x) { if (!x.name) return; if (x.type === "checkbox") { if (x.value === "on") vals[x.name] = x.checked; else if (x.checked) (vals[x.name] = vals[x.name] || []).push(x.value); } else vals[x.name] = x.value; }); done(vals); };
      const first = f.querySelector("input:not([type=checkbox]),select"); if (first) { first.focus(); if (first.select) first.select(); }
    });
  }
  function menuAt(btn, items) { /* items: [label, fn, cls] or "-" */
    const old = document.getElementById("kbMenu"); if (old) { const same = old.dataset.for === btn.dataset.kb; old.remove(); if (same) return; }
    const r = btn.getBoundingClientRect();
    document.body.insertAdjacentHTML("beforeend", '<div class="kb-menu" id="kbMenu" role="menu" data-for="' + esc(btn.dataset.kb || "") + '">' + items.map(function (it, n) { return it === "-" ? '<hr>' : '<button role="menuitem" data-kbi="' + n + '" class="' + (it[2] || "") + '">' + esc(it[0]) + "</button>"; }).join("") + "</div>");
    const m = document.getElementById("kbMenu");
    const top = r.bottom + window.scrollY + 4, left = Math.max(8, Math.min(window.scrollX + r.right - m.offsetWidth, window.scrollX + document.documentElement.clientWidth - m.offsetWidth - 8));
    m.style.top = top + "px"; m.style.left = left + "px";
    m.querySelectorAll("[data-kbi]").forEach(function (b) { b.onclick = function () { m.remove(); items[Number(b.dataset.kbi)][1](); }; });
    setTimeout(function () { const off = function (e) { if (!m.contains(e.target) && e.target !== btn) { m.remove(); document.removeEventListener("click", off); } }; document.addEventListener("click", off); }, 0);
    const f = m.querySelector("button"); if (f) f.focus();
  }
  /* ---------- workspace actions ---------- */
  function renameWs(id, nm) {
    nm = String(nm || "").trim().slice(0, 80); if (!nm || nm === wsNm(id)) return;
    const w = ws[id], i = w.info || {}, u = {}; u["workspaces/" + id + "/info/name"] = nm;
    if (i.org && orgs[i.org]) u["orgs/" + i.org + "/workspaces/" + id + "/name"] = nm;
    Object.keys(w.members || {}).forEach(function (k) { u["userWorkspaces/" + k + "/" + id + "/name"] = nm; }); if (i.owner) u["userWorkspaces/" + i.owner + "/" + id + "/name"] = nm;
    update(u, LL("Workspace renamed: ", "Workspace renomeado: ") + nm);
  }
  /* areas registry: orgs/<oid>/areas/<id> = {name, order}; workspaces keep the area name in info.group (and its id in info.areaId) */
  function orgAreas(oid) {
    if (!oid || oid === GLOBAL) return [];
    const reg = ((orgs[oid] || {}).areas) || {}, out = [], seen = {};
    Object.keys(reg).forEach(function (id) { const a = reg[id] || {}; if (!a.name) return; out.push({ id: id, name: String(a.name), order: Number(a.order) || 0 }); seen[String(a.name).toLowerCase()] = 1; });
    orgWsIds(oid).forEach(function (w) { const g = wsGroup(w); if (g && !seen[g.toLowerCase()]) { seen[g.toLowerCase()] = 1; out.push({ id: "", name: g, order: 999 }); } });
    return out.sort(function (a, b) { return a.order - b.order || a.name.localeCompare(b.name); });
  }
  function areaIdOf(oid, name) { const a = orgAreas(oid).find(function (x) { return x.name.toLowerCase() === String(name || "").toLowerCase(); }); return a ? a.id : ""; }
  function areaWs(oid, name) { return orgWsIds(oid).filter(function (id) { return wsGroup(id) === name; }); }
  function ensureArea(oid, name, u) { /* adds the registry entry to the update when the area is new; returns its id */
    if (!name || !oid || oid === GLOBAL) return null; const ex = areaIdOf(oid, name); if (ex) return ex;
    const id = (slug(name) || "area") + "-" + rnd(); u["orgs/" + oid + "/areas/" + id] = { name: name, order: orgAreas(oid).length + 1, created: TS(), by: me.email }; return id;
  }
  function createAreaDlg(oid) {
    formDlg(LL("New area", "Nova área"), '<label class="fm-l">' + LL("Area name", "Nome da área") + '<input name="name" required maxlength="40" class="no-i18n" placeholder="' + esc(LL("e.g. Mentoring, IT tests, Sales", "ex.: Mentoring, Testes de TI, Comercial")) + '"></label>', LL("Create area", "Criar área")).then(function (v) {
      const nm = v && String(v.name || "").trim().slice(0, 40); if (!nm) return;
      if (areaIdOf(oid, nm)) return toast(LL("This area already exists", "Esta área já existe"));
      const u = {}; ensureArea(oid, nm, u); update(u, LL("Area created: ", "Área criada: ") + nm);
    });
  }
  function renameAreaDlg(oid, name) {
    formDlg(LL("Rename area", "Renomear área"), '<label class="fm-l">' + LL("Area name", "Nome da área") + '<input name="name" required maxlength="40" class="no-i18n" value="' + esc(name) + '"></label>', LL("Save", "Salvar")).then(function (v) {
      const nm = v && String(v.name || "").trim().slice(0, 40); if (!nm || nm === name) return;
      if (areaIdOf(oid, nm)) return toast(LL("This area already exists", "Esta área já existe"));
      const u = {}, id = areaIdOf(oid, name);
      if (id) u["orgs/" + oid + "/areas/" + id + "/name"] = nm; else ensureArea(oid, nm, u);
      areaWs(oid, name).forEach(function (w) { u["workspaces/" + w + "/info/group"] = nm; if (id) u["workspaces/" + w + "/info/areaId"] = id; });
      update(u, LL("Area renamed: ", "Área renomeada: ") + nm);
    });
  }
  function deleteAreaDlg(oid, name) {
    const n = areaWs(oid, name).length;
    confirmDlg(LL("Delete area?", "Excluir área?"), '<p><b class="no-i18n">' + esc(name) + "</b></p><p class=\"muted small\">" + (n ? plural(n, LL("workspace goes", "workspace vai"), LL("workspaces go", "workspaces vão")) + " " + LL("to “General”. Nothing is deleted from them.", "para “Geral”. Nada é apagado deles.") : LL("The area is empty.", "A área está vazia.")) + "</p>", LL("Delete area", "Excluir área")).then(function (ok) {
      if (!ok) return; const u = {}, id = areaIdOf(oid, name); if (id) u["orgs/" + oid + "/areas/" + id] = null;
      areaWs(oid, name).forEach(function (w) { u["workspaces/" + w + "/info/group"] = null; u["workspaces/" + w + "/info/areaId"] = null; });
      update(u, LL("Area deleted: ", "Área excluída: ") + name);
    });
  }
  function moveAreaOrder(oid, name, dir) {
    const list = orgAreas(oid), i = list.findIndex(function (a) { return a.name === name; }), j = i + dir; if (i < 0 || j < 0 || j >= list.length) return;
    const t = list[i]; list[i] = list[j]; list[j] = t; const u = {};
    list.forEach(function (a, n) { let id = a.id; if (!id) id = ensureArea(oid, a.name, u); else u["orgs/" + oid + "/areas/" + id + "/order"] = n + 1; if (!a.id) u["orgs/" + oid + "/areas/" + id].order = n + 1; });
    update(u, LL("Area order saved", "Ordem das áreas salva"));
  }
  function grantAreaDlg(oid, name) {
    const ids = areaWs(oid, name); if (!ids.length) return toast(LL("Add workspaces to the area first", "Adicione workspaces à área primeiro"));
    formDlg(LL("Give access to the area", "Dar acesso à área") + " · " + name, '<p class="muted small">' + LL("The person gets access to all workspaces of this area", "A pessoa recebe acesso a todos os workspaces desta área") + " (" + ids.length + ').</p><label class="fm-l">' + LL("E-mails (one or more, separated by comma)", "E-mails (um ou mais, separados por vírgula)") + '<input name="emails" required class="no-i18n" placeholder="nome@empresa.com, outra@empresa.com"></label><div class="g2"><label class="fm-l">' + LL("Access period", "Prazo do acesso") + '<select name="days"><option value="0">' + LL("No time limit", "Sem prazo") + '</option><option value="14">14 ' + LL("days", "dias") + '</option><option value="30">30 ' + LL("days", "dias") + '</option><option value="90">90 ' + LL("days", "dias") + '</option></select></label><label class="chk fm-send"><input type="checkbox" name="send" checked> ' + LL("E-mail the invitation", "Enviar convite por e-mail") + "</label></div>", LL("Give access", "Dar acesso")).then(function (v) {
      if (!v) return; const ems = String(v.emails || "").split(/[,;\s]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
      const bad = ems.filter(function (x) { return !validEmail(x); }); if (!ems.length || bad.length) return toast(LL("Check the e-mails: ", "Confira os e-mails: ") + (bad.join(", ") || "—"));
      const ks = ems.map(function (em) { const k = A.key(em), prev = Object.keys(ws).map(function (x) { return (ws[x].members || {})[k]; }).filter(Boolean)[0] || {}; return { k: k, email: em, name: prev.name }; });
      const r0 = giveAccess(ks, ids, { days: Number(v.days) || 0 }); if (r0 && r0.then && v.send) r0.then(function () { inviteAndTell(ems, ids[0]); });
    });
  }
  function areaMenu(btn, oid, name) {
    const real = name !== "~", list = orgAreas(oid), i = list.findIndex(function (a) { return a.name === name; }), it = [];
    it.push([LL("New workspace in this area", "Novo workspace nesta área"), function () { newWsDlg(oid, real ? name : ""); }]);
    if (real) {
      it.push([LL("Give access to the area…", "Dar acesso à área…"), function () { grantAreaDlg(oid, name); }], "-", [LL("Rename area", "Renomear área"), function () { renameAreaDlg(oid, name); }]);
      if (i > 0) it.push([LL("Move up", "Mover para cima"), function () { moveAreaOrder(oid, name, -1); }]);
      if (i >= 0 && i < list.length - 1) it.push([LL("Move down", "Mover para baixo"), function () { moveAreaOrder(oid, name, 1); }]);
      it.push("-", [LL("Delete area", "Excluir área"), function () { deleteAreaDlg(oid, name); }, "danger-t"]);
    }
    menuAt(btn, it);
  }
  function newWsDlg(oid, area) {
    const o = orgs[oid] || {}, al = orgAreas(oid);
    formDlg(LL("New workspace", "Novo workspace"), '<label class="fm-l">' + LL("Name", "Nome") + '<input name="name" required maxlength="80" class="no-i18n" placeholder="' + esc(LL("e.g. Marketing, PMO, IT", "ex.: Marketing, PMO, TI")) + '"></label><label class="fm-l">' + LL("Area", "Área") + '<select name="group" class="no-i18n"><option value="">' + LL("General (no area)", "Geral (sem área)") + "</option>" + al.map(function (a) { return '<option value="' + esc(a.name) + '"' + (a.name === area ? " selected" : "") + ">" + esc(a.name) + "</option>"; }).join("") + "</select></label>", LL("Create workspace", "Criar workspace")).then(function (v) {
      if (!v || !String(v.name || "").trim()) return; const L0 = orgLimits(o), name = v.name.trim().slice(0, 80);
      if (Object.keys(o.workspaces || {}).length >= L0.ws) return limit(LL("The ", "O plano ") + L0.name + LL(" plan allows ", " permite ") + L0.ws + " workspaces.");
      const id = (slug(name) || "workspace") + "-" + rnd(), u = {}, g = v.group || "", aid = g ? ensureArea(oid, g, u) : null;
      u["workspaces/" + id + "/info"] = { name: name, created: TS(), createdBy: me.email, owner: MEK, ownerEmail: me.email, org: oid, orgName: (o.info || {}).name || null, group: g || null, areaId: aid || null };
      u["userWorkspaces/" + MEK + "/" + id] = { name: name, owner: true }; u["orgs/" + oid + "/workspaces/" + id] = { name: name };
      update(u, LL("Workspace created: ", "Workspace criado: ") + name);
    });
  }
  function setArea(ids, v) { v = String(v || "").trim().slice(0, 40); const u = {}, oid = ids[0] ? orgOfWs(ids[0]) : null, aid = v && oid ? ensureArea(oid, v, u) : null; ids.forEach(function (id) { u["workspaces/" + id + "/info/group"] = v || null; u["workspaces/" + id + "/info/areaId"] = aid || null; }); update(u, v ? LL("Area set: ", "Área definida: ") + v : LL("Area removed", "Área removida")); }
  function areaDlg(oid, ids) {
    const al = orgAreas(oid), cur = ids.length === 1 ? wsGroup(ids[0]) : "";
    formDlg(LL("Area", "Área") + (ids.length > 1 ? " · " + ids.length + " workspaces" : ""), '<label class="fm-l">' + LL("Move to area", "Mover para a área") + '<select name="area" class="no-i18n"><option value="">' + LL("General (no area)", "Geral (sem área)") + "</option>" + al.map(function (x) { return '<option value="' + esc(x.name) + '"' + (x.name === cur ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") + '</select></label><label class="fm-l">' + LL("…or create a new area", "…ou criar uma nova área") + '<input name="nw" maxlength="40" class="no-i18n" placeholder="' + esc(LL("New area name (optional)", "Nome da nova área (opcional)")) + '"></label>', LL("Save", "Salvar")).then(function (v) { if (v) setArea(ids, String(v.nw || "").trim() || v.area); });
  }
  function moveDlg(ids, from) {
    const opts = Object.keys(orgs).filter(function (k) { return k !== from; }).sort(function (a, b) { return ((orgs[a].info || {}).name || a).localeCompare((orgs[b].info || {}).name || b); });
    formDlg(LL("Move to company", "Mover para empresa") + (ids.length > 1 ? " · " + ids.length + " workspaces" : ""), '<label class="fm-l">' + LL("Destination", "Destino") + '<select name="to" class="no-i18n">' + opts.map(function (k) { return '<option value="' + esc(k) + '">' + esc((orgs[k].info || {}).name || k) + "</option>"; }).join("") + (from && from !== GLOBAL ? '<option value="~">' + LL("Global (no company)", "Global (sem empresa)") + "</option>" : "") + "</select></label>", LL("Move", "Mover")).then(function (v) { if (!v) return; ids.forEach(function (id) { moveWorkspace(id, v.to === "~" ? null : v.to); }); });
  }
  function wsMenu(btn, oid, id) {
    const it = [[LL("Open in My boards", "Abrir em Meus quadros"), function () { location.href = "../workspaces/#ws-" + id; }], [LL("People & access", "Pessoas e acessos"), function () { const s = OS(oid); s.tab = "people"; s.pws = id; saveUF(); render(); }], [LL("Boards, plannings & details", "Quadros, planejamentos e detalhes"), function () { UF.open = id; saveUF(); render(); const g = el.querySelector('[data-sec="ws"]'); if (g) g.click(); const d = document.getElementById("wsd-" + id); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } }]];
    if (canManageWs(id)) { it.push("-", [LL("Rename", "Renomear"), function () { startRename(id); }]); if (oid !== GLOBAL) it.push([LL("Set area", "Definir área"), function () { areaDlg(oid, [id]); }]); }
    if (isPlatformAdmin()) it.push([LL("Move to company…", "Mover para empresa…"), function () { moveDlg([id], oid); }]);
    if (canDeleteWs(id)) it.push("-", [LL("Delete workspace", "Excluir workspace"), function () { deleteWorkspace(id); }, "danger-t"]);
    menuAt(btn, it);
  }
  function startRename(id) {
    const c = el.querySelector('[data-wsname="' + id + '"]'); if (!c) return;
    const cur = wsNm(id); c.innerHTML = '<input class="ws-ren no-i18n" maxlength="80" value="' + esc(cur) + '" aria-label="' + esc(LL("Workspace name", "Nome do workspace")) + '">';
    const i = c.querySelector("input"); i.focus(); i.select(); let done = false;
    const fin = function (save) { if (done) return; done = true; if (save && i.value.trim() && i.value.trim() !== cur) renameWs(id, i.value); else render(); };
    i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); fin(true); } else if (e.key === "Escape") fin(false); };
    i.onblur = function () { fin(true); };
  }
  /* ---------- companies list ---------- */
  function treeHtml(oid) { /* areas → workspaces under a company row */
    const G = oid === GLOBAL, all = orgWsIds(oid).sort(function (a, b) { return wsNm(a).localeCompare(wsNm(b)); }), can = G ? isPlatformAdmin() : canOrg(oid);
    let blocks;
    if (G) { const m = {}; all.forEach(function (id) { const k = wsOwnerTxt(id); (m[k] = m[k] || []).push(id); }); blocks = Object.keys(m).sort().map(function (k) { return [k, m[k], "pe"]; }); }
    else { const m = {}; all.forEach(function (id) { const k = wsGroup(id) || "~"; (m[k] = m[k] || []).push(id); }); blocks = orgAreas(oid).map(function (a) { return [a.name, m[a.name] || [], "ar"]; }); if (m["~"]) blocks.push(["~", m["~"], "ar"]); }
    const wsLi = function (id) { const w = ws[id]; return '<li class="tr-ws"><span class="tr-dot"></span><a class="no-i18n" href="../workspaces/#ws-' + esc(id) + '">' + esc(wsNm(id)) + '</a><span class="muted small tr-meta">' + plural(Object.keys(w.members || {}).length, LL("person", "pessoa"), LL("people", "pessoas")) + " · " + plural(Object.keys(w.boards || {}).length, LL("board", "quadro"), LL("boards", "quadros")) + " · " + plural(Object.keys(w.plannings || {}).length, LL("planning", "planejamento"), LL("plannings", "planejamentos")) + "</span>" + dots('data-kb="t:' + esc(id) + '" data-wsmenu="' + esc(id) + '" data-org="' + esc(oid) + '"') + "</li>"; };
    let h = '<tr class="tree-row"><td colspan="6"><div class="org-tree">';
    h += blocks.length ? blocks.map(function (b) {
      const nm = b[0] === "~" ? LL("General (no area)", "Geral (sem área)") : b[0];
      return '<div class="tr-blk"><div class="tr-area' + (b[2] === "pe" ? " pe" : "") + '"><span class="tr-ic">' + (b[2] === "pe" ? "●" : "▤") + '</span><b class="no-i18n">' + esc(nm) + '</b><span class="muted small">' + b[1].length + "</span>" + (can && b[2] === "ar" ? dots('data-kb="ta:' + esc(oid + b[0]) + '" data-areamenu="' + esc(b[0]) + '" data-org="' + esc(oid) + '"') : "") + "</div>" +
        (b[1].length ? '<ul class="tr-list">' + b[1].map(wsLi).join("") + "</ul>" : '<p class="muted small tr-empty">' + LL("No workspace in this area yet.", "Ainda não há workspace nesta área.") + "</p>") + "</div>";
    }).join("") : '<p class="muted small tr-empty">' + LL("No workspaces here yet.", "Ainda não há workspaces aqui.") + "</p>";
    h += '<div class="tr-foot">' + (can && !G ? '<button class="btn sm" data-areanew data-org="' + esc(oid) + '">+ ' + LL("Area", "Área") + '</button><button class="btn sm" data-wsnew data-org="' + esc(oid) + '">+ ' + UI("Workspace") + "</button>" : "") + '<button class="btn sm ghost" data-oopen="' + esc(oid) + '">' + (G ? LL("Open Global", "Abrir Global") : LL("Open company", "Abrir empresa")) + " ›</button></div>";
    return h + "</div></td></tr>";
  }
  function orgsPane(ids) {
    if (CUR_ORG && (orgs[CUR_ORG] || CUR_ORG === GLOBAL)) return orgPane();
    const P = window.CM_PLANS || {}, q = String(UF.oq || "").toLowerCase().trim(), pf = UF.opl || "";
    const list = Object.keys(orgs).sort(function (a, b) { return ((orgs[a].info || {}).name || a).localeCompare((orgs[b].info || {}).name || b); }).filter(function (oid) {
      const o = orgs[oid], L0 = orgLimits(o); if (pf && L0.id !== pf) return false;
      return !q || ((o.info || {}).name || "").toLowerCase().indexOf(q) >= 0 || orgWsIds(oid).some(function (id) { return wsNm(id).toLowerCase().indexOf(q) >= 0; });
    });
    const free = orgWsIds(GLOBAL), freeHit = !q || free.some(function (id) { return wsNm(id).toLowerCase().indexOf(q) >= 0; }) || "global".indexOf(q) >= 0;
    let h = '<section class="card adm-sec org-list-sec"><div class="sec-head"><div><h2>' + LL("Companies & plans", "Empresas e planos") + ' <span class="count">' + Object.keys(orgs).length + '</span></h2><p class="muted small">' + LL("Open a company to manage its workspaces, people and admins.", "Abra uma empresa para gerenciar os workspaces, as pessoas e os administradores.") + '</p></div><button class="btn primary sm" data-onew>+ ' + LL("New company", "Nova empresa") + "</button></div>" +
      '<div class="org-tools"><input type="search" id="orgQ" value="' + esc(UF.oq || "") + '" placeholder="' + esc(LL("Search company or workspace", "Buscar empresa ou workspace")) + '" autocomplete="off"><select id="orgPlF" aria-label="' + esc(LL("Plan", "Plano")) + '"><option value="">' + LL("All plans", "Todos os planos") + "</option>" + Object.keys(P).map(function (k) { return '<option value="' + k + '"' + (pf === k ? " selected" : "") + ">" + esc(P[k].name) + "</option>"; }).join("") + "</select><span class=\"spacer\"></span>" + (function () { const allOpen = Object.keys(orgs).every(function (k) { return UF.oexp && UF.oexp[k]; }); return '<button class="btn sm ghost" data-oexpall="' + (allOpen ? "0" : "1") + '">' + (allOpen ? LL("Collapse all", "Recolher tudo") : LL("Expand all", "Expandir tudo")) + "</button>"; })() + "</div>";
    h += '<div class="tbl-wrap"><table class="adm-tbl org-list"><thead><tr><th>' + LL("Company", "Empresa") + "</th><th>" + LL("Plan", "Plano") + "</th><th>" + LL("Seats", "Assentos") + UI("</th><th>Workspaces</th><th>") + LL("Admins", "Administradores") + "</th><th></th></tr></thead><tbody>" +
      list.map(function (oid) {
        const o = orgs[oid], inf = o.info || {}, L0 = orgLimits(o), used = Object.keys(orgPeople(oid)).length, ad = Object.keys(o.admins || {}), wi = orgWsIds(oid), gs = orgAreas(oid);
        const hits = q ? wi.filter(function (id) { return wsNm(id).toLowerCase().indexOf(q) >= 0; }) : [];
        const ex = !!(UF.oexp && UF.oexp[oid]);
        return '<tr class="org-row' + (ex ? " open" : "") + '" data-oopen="' + esc(oid) + '" tabindex="0"><td data-l="' + esc(LL("Company", "Empresa")) + '" class="no-i18n"><button class="tr-exp" data-oexp="' + esc(oid) + '" aria-expanded="' + ex + '" aria-label="' + esc(ex ? LL("Collapse", "Recolher") : LL("Show areas and workspaces", "Mostrar áreas e workspaces")) + '">' + (ex ? "▾" : "▸") + '</button><span class="org-av">' + esc(initials(inf.name || oid)) + '</span><span class="org-nm"><b>' + esc(inf.name || oid) + "</b>" + (inf.domain ? '<span class="muted small">' + esc(inf.domain) + "</span>" : "") + (hits.length ? '<span class="muted small">' + esc(hits.slice(0, 2).map(wsNm).join(" · ")) + (hits.length > 2 ? " +" + (hits.length - 2) : "") + "</span>" : "") + "</span></td>" +
          '<td data-l="' + esc(LL("Plan", "Plano")) + '"><span class="lic">' + esc(L0.name) + "</span></td>" +
          '<td data-l="' + esc(LL("Seats", "Assentos")) + '" class="org-seat">' + meter(used, L0.seats) + "</td>" +
          '<td data-l="Workspaces"><b class="tnum">' + wi.length + "</b>" + (gs.length ? ' <span class="muted small">· ' + plural(gs.length, LL("area", "área"), LL("areas", "áreas")) + "</span>" : "") + "</td>" +
          '<td data-l="' + esc(LL("Admins", "Administradores")) + '"><span class="av-stack no-i18n" title="' + esc(ad.map(function (k) { return k.replace(/,/g, "."); }).join(", ")) + '">' + ad.slice(0, 3).map(function (k) { return '<span class="av xs">' + esc(initials(k)) + "</span>"; }).join("") + (ad.length > 3 ? '<span class="av xs more">+' + (ad.length - 3) + "</span>" : "") + "</span></td>" +
          '<td class="go"><span class="chev">›</span></td></tr>' + (ex ? treeHtml(oid) : "");
      }).join("") +
      (freeHit ? '<tr class="org-row org-global' + (UF.oexp && UF.oexp[GLOBAL] ? " open" : "") + '" data-oopen="' + GLOBAL + '" tabindex="0"><td data-l="' + esc(LL("Company", "Empresa")) + '"><button class="tr-exp" data-oexp="' + GLOBAL + '" aria-expanded="' + !!(UF.oexp && UF.oexp[GLOBAL]) + '" aria-label="' + esc(LL("Show workspaces", "Mostrar workspaces")) + '">' + (UF.oexp && UF.oexp[GLOBAL] ? "▾" : "▸") + '</button><span class="org-av gl">G</span><span class="org-nm"><b>' + LL("Global (no company)", "Global (sem empresa)") + '</b><span class="muted small">' + LL("people testing on their own", "quem testa sozinho") + '</span></span></td><td></td><td></td><td data-l="Workspaces"><b class="tnum">' + free.length + '</b></td><td></td><td class="go"><span class="chev">›</span></td></tr>' + (UF.oexp && UF.oexp[GLOBAL] ? treeHtml(GLOBAL) : "") : "") +
      (!list.length && !freeHit ? '<tr><td colspan="6" class="muted small">' + LL("Nothing matches the search.", "Nada corresponde à busca.") + "</td></tr>" : "") + "</tbody></table></div></section>";
    /* new company: hidden dialog */
    h += '<div class="modal-lite" id="orgNewDlg" hidden><div class="card cf-card"><h2>' + LL("New company", "Nova empresa") + '</h2><form id="orgNew" class="org-new v"><label class="fm-l">' + LL("Company name", "Nome da empresa") + '<input name="name" required maxlength="120"></label><label class="fm-l">' + LL("Owner's e-mail (company admin)", "E-mail do proprietário (admin da empresa)") + '<input name="owner" type="email" required></label><div class="g2"><label class="fm-l">' + LL("Plan", "Plano") + '<select name="plan">' + Object.keys(P).map(function (k) { return '<option value="' + k + '"' + (k === "team" ? " selected" : "") + ">" + esc(P[k].name) + "</option>"; }).join("") + '</select></label><label class="fm-l">' + LL("Seats", "Assentos") + '<input name="seats" type="number" min="1" value="10"></label></div><label class="fm-l">' + LL("Domain (optional)", "Domínio (opcional)") + '<input name="domain" placeholder="empresa.com.br"></label><label class="fm-l">' + LL("Administrative workspace", "Workspace administradora") + '<select name="ws" class="no-i18n"><option value="">' + LL("Create a new one", "Criar uma nova") + "</option>" + free.map(function (id) { return '<option value="' + esc(id) + '">' + esc(wsNm(id)) + "</option>"; }).join("") + '</select></label><div class="row-end"><button type="button" class="btn" data-onewx>' + LL("Cancel", "Cancelar") + '</button><button class="btn primary">' + LL("Create company", "Criar empresa") + "</button></div></form></div></div>";
    return h;
  }
  /* ---------- company page ---------- */
  function orgPane() {
    const oid = CUR_ORG, G = oid === GLOBAL, o = G ? { info: { name: LL("Global (no company)", "Global (sem empresa)") } } : orgs[oid]; if (!o) return "";
    const inf = o.info || {}, L0 = G ? null : orgLimits(o), ppl = G ? {} : orgPeople(oid), wsAll = orgWsIds(oid), adm = o.admins || {}, role = G ? "owner" : myOrgRole(oid), mgr = G ? isPlatformAdmin() : canOrg(oid), R = ORG_ROLES(), S = OS(oid), P = window.CM_PLANS || {};
    const tab = G ? "ws" : (["ws", "people", "admins", "settings", "audit"].indexOf(S.tab) >= 0 ? S.tab : "ws");
    let h = (isPlatformAdmin() ? '<div class="org-backrow"><button class="btn sm ghost" data-oback>‹ ' + LL("All companies", "Todas as empresas") + "</button></div>" : "");
    /* header */
    h += '<section class="card org-head"><span class="org-av lg' + (G ? " gl" : "") + '">' + (G ? "G" : esc(initials(inf.name || oid))) + '</span><div class="org-hmain"><span class="org-kick">' + (G ? LL("Workspaces without a company", "Workspaces sem empresa") : LL("Company", "Empresa") + " · " + esc(R[role] || "")) + "</span>" +
      (mgr && !G ? '<input id="orgName" class="org-name no-i18n" value="' + esc(inf.name || oid) + '" maxlength="120" aria-label="' + esc(LL("Company name", "Nome da empresa")) + '" title="' + esc(LL("Click to rename", "Clique para renomear")) + '">' : '<h2 class="no-i18n">' + esc(inf.name || oid) + "</h2>") +
      (G ? "" : '<div class="org-facts"><span>' + LL("Seats", "Assentos") + " " + meter(Object.keys(ppl).length, L0.seats) + "</span><span>" + UI("Workspaces") + " <b class=\"tnum\">" + wsAll.length + (L0.ws < 9999 ? " / " + L0.ws : "") + "</b></span><span>" + LL("Admins", "Administradores") + ' <b class="tnum">' + Object.keys(adm).length + "</b></span></div>") + "</div>" +
      (G ? "" : '<div class="org-plan">' + (isPlatformAdmin() ? '<label>' + LL("Plan", "Plano") + ' <select data-oplan="' + esc(oid) + '">' + Object.keys(P).map(function (k) { return '<option value="' + k + '"' + (L0.id === k ? " selected" : "") + ">" + esc(P[k].name) + "</option>"; }).join("") + '</select></label><label>' + LL("Seats", "Assentos") + ' <input type="number" min="1" max="100000" class="org-seats" data-oseats="' + esc(oid) + '" value="' + L0.seats + '"></label>' : '<span class="plan-badge">' + LL("Plan", "Plano") + ": <b>" + esc(L0.name) + "</b>" + (L0.until ? " · " + LL("until ", "até ") + fmtShort(L0.until) : "") + ' · <a href="../pricing/">' + LL("Change plan", "Mudar de plano") + "</a></span>") + "</div>") + "</section>" +
      (!G && Object.keys(ppl).length >= L0.seats ? '<p class="org-warn">' + LL("All seats are in use. To invite more people, add seats or upgrade the plan.", "Todos os assentos estão em uso. Para convidar mais pessoas, aumente os assentos ou mude o plano.") + "</p>" : "");
    /* tabs */
    const pplAll = {}; wsAll.forEach(function (id) { Object.keys(ws[id].members || {}).forEach(function (k) { pplAll[k] = 1; }); }); Object.keys(adm).forEach(function (k) { pplAll[k] = 1; });
    const TABS = G ? [] : [["ws", UI("Workspaces"), wsAll.length], ["people", LL("People", "Pessoas"), Object.keys(pplAll).length], ["admins", LL("Admins", "Administradores"), Object.keys(adm).length], ["settings", LL("Settings", "Configurações"), ""], ["audit", LL("Audit", "Auditoria"), ""]];
    if (TABS.length) h += '<nav class="org-tabs" role="tablist">' + TABS.map(function (t0) { return '<button role="tab" data-otab="' + t0[0] + '"' + (t0[0] === tab ? ' class="on" aria-selected="true"' : ' aria-selected="false"') + ">" + esc(t0[1]) + (t0[2] !== "" ? ' <span class="count">' + t0[2] + "</span>" : "") + "</button>"; }).join("") + "</nav>";
    h += '<section class="card adm-sec org-body">';
    if (tab === "ws") h += orgWsTab(oid, wsAll, mgr);
    else if (tab === "people") h += orgPeopleTab(oid, wsAll, mgr);
    else if (tab === "admins") h += orgAdminsTab(oid, adm, role, mgr, R, L0);
    else if (tab === "settings") h += orgSettingsTab(oid, inf, o.settings || {}, mgr);
    else h += orgAuditTab(o);
    return h + "</section>";
  }
  function areaChips(oid, ids) {
    const al = orgAreas(oid), cur = OS(oid).area || "", none = ids.filter(function (id) { return !wsGroup(id); }).length;
    if (!al.length) return "";
    return '<div class="chips no-i18n" role="group" aria-label="' + esc(LL("Area", "Área")) + '"><button class="ochip' + (!cur ? " on" : "") + '" data-achip="">' + LL("All", "Todas") + " <span>" + ids.length + "</span></button>" + al.map(function (a) { const n = ids.filter(function (id) { return wsGroup(id) === a.name; }).length; return '<button class="ochip' + (cur === a.name ? " on" : "") + '" data-achip="' + esc(a.name) + '">' + esc(a.name) + " <span>" + n + "</span></button>"; }).join("") + (none ? '<button class="ochip' + (cur === "~" ? " on" : "") + '" data-achip="~">' + LL("General", "Geral") + " <span>" + none + "</span></button>" : "") + "</div>";
  }
  function orgWsTab(oid, all, mgr) {
    const S = OS(oid), G = oid === GLOBAL, q = String(S.q || "").toLowerCase().trim(), hasAreas = !G && orgAreas(oid).length > 0;
    const vis = all.filter(function (id) { return inArea(oid, id) && (!q || (wsNm(id) + " " + wsGroup(id) + " " + wsOwnerTxt(id)).toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return wsNm(a).localeCompare(wsNm(b)); });
    const sel = (S.sel || []).filter(function (id) { return vis.indexOf(id) >= 0; });
    let h = '<div class="org-tools"><input type="search" data-wsq value="' + esc(S.q || "") + '" placeholder="' + esc(LL("Search workspaces", "Buscar workspaces")) + '" autocomplete="off">' + (G ? "" : areaChips(oid, all)) +
      '<span class="spacer"></span>' + (hasAreas ? '<label class="chk sm"><input type="checkbox" data-ogrp' + (S.flat ? "" : " checked") + "> " + LL("Group by area", "Agrupar por área") + "</label>" : "") + (mgr && !G ? '<button class="btn sm" data-areanew>+ ' + LL("Area", "Área") + '</button><button class="btn primary sm" data-wsnew>+ ' + LL("New workspace", "Novo workspace") + "</button>" : "") + "</div>";
    if (sel.length) h += '<div class="bulkbar"><b>' + sel.length + "</b> " + LL("selected", "selecionado(s)") + (G ? "" : '<button class="btn sm" data-bulkarea>' + LL("Set area", "Definir área") + "</button>") + (isPlatformAdmin() ? '<button class="btn sm" data-bulkmove>' + LL("Move to company…", "Mover para empresa…") + "</button>" : "") + '<button class="btn sm ghost" data-bulkclr>' + LL("Clear", "Limpar") + "</button></div>";
    /* blocks: by area (company) or by creator (global) */
    let blocks;
    if (G) { const m = {}; vis.forEach(function (id) { const k = wsOwnerTxt(id); (m[k] = m[k] || []).push(id); }); blocks = Object.keys(m).sort().map(function (k) { return [k, m[k]]; }); }
    else if (hasAreas && !S.flat && !S.area) { const m = {}; vis.forEach(function (id) { const k = wsGroup(id) || "~"; (m[k] = m[k] || []).push(id); }); blocks = orgAreas(oid).map(function (a) { return [a.name, m[a.name] || []]; }).filter(function (b0) { return b0[1].length || !q; }); if (m["~"]) blocks.push(["~", m["~"]]); }
    else blocks = [["", vis]];
    const cols = 6 + (G ? 1 : 0) + (hasAreas && (S.flat || S.area) ? 1 : 0);
    const row = function (id) {
      const w = ws[id], i = w.info || {}, admWs = !G && ((orgs[oid] || {}).info || {}).adminWs === id, can = canManageWs(id);
      return '<tr data-wsrow="' + esc(id) + '"' + (sel.indexOf(id) >= 0 ? ' class="sel"' : "") + '><td class="ck">' + (can ? '<input type="checkbox" data-wsck="' + esc(id) + '"' + (sel.indexOf(id) >= 0 ? " checked" : "") + ' aria-label="' + esc(wsNm(id)) + '">' : "") + "</td>" +
        '<td class="no-i18n ws-nm" data-wsname="' + esc(id) + '"' + (can ? ' title="' + esc(LL("Double-click to rename", "Duplo clique para renomear")) + '"' : "") + "><b>" + esc(i.name || id) + "</b>" + (admWs ? ' <span class="lic ok">' + LL("Administrative", "Administradora") + "</span>" : "") + "</td>" +
        (G ? '<td data-l="' + esc(LL("Created by", "Criado por")) + '" class="no-i18n small muted">' + esc(wsOwnerTxt(id)) + "</td>" : "") +
        (hasAreas && (S.flat || S.area) ? '<td data-l="' + esc(LL("Area", "Área")) + '" class="no-i18n">' + (wsGroup(id) ? '<span class="ochip xs">' + esc(wsGroup(id)) + "</span>" : '<span class="muted small">' + LL("General", "Geral") + "</span>") + "</td>" : "") +
        '<td data-l="' + esc(LL("People", "Pessoas")) + '" class="tnum">' + Object.keys(w.members || {}).length + '</td><td data-l="' + esc(LL("Boards", "Quadros")) + '" class="tnum">' + Object.keys(w.boards || {}).length + '</td><td data-l="' + esc(LL("Plannings", "Planejamentos")) + '" class="tnum">' + Object.keys(w.plannings || {}).length + "</td>" +
        '<td class="go">' + dots('data-kb="' + esc(id) + '" data-wsmenu="' + esc(id) + '"') + "</td></tr>";
    };
    const head = '<thead><tr><th class="ck"><input type="checkbox" data-wsall aria-label="' + esc(LL("Select all", "Selecionar todos")) + '"' + (vis.length && sel.length === vis.filter(canManageWs).length && sel.length ? " checked" : "") + "></th><th>" + UI("Workspace") + "</th>" + (G ? "<th>" + LL("Created by", "Criado por") + "</th>" : "") + (hasAreas && (S.flat || S.area) ? "<th>" + LL("Area", "Área") + "</th>" : "") + '<th class="tnum">' + LL("People", "Pessoas") + '</th><th class="tnum">' + LL("Boards", "Quadros") + '</th><th class="tnum">' + LL("Plannings", "Planejamentos") + "</th><th></th></tr></thead>";
    h += '<div class="tbl-wrap"><table class="adm-tbl org-wstbl">' + head + "<tbody>" + (vis.length || blocks.some(function (b0) { return b0[0]; }) ? blocks.map(function (b) { return (b[0] ? '<tr class="grp-row"><th colspan="' + cols + '" class="no-i18n"><span class="grp-t">' + esc(b[0] === "~" ? LL("General (no area)", "Geral (sem área)") : b[0]) + ' <span class="muted small">' + b[1].length + "</span></span>" + (mgr && !G ? dots('data-kb="a:' + esc(b[0]) + '" data-areamenu="' + esc(b[0]) + '"') : "") + "</th></tr>" : "") + (b[1].length ? b[1].map(row).join("") : '<tr class="empty-row"><td></td><td colspan="' + (cols - 1) + '" class="muted small">' + LL("No workspace in this area yet.", "Ainda não há workspace nesta área.") + (mgr ? ' <button class="btn sm ghost" data-wsnewin="' + esc(b[0]) + '">+ ' + LL("New workspace", "Novo workspace") + "</button>" : "") + "</td></tr>"); }).join("") : '<tr><td colspan="' + cols + '" class="muted small">' + (q || S.area ? LL("Nothing matches the filter.", "Nada corresponde ao filtro.") : LL("No workspaces here yet.", "Ainda não há workspaces aqui.")) + "</td></tr>") + "</tbody></table></div>";
    const owned = G ? [] : Object.keys(ws).filter(function (id) { return (ws[id].info || {}).owner === MEK && !orgOfWs(id); });
    if (mgr && owned.length) h += '<form id="orgAttach" class="fbar f2 org-attach"><span class="muted small">' + LL("Bring one of your workspaces:", "Trazer um workspace seu:") + '</span><select name="ws" class="no-i18n">' + owned.map(function (id) { return '<option value="' + esc(id) + '">' + esc(wsNm(id)) + "</option>"; }).join("") + '</select><button class="btn sm">' + LL("Add to company", "Adicionar à empresa") + "</button></form>";
    return h;
  }
  function orgPeopleTab(oid, all, mgr) {
    const S = OS(oid), o = orgs[oid] || {}, adm = o.admins || {}, R = ORG_ROLES(), q = String(S.pq || "").toLowerCase().trim(), pws = S.pws && ws[S.pws] ? S.pws : "";
    const cols = all.filter(function (id) { return inArea(oid, id); }).sort(function (a, b) { return wsNm(a).localeCompare(wsNm(b)); });
    const ppl = {}; all.forEach(function (id) { const mm = ws[id].members || {}; Object.keys(mm).forEach(function (k) { const m = mm[k] || {}; ppl[k] = ppl[k] || { email: m.email || k.replace(/,/g, "."), name: m.name || "" }; }); });
    Object.keys(adm).forEach(function (k) { ppl[k] = ppl[k] || { email: k.replace(/,/g, "."), name: "" }; });
    const ks = Object.keys(ppl).filter(function (k) { const p = ppl[k]; if (pws && !(ws[pws].members || {})[k]) return false; return !q || (p.name + " " + p.email).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (ppl[a].name || ppl[a].email).localeCompare(ppl[b].name || ppl[b].email); });
    let h = '<div class="org-tools"><input type="search" data-pq value="' + esc(S.pq || "") + '" placeholder="' + esc(LL("Search people", "Buscar pessoas")) + '" autocomplete="off">' + areaChips(oid, all) +
      (pws ? '<span class="ochip on no-i18n">' + esc(wsNm(pws)) + ' <button class="ochip-x" data-pwsclr aria-label="' + esc(LL("Clear", "Limpar")) + '">×</button></span>' : "") + '<span class="spacer"></span>' + (mgr ? '<button class="btn primary sm" data-padd>+ ' + LL("Add person", "Adicionar pessoa") + "</button>" : "") + "</div>";
    h += '<div class="tbl-wrap"><table class="adm-tbl org-ppl"><thead><tr><th>' + LL("Person", "Pessoa") + "</th><th>" + LL("Company role", "Papel na empresa") + "</th><th>" + LL("Access to workspaces", "Acesso aos workspaces") + "</th><th></th></tr></thead><tbody>" +
      (ks.length ? ks.map(function (k) {
        const p = ppl[k], acc = cols.filter(function (id) { return (ws[id].members || {})[k]; }), not = cols.filter(function (id) { return !(ws[id].members || {})[k]; });
        return '<tr><td data-l="' + esc(LL("Person", "Pessoa")) + '" class="no-i18n"><span class="av xs">' + esc(initials(p.name || p.email)) + '</span><span class="org-nm"><b>' + esc(p.name || p.email.split("@")[0]) + '</b><span class="muted small">' + esc(p.email) + "</span></span></td>" +
          '<td data-l="' + esc(LL("Company role", "Papel na empresa")) + '">' + (adm[k] ? '<span class="lic ok">' + esc(R[adm[k]] || adm[k]) + "</span>" : '<span class="muted small">' + LL("Member", "Membro") + "</span>") + "</td>" +
          '<td data-l="' + esc(LL("Access", "Acesso")) + '" class="no-i18n"><div class="acc-chips">' + (acc.length ? acc.map(function (id) { const m = ws[id].members[k], off = m.expires && m.expires < Date.now(); return '<span class="ochip xs' + (off ? " off" : "") + '" title="' + esc(m.expires ? (off ? LL("Expired on ", "Expirou em ") : LL("Until ", "Até ")) + fmtShort(m.expires) : LL("No time limit", "Sem prazo")) + '">' + esc(wsNm(id)) + (mgr ? '<button class="ochip-x" data-prm="' + esc(id + "|" + k) + '" aria-label="' + esc(LL("Remove access", "Remover acesso")) + '">×</button>' : "") + "</span>"; }).join("") : '<span class="muted small">' + LL("No workspace in this filter", "Nenhum workspace neste filtro") + "</span>") +
          (mgr && not.length ? '<select class="add-ws" data-pgive="' + esc(k) + '" aria-label="' + esc(LL("Give access to", "Dar acesso a")) + '"><option value="">+ ' + LL("access", "acesso") + "</option>" + (function () { const ar = orgAreas(oid).filter(function (a) { return not.some(function (id) { return wsGroup(id) === a.name; }); }); return ar.length ? '<optgroup label="' + esc(LL("Whole area", "Área inteira")) + '">' + ar.map(function (a) { return '<option value="a:' + esc(a.name) + '">' + esc(a.name) + " (" + not.filter(function (id) { return wsGroup(id) === a.name; }).length + ")</option>"; }).join("") + "</optgroup>" : ""; })() + '<optgroup label="' + esc(UI("Workspaces")) + '">' + (not.length > 1 ? '<option value="*">' + LL("All in this filter", "Todos deste filtro") + " (" + not.length + ")</option>" : "") + not.map(function (id) { return '<option value="' + esc(id) + '">' + esc(wsNm(id)) + "</option>"; }).join("") + "</optgroup></select>" : "") + "</div></td>" +
          '<td class="go">' + (isPlatformAdmin() ? '<button class="btn sm ghost" data-user="' + esc(k) + '">' + LL("Details", "Detalhes") + " ›</button>" : "") + "</td></tr>";
      }).join("") : '<tr><td colspan="4" class="muted small">' + LL("No one matches the filter.", "Ninguém corresponde ao filtro.") + "</td></tr>") + "</tbody></table></div>";
    return h;
  }
  function giveAccess(ks, ids, opt) { /* ks: [{k,email,name}] */
    opt = opt || {}; const exp = opt.days ? Date.now() + opt.days * DAY : null, u = {};
    ks.forEach(function (p) { ids.forEach(function (id) { if ((ws[id].members || {})[p.k] && !opt.force) return; u["workspaces/" + id + "/members/" + p.k] = { email: p.email, name: p.name || p.email.split("@")[0], role: "editor", invitedAt: TS(), invitedBy: me.email, expires: exp }; u["userWorkspaces/" + p.k + "/" + id] = { name: wsNm(id), expires: exp }; }); });
    if (!Object.keys(u).length) return toast(LL("Nothing to change", "Nada para alterar"));
    return update(u, LL("Access granted: ", "Acesso concedido: ") + ks.map(function (p) { return p.email; }).join(", ") + " · " + plural(ids.length, "workspace", "workspaces"));
  }
  function orgAdminsTab(oid, adm, role, mgr, R, L0) {
    return '<div class="sec-head"><div><h2>' + LL("Company admins", "Administradores da empresa") + '</h2><p class="muted small">' + LL("Owner: everything, including other owners. Company admin: people, workspaces and settings. Billing admin: sees plan and seats.", "Proprietário: tudo, inclusive outros proprietários. Admin da empresa: pessoas, workspaces e configurações. Admin de cobrança: vê plano e assentos.") + "</p></div></div>" +
      '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>' + LL("Person", "Pessoa") + "</th><th>" + LL("Role", "Papel") + "</th><th></th></tr></thead><tbody>" + Object.keys(adm).sort().map(function (k) {
        const lock = !mgr || (adm[k] === "owner" && role !== "owner") || k === MEK && adm[k] === "owner" && Object.keys(adm).filter(function (x) { return adm[x] === "owner"; }).length === 1;
        return '<tr><td data-l="' + esc(LL("Person", "Pessoa")) + '" class="no-i18n"><b>' + esc(k.replace(/,/g, ".")) + "</b>" + (k === MEK ? ' <span class="muted small">(' + LL("you", "você") + ")</span>" : "") + '</td><td data-l="' + esc(LL("Role", "Papel")) + '"><select data-orgrole="' + esc(k) + '"' + (lock ? " disabled" : "") + ">" + Object.keys(R).filter(function (r) { return r !== "owner" || role === "owner" || adm[k] === "owner"; }).map(function (r) { return '<option value="' + r + '"' + (adm[k] === r ? " selected" : "") + ">" + esc(R[r]) + "</option>"; }).join("") + '</select></td><td class="go">' + (lock ? "" : '<button class="btn sm ghost danger-t" data-orgrm="' + esc(k) + '">' + LL("Remove", "Remover") + "</button>") + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      (mgr ? '<form id="orgAddAdm" class="fbar f2"><input name="email" type="email" required placeholder="' + esc(LL("E-mail of the new admin", "E-mail do novo administrador")) + '"><select name="role">' + Object.keys(R).filter(function (r) { return r !== "owner" || role === "owner"; }).map(function (r) { return '<option value="' + r + '"' + (r === "admin" ? " selected" : "") + ">" + esc(R[r]) + "</option>"; }).join("") + '</select><button class="btn sm primary">' + LL("Add admin", "Adicionar administrador") + "</button></form>" : "") + "";
  }
  function orgSettingsTab(oid, inf, st, mgr) {
    return '<div class="sec-head"><div><h2>' + LL("Company settings", "Configurações da empresa") + "</h2></div></div>" +
      '<form id="orgSet" class="org-set"><label>' + LL("Company e-mail domain", "Domínio de e-mail da empresa") + '<input name="domain" class="no-i18n" placeholder="empresa.com.br" value="' + esc(inf.domain || "") + '"' + (mgr ? "" : " disabled") + '></label>' +
      '<label class="chk"><input type="checkbox" name="domainOnly"' + (st.domainOnly ? " checked" : "") + (mgr ? "" : " disabled") + "> " + LL("Only invite people with the company domain (guests need an admin)", "Só convidar pessoas com o domínio da empresa (convidados externos precisam de um admin)") + "</label>" +
      '<label>' + LL("Who can create workspaces", "Quem pode criar workspaces") + '<select name="createWs"' + (mgr ? "" : " disabled") + '><option value="admins"' + (st.createWs !== "members" ? " selected" : "") + ">" + LL("Company admins only", "Só administradores da empresa") + '</option><option value="members"' + (st.createWs === "members" ? " selected" : "") + ">" + LL("Any member", "Qualquer membro") + "</option></select></label>" +
      (mgr ? '<div class="row-end"><button class="btn primary">' + LL("Save settings", "Salvar configurações") + "</button></div>" : "") + "</form>";
  }
  function orgAuditTab(o) {
    const auditL = Object.keys(o.audit || {}).map(function (k) { return o.audit[k]; }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); }).slice(0, 40);
    return '<div class="sec-head"><div><h2>' + LL("Company audit trail", "Auditoria da empresa") + '</h2><p class="muted small">' + LL("The last administrative changes in this company.", "As últimas alterações administrativas desta empresa.") + "</p></div></div>" +
      (auditL.length ? '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>' + LL("When", "Quando") + "</th><th>" + LL("Who", "Quem") + "</th><th>" + LL("Action", "Ação") + "</th><th>" + LL("For", "Para") + "</th></tr></thead><tbody>" + auditL.map(function (e) { return '<tr><td data-l="' + esc(LL("When", "Quando")) + '" class="tnum">' + (e.t ? fmtShort(e.t) + " " + new Date(e.t).toTimeString().slice(0, 5) : "—") + '</td><td data-l="' + esc(LL("Who", "Quem")) + '" class="no-i18n">' + esc(e.by || "") + '</td><td data-l="' + esc(LL("Action", "Ação")) + '"><b>' + esc(e.act || "") + '</b></td><td data-l="' + esc(LL("For", "Para")) + '" class="no-i18n">' + esc(e.who || e.ws || "—") + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="muted small">' + LL("No changes recorded yet.", "Ainda não há alterações registradas.") + "</p>") + "";
  }
  function bindOrgs() {
    const oid = CUR_ORG, o = orgs[oid] || {};
    const sel = document.getElementById("orgSel"); if (sel) sel.onchange = function () { CUR_ORG = sel.value; render(); };
    el.querySelectorAll("[data-oopen]").forEach(function (b) { b.onclick = function () { CUR_ORG = b.dataset.oopen; render(); window.scrollTo({ top: 0 }); }; });
    el.querySelectorAll("[data-oback]").forEach(function (b) { b.onclick = function () { CUR_ORG = null; render(); window.scrollTo({ top: 0 }); }; });
    const rr2 = function (sel) { render(); const f = sel && el.querySelector(sel); if (f) { f.focus(); const n = f.value.length; try { f.setSelectionRange(n, n); } catch (e) { /* ignore */ } } };
    const oq = document.getElementById("orgQ"); if (oq) oq.oninput = function () { UF.oq = oq.value; saveUF(); rr2("#orgQ"); };
    const opf = document.getElementById("orgPlF"); if (opf) opf.onchange = function () { UF.opl = opf.value; saveUF(); render(); };
    el.querySelectorAll("tr[data-oopen]").forEach(function (r) { r.onkeydown = function (e) { if (e.key === "Enter") r.click(); }; });
    const nd = document.getElementById("orgNewDlg");
    el.querySelectorAll("[data-onew]").forEach(function (b) { b.onclick = function () { nd.hidden = false; nd.querySelector("input").focus(); }; });
    el.querySelectorAll("[data-onewx]").forEach(function (b) { b.onclick = function () { nd.hidden = true; }; });
    if (nd) nd.onclick = function (e) { if (e.target === nd) nd.hidden = true; };
    const S = oid ? OS(oid) : {};
    el.querySelectorAll("[data-otab]").forEach(function (b) { b.onclick = function () { S.tab = b.dataset.otab; saveUF(); render(); }; });
    el.querySelectorAll("[data-achip]").forEach(function (b) { b.onclick = function () { S.area = b.dataset.achip; S.sel = []; saveUF(); render(); }; });
    el.querySelectorAll("[data-ogrp]").forEach(function (c) { c.onchange = function () { S.flat = !c.checked; saveUF(); render(); }; });
    el.querySelectorAll("[data-wsq]").forEach(function (i) { i.oninput = function () { S.q = i.value; saveUF(); rr2("[data-wsq]"); }; });
    el.querySelectorAll("[data-pq]").forEach(function (i) { i.oninput = function () { S.pq = i.value; saveUF(); rr2("[data-pq]"); }; });
    el.querySelectorAll("[data-pwsclr]").forEach(function (b) { b.onclick = function () { S.pws = ""; saveUF(); render(); }; });
    el.querySelectorAll("[data-wsmenu]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); wsMenu(b, b.dataset.org || oid, b.dataset.wsmenu); }; });
    el.querySelectorAll("[data-wsname]").forEach(function (c) { if (canManageWs(c.dataset.wsname)) c.ondblclick = function () { startRename(c.dataset.wsname); }; });
    el.querySelectorAll("[data-wsck]").forEach(function (c) { c.onchange = function () { const l = S.sel = (S.sel || []).filter(function (x) { return x !== c.dataset.wsck; }); if (c.checked) l.push(c.dataset.wsck); render(); }; });
    el.querySelectorAll("[data-wsall]").forEach(function (c) { c.onchange = function () { S.sel = c.checked ? Array.prototype.map.call(el.querySelectorAll("[data-wsck]"), function (x) { return x.dataset.wsck; }) : []; render(); }; });
    el.querySelectorAll("[data-bulkclr]").forEach(function (b) { b.onclick = function () { S.sel = []; render(); }; });
    el.querySelectorAll("[data-bulkarea]").forEach(function (b) { b.onclick = function () { const l = (S.sel || []).filter(function (id) { return ws[id]; }); S.sel = []; areaDlg(oid, l); }; });
    el.querySelectorAll("[data-bulkmove]").forEach(function (b) { b.onclick = function () { const l = (S.sel || []).filter(function (id) { return ws[id]; }); S.sel = []; moveDlg(l, oid); }; });
    el.querySelectorAll("[data-wsnew]").forEach(function (b) { b.onclick = function () { newWsDlg(b.dataset.org || oid, S.area && S.area !== "~" ? S.area : ""); }; });
    el.querySelectorAll("[data-wsnewin]").forEach(function (b) { b.onclick = function () { newWsDlg(b.dataset.org || oid, b.dataset.wsnewin === "~" ? "" : b.dataset.wsnewin); }; });
    el.querySelectorAll("[data-areanew]").forEach(function (b) { b.onclick = function () { createAreaDlg(b.dataset.org || oid); }; });
    el.querySelectorAll("[data-areamenu]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); areaMenu(b, b.dataset.org || oid, b.dataset.areamenu); }; });
    el.querySelectorAll("[data-oexp]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); UF.oexp = UF.oexp || {}; UF.oexp[b.dataset.oexp] = !UF.oexp[b.dataset.oexp]; saveUF(); render(); }; });
    el.querySelectorAll("[data-oexpall]").forEach(function (b) { b.onclick = function () { const all = b.dataset.oexpall === "1"; UF.oexp = {}; if (all) { Object.keys(orgs).forEach(function (k) { UF.oexp[k] = true; }); UF.oexp[GLOBAL] = true; } saveUF(); render(); }; });
    el.querySelectorAll("[data-prm]").forEach(function (b) { b.onclick = function () {
      const p = b.dataset.prm.split("|"), id = p[0], k = p[1], m = ((ws[id] || {}).members || {})[k] || {};
      confirmDlg(LL("Remove access?", "Remover acesso?"), '<p class="no-i18n"><b>' + esc(m.email || k.replace(/,/g, ".")) + "</b></p><p>" + LL("loses access to ", "perde o acesso a ") + '<b class="no-i18n">' + esc(wsNm(id)) + "</b>.</p>", LL("Remove access", "Remover acesso")).then(function (ok) {
        if (!ok) return; const u = {}; u["workspaces/" + id + "/members/" + k] = null; u["userWorkspaces/" + k + "/" + id] = null; update(u, LL("Access removed: ", "Acesso removido: ") + (m.email || k));
      });
    }; });
    el.querySelectorAll("[data-pgive]").forEach(function (sl) { sl.onchange = function () {
      const k = sl.dataset.pgive, v = sl.value; if (!v) return;
      const prev = Object.keys(ws).map(function (x) { return (ws[x].members || {})[k]; }).filter(Boolean)[0] || {}, em = prev.email || k.replace(/,/g, ".");
      const ids = v === "*" ? orgWsIds(oid).filter(function (id) { return inArea(oid, id) && !(ws[id].members || {})[k]; }) : v.indexOf("a:") === 0 ? areaWs(oid, v.slice(2)).filter(function (id) { return !(ws[id].members || {})[k]; }) : [v];
      giveAccess([{ k: k, email: em, name: prev.name }], ids);
    }; });
    el.querySelectorAll("[data-padd]").forEach(function (b) { b.onclick = function () {
      const all = orgWsIds(oid).filter(function (id) { return inArea(oid, id); }).sort(function (a, c) { return wsNm(a).localeCompare(wsNm(c)); });
      formDlg(LL("Add person", "Adicionar pessoa"), '<div class="g2"><label class="fm-l">E-mail<input name="email" type="email" required class="no-i18n"></label><label class="fm-l">' + LL("Name (optional)", "Nome (opcional)") + '<input name="name" maxlength="80" class="no-i18n"></label></div><div class="fm-l">' + UI("Workspaces") + '<div class="fm-wslist no-i18n">' + all.map(function (id) { return '<label class="chk"><input type="checkbox" name="ws" value="' + esc(id) + '"' + (S.pws === id || all.length === 1 ? " checked" : "") + "> " + esc(wsNm(id)) + (wsGroup(id) ? ' <span class="muted small">· ' + esc(wsGroup(id)) + "</span>" : "") + "</label>"; }).join("") + '</div></div><div class="g2"><label class="fm-l">' + LL("Access period", "Prazo do acesso") + '<select name="days"><option value="0">' + LL("No time limit", "Sem prazo") + '</option><option value="14">14 ' + LL("days", "dias") + '</option><option value="30">30 ' + LL("days", "dias") + '</option><option value="90">90 ' + LL("days", "dias") + '</option></select></label><label class="chk fm-send"><input type="checkbox" name="send" checked> ' + LL("E-mail the invitation", "Enviar convite por e-mail") + "</label></div>", LL("Give access", "Dar acesso")).then(function (v) {
        if (!v) return; const em = String(v.email || "").trim().toLowerCase(); if (!validEmail(em)) return toast(LL("Enter a valid e-mail", "Digite um e-mail válido"));
        const ids = v.ws || []; if (!ids.length) return toast(LL("Choose at least one workspace", "Escolha pelo menos um workspace"));
        const k = A.key(em), L0 = orgLimits(o), ppl = orgPeople(oid);
        if (!isPlatformAdmin() && !ppl[k] && !(o.admins || {})[k] && Object.keys(ppl).length >= L0.seats) return limit(LL("All ", "Todos os ") + L0.seats + LL(" seats of the company are in use.", " assentos da empresa estão em uso."));
        const r0 = giveAccess([{ k: k, email: em, name: (v.name || "").trim() }], ids, { days: Number(v.days) || 0 });
        if (r0 && r0.then && v.send) r0.then(function () { inviteAndTell([em], ids[0]); });
      });
    }; });
    el.querySelectorAll("[data-oplan]").forEach(function (s0) { s0.onchange = function () { const u = {}; u["orgs/" + s0.dataset.oplan + "/info/plan"] = s0.value; update(u, LL("Company plan changed to ", "Plano da empresa alterado para ") + s0.value); }; });
    el.querySelectorAll("[data-oseats]").forEach(function (i) { i.onchange = function () { const n = Math.max(1, Math.round(Number(i.value) || 1)), u = {}; u["orgs/" + i.dataset.oseats + "/info/seats"] = n; update(u, LL("Seats changed to ", "Assentos alterados para ") + n); }; });
    const nf = document.getElementById("orgNew"); if (nf) nf.onsubmit = function (e) {
      e.preventDefault(); const name = nf.name.value.trim(), owner = nf.owner.value.trim().toLowerCase(); if (!name || !validEmail(owner)) return toast(LL("Fill in the name and a valid e-mail", "Preencha o nome e um e-mail válido"));
      const id = (slug(name) || UI("empresa")) + "-" + rnd(), ok = A.key(owner), u = {};
      let wsId = nf.ws.value;
      if (!wsId) { wsId = (slug(name) || UI("empresa")) + "-adm-" + rnd(); u["workspaces/" + wsId + "/info"] = { name: name + " – " + LL("Administration", "Administração"), created: TS(), createdBy: me.email, owner: ok, ownerEmail: owner, org: id }; u["workspaces/" + wsId + "/members/" + ok] = { email: owner, name: owner.split("@")[0], role: "editor", invitedAt: TS(), invitedBy: me.email }; u["userWorkspaces/" + ok + "/" + wsId] = { name: name + " – " + LL("Administration", "Administração"), owner: true }; }
      else u["workspaces/" + wsId + "/info/org"] = id;
      u["orgs/" + id + "/info"] = { name: name, plan: nf.plan.value, seats: Math.max(1, Number(nf.seats.value) || 1), domain: nf.domain.value.trim().toLowerCase() || null, adminWs: wsId, created: TS(), by: me.email };
      u["orgs/" + id + "/admins/" + ok] = "owner"; u["userOrgs/" + ok + "/" + id] = "owner";
      u["orgs/" + id + "/workspaces/" + wsId] = { name: (ws[wsId] && ws[wsId].info && ws[wsId].info.name) || name + " – " + LL("Administration", "Administração") }; u["workspaces/" + wsId + "/info/org"] = id; u["workspaces/" + wsId + "/info/orgName"] = name;
      CUR_ORG = id; update(u, LL("Company created: ", "Empresa criada: ") + name);
    };
    if (!o.info) return;
    const nm = document.getElementById("orgName"); if (nm) nm.onchange = function () { const v = nm.value.trim(); if (!v) return; const u = {}; u["orgs/" + oid + "/info/name"] = v; Object.keys((orgs[oid] && orgs[oid].workspaces) || {}).forEach(function (w) { if (ws[w]) u["workspaces/" + w + "/info/orgName"] = v; }); update(u, LL("Company renamed", "Empresa renomeada")); };
    el.querySelectorAll("[data-orgrole]").forEach(function (s0) { s0.onchange = function () { const k = s0.dataset.orgrole, u = {}; u["orgs/" + oid + "/admins/" + k] = s0.value; u["userOrgs/" + k + "/" + oid] = s0.value; update(u, LL("Admin role changed", "Papel de administrador alterado")); }; });
    el.querySelectorAll("[data-orgrm]").forEach(function (b) { b.onclick = function () { const k = b.dataset.orgrm; if (!window.confirm(LL("Remove ", "Remover ") + k.replace(/,/g, ".") + LL(" as company admin?", " como administrador da empresa?"))) return; const u = {}; u["orgs/" + oid + "/admins/" + k] = null; u["userOrgs/" + k + "/" + oid] = null; update(u, LL("Company admin removed", "Administrador da empresa removido")); }; });
    const af = document.getElementById("orgAddAdm"); if (af) af.onsubmit = function (e) {
      e.preventDefault(); const em = af.email.value.trim().toLowerCase(); if (!validEmail(em)) return toast(LL("Enter a valid e-mail", "Digite um e-mail válido"));
      const L0 = orgLimits(o), n = Object.keys(o.admins || {}).filter(function (k) { return o.admins[k] !== "billing"; }).length;
      if (af.role.value !== "billing" && n >= L0.admins) return limit(LL("The ", "O plano ") + L0.name + LL(" plan includes ", " inclui ") + L0.admins + LL(" company admin.", " administrador da empresa."));
      const k = A.key(em), u = {}; u["orgs/" + oid + "/admins/" + k] = af.role.value; u["userOrgs/" + k + "/" + oid] = af.role.value; update(u, LL("Company admin added: ", "Administrador da empresa adicionado: ") + em);
    };
    const wf = document.getElementById("orgNewWs"); if (wf) wf.onsubmit = function (e) {
      e.preventDefault(); const name = wf.name.value.trim(); if (!name) return; const L0 = orgLimits(o);
      if (Object.keys(o.workspaces || {}).length >= L0.ws) return limit(LL("The ", "O plano ") + L0.name + LL(" plan allows ", " permite ") + L0.ws + " workspaces.");
      const id = (slug(name) || UI("workspace")) + "-" + rnd(), u = {};
      u["workspaces/" + id + "/info"] = { name: name, created: TS(), createdBy: me.email, owner: MEK, ownerEmail: me.email, org: oid, orgName: (o.info || {}).name || null, group: (wf.group && wf.group.value.trim().slice(0, 40)) || null };
      u["userWorkspaces/" + MEK + "/" + id] = { name: name, owner: true }; u["orgs/" + oid + "/workspaces/" + id] = { name: name };
      update(u, LL("Workspace created: ", "Workspace criada: ") + name);
    };
    const at = document.getElementById("orgAttach"); if (at) at.onsubmit = function (e) {
      e.preventDefault(); const id = at.ws.value; if (!id) return; const u = {}; u["workspaces/" + id + "/info/org"] = oid; u["workspaces/" + id + "/info/orgName"] = (orgs[oid].info || {}).name || null; u["orgs/" + oid + "/workspaces/" + id] = { name: (ws[id].info || {}).name || id };
      update(u, LL("Workspace added to the company", "Workspace adicionada à empresa"));
    };
    const sf = document.getElementById("orgSet"); if (sf) sf.onsubmit = function (e) {
      e.preventDefault(); const u = {}; u["orgs/" + oid + "/info/domain"] = sf.domain.value.trim().toLowerCase().replace(/^@/, ""); u["orgs/" + oid + "/settings"] = { domainOnly: sf.domainOnly.checked, createWs: sf.createWs.value };
      update(u, LL("Company settings saved", "Configurações da empresa salvas"));
    };
    el.querySelectorAll("[data-orgws]").forEach(function (b) { b.onclick = function () { const id = b.dataset.orgws; UF.open = id; saveUF(); render(); const g = el.querySelector('[data-sec="ws"]'); if (g) g.click(); const d = document.getElementById("wsd-" + id); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } }; });
  }
  /* ---- New person: register, optionally give workspace / modules / plan / company, and e-mail the invitation ---- */
  function newPersonHtml(ids) {
    const P = window.CM_PLANS || {}, R = ORG_ROLES();
    const wsOpts = ids.slice().sort(function (a, b) { return String((ws[a].info || {}).name || a).localeCompare(String((ws[b].info || {}).name || b)); });
    return '<div class="adm-drawer-bg" data-npclose></div><aside class="adm-drawer np" role="dialog" aria-label="' + esc(LL("New person", "Nova pessoa")) + UI('"><header><span class="av">+</span><div><h2>') + LL("New person", "Nova pessoa") + '</h2><span class="muted small">' + LL("Register the person and choose what they get. Everything below the e-mail is optional.", "Cadastre a pessoa e escolha o que ela recebe. Tudo abaixo do e-mail é opcional.") + '</span></div><button class="btn sm ghost" data-npclose aria-label="' + esc(LL("Close", "Fechar")) + '">✕</button></header>' +
      '<form id="npF" class="np-f">' +
      '<section class="d-acc"><div class="g2"><label>' + LL("Name", "Nome") + '<input name="name" maxlength="80" placeholder="Dra. Adriana Silva" class="no-i18n"></label><label>E-mail *<input name="email" type="email" required placeholder="nome@empresa.com" class="no-i18n"></label></div>' +
      '<label>' + LL("Note for the invitation (optional)", "Observação para o convite (opcional)") + '<input name="note" maxlength="160" placeholder="' + esc(LL("e.g. Presentation of the Health module – AstraZeneca", "ex.: Apresentação do módulo Saúde – AstraZeneca")) + '"></label></section>' +
      '<section class="d-acc"><div class="d-acc-h"><b>' + LL("Workspace", "Workspace") + '</b><span class="muted small">' + LL("optional", "opcional") + '</span></div><select name="ws" class="no-i18n"><option value="">' + LL("— no workspace for now —", "— sem workspace por enquanto —") + "</option>" + wsOpts.map(function (id) { return '<option value="' + esc(id) + '">' + esc((ws[id].info || {}).name || id) + "</option>"; }).join("") + '</select><div class="d-acts"><select name="role"><option value="editor">' + LL("Editor", "Editor") + '</option><option value="viewer">' + LL("Viewer", "Leitor") + '</option></select><select name="days"><option value="0">' + LL("No time limit", "Sem prazo") + '</option><option value="7">7 ' + LL("days", "dias") + '</option><option value="14">14 ' + LL("days", "dias") + '</option><option value="30" selected>30 ' + LL("days", "dias") + '</option><option value="90">90 ' + LL("days", "dias") + "</option></select></div></section>" +
      '<section class="d-acc"><div class="d-acc-h"><b>' + LL("Add-on modules", "Módulos adicionais") + "</b>" + periodSel('name="per"') + "</div>" + MODS().map(function (m) { return '<label class="mtog"><input type="checkbox" name="mod" value="' + m.id + '"> <b>' + esc(m.name) + "</b></label>"; }).join("") + "</section>" +
      '<section class="d-acc"><div class="d-acc-h"><b>' + LL("Plan", "Plano") + '</b><span class="muted small">' + LL("optional", "opcional") + '</span></div><div class="d-acts"><select name="plan"><option value="">' + LL("— keep Free —", "— manter Free —") + "</option>" + Object.keys(P).filter(function (k) { return k !== "free"; }).map(function (k) { return '<option value="' + k + '">' + esc(P[k].name) + "</option>"; }).join("") + '</select><input name="seats" type="number" min="1" max="999" value="5" aria-label="' + esc(LL("Seats", "Assentos")) + '" title="' + esc(LL("Seats", "Assentos")) + '"><select name="months"><option value="0">' + LL("No end date", "Sem data de fim") + '</option><option value="1">1 ' + LL("month", "mês") + '</option><option value="3">3 ' + LL("months", "meses") + '</option><option value="12" selected>12 ' + LL("months", "meses") + "</option></select></div></section>" +
      (Object.keys(orgs).length ? '<section class="d-acc"><div class="d-acc-h"><b>' + LL("Company", "Empresa") + '</b><span class="muted small">' + LL("optional", "opcional") + '</span></div><div class="d-acts"><select name="org" class="no-i18n"><option value="">' + LL("— no company —", "— sem empresa —") + "</option>" + Object.keys(orgs).map(function (k) { return '<option value="' + esc(k) + '">' + esc((orgs[k].info || {}).name || k) + "</option>"; }).join("") + '</select><select name="orole"><option value="">' + LL("Member (uses a seat in the company workspace above)", "Membro (usa um assento na workspace da empresa acima)") + "</option>" + Object.keys(R).map(function (r) { return '<option value="' + r + '">' + esc(R[r]) + "</option>"; }).join("") + "</select></div></section>" : "") +
      '<label class="chk np-send"><input type="checkbox" name="send" checked> ' + LL("E-mail the invitation now (from the platform account, with the link and how to sign in)", "Enviar o convite por e-mail agora (pela conta da plataforma, com o link e como entrar)") + "</label>" +
      '<footer class="d-save dirty"><span class="muted small">' + LL("Nothing is saved until you click Save.", "Nada é gravado até clicar em Salvar.") + '</span><button type="button" class="btn sm ghost" data-npclose>' + LL("Cancel", "Cancelar") + '</button><button class="btn primary">' + LL("Save", "Salvar") + "</button></footer></form></aside>";
  }
  function mailInvite(emails) {
    const url = window.CMCOLLAB_MAILER; if (!url || !emails.length) return Promise.resolve({ ok: false, error: "no mailer" });
    return window.firebase.auth().currentUser.getIdToken().then(function (tok) {
      return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ idToken: tok, kind: "invite", to: emails, lang: PT ? "pt" : "en", brand: window.CMCOLLAB_BRAND || "" }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.error || "notifier error");
      const st = {}; (j.sent || []).forEach(function (em) { st["invites/" + A.key(em) + "/sent"] = TS(); });
      if (Object.keys(st).length) db.ref().update(st).then(load, function () { /* ignore */ });
      return j;
    }).catch(function (e) { console.warn("invite mail", e); return { ok: false, error: String(e.message || e) }; });
  }
  function bindNewPerson() {
    const nb = document.getElementById("uNew"); if (nb) nb.onclick = function () { NEWP = true; drawerK = null; render(); setTimeout(function () { const f = document.getElementById("npF"); if (f) f.email.focus(); }, 50); };
    el.querySelectorAll("[data-npclose]").forEach(function (b) { b.onclick = function () { NEWP = false; render(); }; });
    const f = document.getElementById("npF"); if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      const email = f.email.value.trim().toLowerCase(), name = f.name.value.trim(); if (!validEmail(email)) return toast(LL("Enter a valid e-mail", "Informe um e-mail válido"));
      const k = A.key(email), u = {}, parts = [];
      u["invites/" + k] = Object.assign({}, invites[k] || {}, { email: email, name: name || (invites[k] || {}).name || email.split("@")[0], note: f.note.value.trim() || null, by: me.email, contact: window.CMCOLLAB_CONTACT || "digitalagiletechnology@gmail.com", t: TS() });
      const wsId = f.ws.value;
      if (wsId && ws[wsId]) {
        const days = Number(f.days.value) || 0, expires = days ? Date.now() + days * DAY : null, oid = orgOfWs(wsId);
        if (oid && orgs[oid]) { const L0 = orgLimits(orgs[oid]), ppl = orgPeople(oid); if (!ppl[k] && Object.keys(ppl).length >= L0.seats) return limit(LL("All ", "Todos os ") + L0.seats + LL(" seats of the company are in use.", " assentos da empresa estão em uso.")); }
        u["workspaces/" + wsId + "/members/" + k] = { email: email, name: name || email.split("@")[0], role: f.role.value, invitedAt: TS(), invitedBy: me.email, expires: expires };
        u["userWorkspaces/" + k + "/" + wsId] = { name: ws[wsId].info.name, expires: expires };
        parts.push(LL("workspace ", "workspace ") + ws[wsId].info.name);
      }
      Array.prototype.forEach.call(f.querySelectorAll("[name=mod]:checked"), function (c) { u["entitlements/users/" + k + "/" + c.value] = grantObj(f.per.value); parts.push(c.value); });
      if (f.plan.value) { const mo = Number(f.months.value) || 0; u["plans/" + k] = { email: email, plan: f.plan.value, seats: Math.max(1, Number(f.seats.value) || 1), until: mo ? Date.now() + mo * 30 * DAY : null, by: me.email, at: TS(), source: "admin" }; parts.push(LL("plan ", "plano ") + f.plan.value); }
      if (f.org && f.org.value) { const oid = f.org.value; if (f.orole.value) { u["orgs/" + oid + "/admins/" + k] = f.orole.value; u["userOrgs/" + k + "/" + oid] = f.orole.value; } parts.push(LL("company ", "empresa ") + ((orgs[oid].info || {}).name || oid)); }
      const send = f.send.checked, btn = f.querySelector(".btn.primary"); btn.disabled = true;
      db.ref().update(u).then(function () {
        audit(u, LL("Person registered: ", "Pessoa cadastrada: ") + email + (parts.length ? " (" + parts.join(", ") + ")" : ""));
        NEWP = false; drawerK = k;
        if (!send) { toast(LL("Saved – invitation not sent", "Salvo – convite não enviado")); return load(); }
        return mailInvite([email]).then(function (j) { toast(j.ok && (j.sent || []).length ? LL("Saved and invitation e-mailed to ", "Salvo e convite enviado para ") + email : LL("Saved, but the e-mail could not be sent: ", "Salvo, mas o e-mail não pôde ser enviado: ") + (j.error || "")); return load(); });
      }).catch(function (er) { btn.disabled = false; fail(er); });
    };
  }
  function usersPane(ids, map) {
    const all = Object.keys(map).map(function (k) { return map[k]; }), list = usersFiltered(map);
    const n = function (st) { return all.filter(function (u) { return st === "all" ? true : st === "norenew" ? u.noRenew : u.st === st; }).length; };
    const chip = function (st, l) { return '<button class="fchip' + ((UF.st || "all") === st ? " on" : "") + '" data-ust="' + st + '">' + l + ' <span class="count">' + n(st) + "</span></button>"; };
    const nsel = Object.keys(SEL).filter(function (k) { return map[k]; }).length;
    let h = '<section class="card adm-sec"><div class="sec-head"><div><h2>' + LL("Users & licences", "Usuários e licenças") + (OWNER ? "" : UI(' <button class="btn sm primary" id="uNew">+ ') + LL("New person", "Nova pessoa") + "</button>") + '</h2><p class="muted small">' + LL("One row per person: what they can open, until when, and the decision to extend or not. Select people to act in bulk; click a person for the details.", "Uma linha por pessoa: o que ela acessa, até quando, e a decisão de prorrogar ou não. Selecione pessoas para agir em lote; clique na pessoa para ver os detalhes.") + '</p></div><div class="sec-acts"><button class="btn sm" id="uCsv">' + LL("Export CSV", "Exportar CSV") + "</button></div></div>";
    h += '<div class="fbar">' + chip("all", LL("All", "Todos")) + chip("soon", LL("Expiring ≤ 7d", "Vencendo ≤ 7 dias")) + chip("off", LL("Expired", "Expirados")) + chip("ok", LL("Active", "Ativos")) + chip("noacc", LL("No access yet", "Sem acesso")) + chip("none", LL("No limit", "Sem prazo")) + chip("norenew", LL("Won't renew", "Não renovar")) + "</div>";
    h += '<div class="fbar f2"><input id="uQ" type="search" value="' + esc(UF.q || "") + '" placeholder="' + esc(LL("Search name, e-mail or workspace", "Buscar nome, e-mail ou workspace")) + '"><select id="uWs" class="no-i18n"><option value="">' + LL("All workspaces", "Todos os workspaces") + "</option>" + ids.map(function (id) { return '<option value="' + esc(id) + '"' + (UF.ws === id ? " selected" : "") + ">" + esc(ws[id].info.name) + "</option>"; }).join("") + '</select><select id="uSort"><option value="name">' + LL("Sort: name", "Ordenar: nome") + '</option><option value="exp"' + (UF.sort === "exp" ? " selected" : "") + ">" + LL("Sort: nearest expiry", "Ordenar: validade mais próxima") + "</option></select></div>";
    h += '<div class="bulk"' + (nsel ? "" : " hidden") + '><b>' + plural(nsel, LL("selected", "selecionado"), LL("selected", "selecionados")) + '</b><span class="muted small">' + (UF.ws ? LL("in workspace ", "no workspace ") + esc((ws[UF.ws] && ws[UF.ws].info.name) || "") : LL("in all their workspaces", "em todos os workspaces deles")) + '</span><span class="sp"></span>' +
      '<span class="bl">' + LL("Extend", "Prorrogar") + '</span><button class="btn sm" data-bulk="add|7">+7</button><button class="btn sm" data-bulk="add|14">+14</button><button class="btn sm" data-bulk="add|30">+30</button><input type="date" id="bDate" aria-label="' + esc(LL("Until date", "Até a data")) + '"><button class="btn sm" data-bulk="date">' + LL("Set date", "Definir data") + '</button>' +
      '<button class="btn sm ghost" data-bulk="norenew|1">' + LL("Don't renew", "Não renovar") + '</button><button class="btn sm ghost danger-t" data-bulk="end">' + LL("End now", "Encerrar agora") + '</button><button class="btn sm ghost" data-bulk="welcome">✉ ' + LL("Welcome", "Boas-vindas") + '</button><button class="link" data-bulk="clear">' + LL("Clear", "Limpar") + "</button></div>";
    if (!all.length) return h + '<p class="muted small">' + t("No one has access yet.") + "</p></section>";
    h += '<div class="tbl-wrap"><table class="adm-tbl utbl"><colgroup><col class="w-ck"><col class="w-person"><col class="w-ws"><col class="w-acc"><col class="w-role"><col class="w-valid"><col class="w-st">' + (OWNER ? "" : '<col class="w-mods c-mods">') + '<col class="w-mails c-mails"><col class="w-go"></colgroup><thead><tr><th class="ck"><input type="checkbox" id="uAll" aria-label="' + esc(LL("Select all", "Selecionar todos")) + '"' + (list.length && list.every(function (u) { return SEL[u.k]; }) ? " checked" : "") + "></th><th>" + LL("Person", "Pessoa") + UI("</th><th>Workspaces</th><th>") + LL("Access", "Acessos") + "</th><th class='c-role'>" + LL("Role", "Papel") + "</th><th>" + LL("Valid until", "Validade") + "</th><th>" + LL("Status", "Situação") + "</th>" + (OWNER ? "" : "<th class='c-mods'>" + LL("Modules", "Módulos") + "</th>") + "<th class='c-mails'>E-mails</th><th></th></tr></thead><tbody>" +
      list.map(function (u) {
        const em = effMods(u);
        const wsn = u.acc.map(function (a) { return a.ws; });
        return '<tr data-row="' + esc(u.k) + '"' + (SEL[u.k] ? ' class="sel"' : "") + '><td class="ck"><input type="checkbox" data-sel="' + esc(u.k) + '"' + (SEL[u.k] ? " checked" : "") + ' aria-label="' + esc(u.email) + '"></td>' +
          '<td data-l="' + esc(LL("Person", "Pessoa")) + '"><button class="lnk-u" data-user="' + esc(u.k) + '"><span class="av sm no-i18n">' + esc((u.name || u.email)[0].toUpperCase()) + '</span><span><b class="no-i18n">' + esc(u.name || u.email.split("@")[0]) + '</b><span class="muted no-i18n" title="' + esc(u.email) + '">' + esc(u.email) + "</span></span></button></td>" +
          '<td data-l="Workspaces" class="no-i18n wsn" title="' + esc(wsn.join(" · ")) + '">' + (wsn.length ? esc(wsn[0]) : '<span class="muted">' + LL("signed in, no workspace", "entrou, sem workspace") + "</span>") + (wsn.length > 1 ? UI("<small>+ ") + esc(wsn.slice(1, 3).join(", ")) + (wsn.length > 3 ? UI(" +") + (wsn.length - 3) : "") + "</small>" : "") + "</td>" +
          '<td data-l="' + esc(LL("Access", "Acessos")) + '" class="acc">' + [plural(u.boards, LL("board", "quadro"), LL("boards", "quadros")), plural(u.plans, LL("planning", "planejamento"), LL("plannings", "planejamentos"))].concat(u.games ? [plural(u.games, LL("game", "partida"), LL("games", "partidas"))] : []).concat(u.itsm ? [plural(u.itsm, LL("service centre", "central ITSM"), LL("service centres", "centrais ITSM"))] : []).map(function (x) { return "<span>" + x + "</span>"; }).join("") + "</td>" +
          '<td class="c-role" data-l="' + esc(LL("Role", "Papel")) + '">' + roleLabel(u.role) + "</td>" +
          '<td data-l="' + esc(LL("Valid until", "Validade")) + '" class="tnum">' + (u.st === "none" || u.st === "noacc" ? "—" : fmtShort(u.next)) + (u.off && u.st !== "off" ? '<span class="muted small"> · ' + plural(u.off, LL("expired", "expirado"), LL("expired", "expirados")) + "</span>" : "") + "</td>" +
          '<td data-l="' + esc(LL("Status", "Situação")) + '">' + stLabel(u) + (u.noRenew ? ' <span class="lic nr">' + LL("Won't renew", "Não renovar") + "</span>" : "") + "</td>" +
          (OWNER ? "" : '<td class="c-mods" data-l="' + esc(LL("Modules", "Módulos")) + '">' + (Object.keys(em).length ? Object.keys(em).map(function (id) { return '<span class="lic ok" title="' + esc(LL("Via: ", "Por: ") + em[id].join(", ")) + '">' + esc((MODS().find(function (m) { return m.id === id; }) || {}).name || id) + "</span>"; }).join(" ") : '<span class="muted small">' + LL("Core", "Base") + "</span>") + "</td>") +
          '<td data-l="E-mails" class="mails">' + (u.acc.some(function (a) { return a.m.welcomed; }) ? '<span class="mchip on" title="' + esc(LL("Welcome sent", "Boas-vindas enviado")) + '">✓ ' + LL("Welcome", "Boas-vindas") + "</span>" : '<span class="mchip" title="' + esc(LL("Welcome not sent", "Boas-vindas não enviado")) + '">✉ ' + LL("Welcome", "Boas-vindas") + "</span>") + (u.acc.some(function (a) { return a.m.prospected; }) ? '<span class="mchip pr" title="' + esc(LL("Prospecting e-mail sent", "E-mail de prospecção enviado")) + '">✓ ' + LL("Prospecting", "Prospecção") + "</span>" : "") + "</td>" +
          '<td class="go"><button class="btn sm" data-user="' + esc(u.k) + '">' + LL("Manage", "Gerenciar") + " ›</button></td></tr>";
      }).join("") + "</tbody></table></div>" + (list.length ? "" : '<p class="muted small">' + LL("No one matches the filters.", "Ninguém corresponde aos filtros.") + "</p>");
    return h + "</section>";
  }
  function drawerHtml(u) {
    if (!u) return "";
    const ic = function (n) { return window.CMIcon ? window.CMIcon(n, 14) : ""; };
    return '<div class="adm-drawer-bg" data-dclose></div><aside class="adm-drawer" role="dialog" aria-label="' + esc(u.name || u.email) + '"><header><span class="av no-i18n">' + esc((u.name || u.email)[0].toUpperCase()) + '</span><div><h2 class="no-i18n">' + esc(u.name || u.email) + '</h2><span class="muted no-i18n">' + esc(u.email) + '</span></div><button class="btn sm ghost" data-dclose aria-label="' + esc(LL("Close", "Fechar")) + '">✕</button></header>' +
      (!OWNER && !u.acct ? '<div class="d-inv"><span class="muted small">' + (u.inv && u.inv.sent ? LL("Invitation e-mailed on ", "Convite enviado em ") + fmtDate(u.inv.sent) : LL("Invitation not sent yet", "Convite ainda não enviado")) + (u.inv && u.inv.note ? " · " + esc(u.inv.note) : "") + '</span><button class="btn sm" data-reinv="' + esc(u.email) + '">' + (u.inv && u.inv.sent ? LL("Resend invitation", "Reenviar convite") : LL("Send invitation", "Enviar convite")) + "</button></div>" : "") +
      '<div class="d-sum">' + stLabel(u) + (u.noRenew ? ' <span class="lic nr">' + LL("Won't renew", "Não renovar") + "</span>" : "") + '<span class="muted small">' + plural(u.acc.length, UI("workspace"), UI("workspaces")) + " · " + plural(u.boards, LL("board", "quadro"), LL("boards", "quadros")) + " · " + plural(u.plans, LL("planning", "planejamento"), LL("plannings", "planejamentos")) + (u.games ? " · " + plural(u.games, LL("game", "partida"), LL("games", "partidas")) : "") + "</span></div>" +
      (function () {
        const have = {}; u.acc.forEach(function (a) { have[a.id] = 1; });
        const opts = Object.keys(ws).filter(function (id) { return !have[id] && ws[id] && ws[id].info; }).sort(function (a, b) { return String(ws[a].info.name || a).localeCompare(String(ws[b].info.name || b)); });
        return '<section class="d-acc d-give"><div class="d-acc-h"><b>' + LL("Give access to a workspace", "Dar acesso a um workspace") + '</b></div>' + (u.acct ? '<p class="muted small">' + LL("Account: ", "Conta: ") + esc(u.acct.provider === "google.com" ? "Google" : u.acct.provider === "microsoft.com" ? "Microsoft" : LL("e-mail link", "link por e-mail")) + (u.acct.verified ? " · " + LL("e-mail confirmed", "e-mail confirmado") : "") + (u.acct.last ? " · " + LL("last sign-in ", "último acesso ") + fmtDate(u.acct.last) : "") + "</p>" : "") +
          (opts.length ? '<div class="d-acts"><select data-gws="' + esc(u.k) + '" class="no-i18n"><option value="">' + LL("— choose a workspace —", "— escolha um workspace —") + "</option>" + opts.map(function (id) { return '<option value="' + esc(id) + '">' + esc(ws[id].info.name || id) + "</option>"; }).join("") + '</select><select data-grole="' + esc(u.k) + '"><option value="editor">' + LL("Editor", "Editor") + '</option><option value="viewer">' + LL("Viewer", "Leitor") + '</option></select><select data-gdays="' + esc(u.k) + '"><option value="0">' + LL("No time limit", "Sem prazo") + '</option><option value="7">7 ' + LL("days", "dias") + '</option><option value="14">14 ' + LL("days", "dias") + '</option><option value="30">30 ' + LL("days", "dias") + '</option><option value="90">90 ' + LL("days", "dias") + '</option></select></div>' : '<p class="muted small">' + LL("Already in every workspace.", "Já está em todos os workspaces.") + "</p>") + "</section>";
      })() +
      (OWNER ? "" : (function () { const em = effMods(u); return '<section class="d-acc d-mods"><div class="d-acc-h"><b>' + LL("Add-on modules", "Módulos adicionais") + "</b>" + periodSel('data-uper="' + esc(u.k) + '"', MODS().map(function (m) { return userMods(u.k)[m.id]; })) + "</div>" + MODS().map(function (m) { const g = userMods(u.k)[m.id], via = (em[m.id] || []).filter(function (x) { return x !== LL("individual", "individual"); }); return '<label class="mtog"><input type="checkbox" data-umod2="' + esc(u.k) + "|" + m.id + '"' + (gActive(g) ? " checked" : "") + "> <b>" + esc(m.name) + "</b> <span>" + esc(LL("individual: ", "individual: ") + grantTxt(g)) + (via.length ? " · " + esc(LL("company package: ", "pacote da empresa: ") + via.join(", ")) : "") + "</span></label>"; }).join("") + '<p class="muted small">' + LL("Tick the modules, choose the period and click Save. Company packages are set in Modules & packages.", "Marque os módulos, escolha o período e clique em Salvar. Pacotes de empresa ficam em Módulos e pacotes.") + "</p></section>"; })()) +
      u.acc.map(function (a) {
        const w = ws[a.id], ref = a.id + "|" + a.k, bl = w.boards || {}, pl = w.plannings || {};
        return '<section class="d-acc"><div class="d-acc-h"><b class="no-i18n">' + esc(a.ws) + "</b>" + roleSelect("", a.m.role, 'data-role="' + ref + '"') + "</div>" +
          '<div class="d-line">' + expiryBadge(a.m) + (a.m.noRenew ? ' <span class="lic nr">' + LL("Won't renew", "Não renovar") + "</span>" : "") + "</div>" +
          '<div class="d-acts"><span class="bl">' + LL("Extend", "Prorrogar") + '</span><button class="btn sm" data-aexp="' + ref + '|add|7">+7</button><button class="btn sm" data-aexp="' + ref + '|add|14">+14</button><button class="btn sm" data-aexp="' + ref + '|add|30">+30</button><input type="date" data-adate="' + ref + '" aria-label="' + esc(LL("Until date", "Até a data")) + '"' + (a.m.expires ? ' value="' + new Date(a.m.expires).toISOString().slice(0, 10) + '"' : "") + "></div>" +
          '<div class="d-acts">' + (a.m.expires ? '<button class="btn sm ghost" data-aexp="' + ref + '|full|0">' + LL("No time limit", "Sem prazo") + "</button>" : "") + '<button class="btn sm ghost" data-aexp="' + ref + "|norenew|" + (a.m.noRenew ? 0 : 1) + '">' + (a.m.noRenew ? LL("Renew", "Renovar") : LL("Don't renew", "Não renovar")) + "</button>" + (a.st !== "off" ? '<button class="btn sm ghost danger-t" data-aexp="' + ref + '|end|0">' + LL("End now", "Encerrar agora") + "</button>" : "") + '<button class="btn sm ghost danger-t" data-remove="' + ref + '">' + LL("Remove", "Remover") + "</button></div>" +
          '<details class="d-list"><summary>' + plural(Object.keys(bl).length, LL("board", "quadro"), LL("boards", "quadros")) + " · " + plural(Object.keys(pl).length, LL("planning (with dashboards)", "planejamento (com painéis)"), LL("plannings (with dashboards)", "planejamentos (com painéis)")) + "</summary><ul>" +
          Object.keys(bl).map(function (b) { return '<li>' + ic("board") + ' <a class="no-i18n" href="../board/?id=' + encodeURIComponent(b) + '">' + esc(bl[b].title || b) + "</a></li>"; }).join("") +
          Object.keys(w.itsm || {}).map(function (x) { return '<li>' + ic("itsm") + ' <a class="no-i18n" href="../itsm/?id=' + encodeURIComponent(x) + '">' + esc(w.itsm[x].title || x) + '</a> <span class="muted small">ITSM</span></li>'; }).join("") +
          Object.keys(pl).map(function (p) { return '<li>' + ic("planning") + ' <a class="no-i18n" href="../planning/?id=' + encodeURIComponent(p) + '">' + esc(pl[p].title || p) + '</a> <a class="muted small" href="../planning/?id=' + encodeURIComponent(p) + '#reports">' + LL("dashboard", "painel") + "</a></li>"; }).join("") + "</ul></details>" +
          '<div class="d-mail"><button class="link" data-welcome="' + ref + '">' + (a.m.welcomed ? "✓ " + LL("Welcome sent ", "Boas-vindas enviado em ") + fmtDate(a.m.welcomed) : "✉ " + LL("Send welcome", "Enviar boas-vindas")) + '</button><button class="link" data-prospect="' + ref + '">' + (a.m.prospected ? "✓ " + LL("Prospecting sent ", "Prospecção enviada em ") + fmtDate(a.m.prospected) : "✉ " + LL("Send prospecting", "Enviar prospecção")) + "</button></div></section>";
      }).join("") + '<footer class="d-save" data-dsave="' + esc(u.k) + '"><span class="muted small" data-dsum>' + LL("No changes yet", "Nenhuma alteração ainda") + '</span><button class="btn sm ghost" data-dcancel>' + LL("Cancel", "Cancelar") + '</button><button class="btn primary" data-dok disabled>' + LL("Save", "Salvar") + "</button></footer></aside>";
  }
  function wsPane(ids) {
    let h = '<section class="card adm-sec"><div class="sec-head"><div><h2>' + LL("New workspace", "Novo workspace") + '</h2><p class="muted small">' + t('A workspace groups boards and people – e.g. "Mentoring 2026", "Consulting – Company X". People invited to a workspace see all its boards.') + "</p></div></div>" +
      '<form id="newWs" class="form-inline ws-form"><input name="wsname" required placeholder="' + esc(t("Workspace name")) + '" autocomplete="off">' + areaSelect("area", "") + daysSelect("days", 0) + '<button class="btn primary">' + t("Create workspace") + '</button><label class="consent"><input type="checkbox" name="prospect"><span>' + esc(t("Prospecting: one workspace per company (test access, 14 days by default)")) + "</span></label></form></section>";
    h += UI('<section class="card adm-sec"><div class="sec-head"><div><h2>Workspaces <span class="count">') + ids.length + '</span></h2><p class="muted small">' + LL("Click a workspace to manage its boards, plannings and people.", "Clique num workspace para gerenciar quadros, planejamentos e pessoas.") + "</p></div></div>";
    if (!ids.length) return h + '<p class="muted">' + t("No workspaces yet") + "</p></section>";
    const AR = window.PLAN_AREAS || {};
    h += UI('<div class="ws-list"><div class="ws-row ws-hd"><span>Workspace</span><span>') + LL("Area", "Área") + "</span><span>" + LL("Boards", "Quadros") + "</span><span>" + LL("Plannings", "Planejamentos") + "</span><span>" + LL("People", "Pessoas") + "</span><span>" + LL("Default access", "Acesso padrão") + "</span></div>" +
      ids.map(function (id) {
        const w = ws[id], i = w.info || {}, ar = AR[i.area] || {};
        return '<details class="ws-det" id="wsd-' + id + '"' + (UF.open === id ? " open" : "") + '><summary class="ws-row"><span><b class="no-i18n">' + esc(i.name) + "</b>" + (i.prospect ? ' <span class="xp prospected">' + esc(t("Prospecting workspace")) + "</span>" : "") + '</span><span data-l="' + esc(LL("Area", "Área")) + '">' + esc(ar.name || "—") + '</span><span data-l="' + esc(LL("Boards", "Quadros")) + '">' + Object.keys(w.boards || {}).length + '</span><span data-l="' + esc(LL("Plannings", "Planejamentos")) + '">' + Object.keys(w.plannings || {}).length + '</span><span data-l="' + esc(LL("People", "Pessoas")) + '">' + Object.keys(w.members || {}).length + '</span><span data-l="' + esc(LL("Default access", "Acesso padrão")) + '">' + (i.accessDays ? i.accessDays + " " + LL("days", "dias") : LL("No limit", "Sem prazo")) + "</span></summary>" + wsCard(id) + "</details>";
      }).join("") + "</div>";
    return h + "</section>";
  }
  function render() {
    // Resolve only against workspaces and companies already loaded for this account.
    const workspaceHash = (location.hash || "").slice(1);
    const requestedWs = workspaceHash.indexOf("ws-") === 0 ? workspaceHash.slice(3) : "";
    if (requestedWs) {
      if (ws[requestedWs]) UF.open = requestedWs;
      CUR_ORG = ws[requestedWs] ? Object.keys(orgs).find(function (oid) { return !!(orgs[oid].workspaces || {})[requestedWs]; }) || null : null;
    }
    const ids = sortByCreated(Object.keys(ws).reduce(function (o, k) { o[k] = (ws[k] || {}).info || {}; return o; }, {}));
    const map = buildUsers(), users = Object.keys(map).map(function (k) { return map[k]; });
    const OL = OWNER && CUR_ORG && orgs[CUR_ORG] ? orgLimits(orgs[CUR_ORG]) : null;
    let h = OWNER ? '<div class="userbar"><span class="muted"><span>Signed in as</span> <b class="no-i18n">' + esc(me.email) + '</b></span><span class="plan-badge">' + esc(t("Plan")) + ": <b>" + esc(OL ? OL.name : PLAN.name) + "</b> · " + (OL ? OL.seats : PLAN.seats) + " " + esc(t("seats")) + (OL ? ' · <span class="no-i18n">' + esc((orgs[CUR_ORG].info || {}).name || "") + "</span>" : "") + '</span><a class="btn sm primary" href="../pricing/">' + esc(t("Upgrade")) + '</a><a class="btn" href="../workspaces/">My boards</a><button class="btn" id="soBtn">Sign out</button></div>'
      : '<div class="userbar"><span class="muted"><span>Administrator</span>: <b class="no-i18n">' + esc(me.email) + '</b></span><a class="btn" href="../workspaces/">My boards</a><button class="btn" id="soBtn">Sign out</button></div>';
    if (OWNER && Object.keys(orgs).length) h += '<label class="card">' + esc(LL("Company", "Empresa")) + ' <select id="admCompany"><option value="">' + esc(LL("Choose a company to review its plan.", "Escolha uma empresa para consultar o plano.")) + '</option>' + Object.keys(orgs).map(function (oid) { return '<option value="' + esc(oid) + '"' + (oid === CUR_ORG ? ' selected' : '') + '>' + esc((orgs[oid].info || {}).name || oid) + '</option>'; }).join('') + '</select></label>';
    if (requestedWs) h += '<p class="card" role="status"><b>' + esc(LL("Workspace context", "Contexto do workspace")) + '</b>: <span class="no-i18n">' + esc(ws[requestedWs] ? (ws[requestedWs].info || {}).name || requestedWs : LL("This workspace is not available in your administration access.", "Este workspace não está disponível no seu acesso de administração.")) + '</span></p>';
    const G1 = LL("Operation", "Operação"), G2 = LL("Governance", "Governança"), G3 = LL("Commercial", "Comercial");
    const SECS = (OWNER && CUR_ORG && orgs[CUR_ORG] ? [["org", LL("Company", "Empresa"), UI("empresa"), "", "layers", G1]] : OWNER ? [] : [["orgs", LL("Companies & plans", "Empresas e planos"), "empresas", Object.keys(orgs).length || "", "server", G1]]).concat([["overview", LL("Overview", "Visão geral"), "visao-geral", "", "dashboard", G1], ["users", LL("Users & licences", "Usuários e licenças"), "usuarios", users.filter(function (u) { return u.st === "soon"; }).length || users.length, "people", G1], ["ws", UI("Workspaces"), UI("workspaces"), ids.length, "layers", G1]])
      .concat(OWNER ? [] : [["modules", LL("Modules & packages", "Módulos e pacotes"), "modulos", Object.keys(modReq || {}).length || "", "catalog", G1], ["usage", LL("Usage & adoption", "Uso e adoção"), "uso", "", "trend", G2], ["audit", LL("Audit trail", "Auditoria"), "auditoria", Object.keys(auditLog).length || "", "lock", G2], ["signups", LL("Beta sign-ups", "Inscrições no beta"), "inscricoes", Object.keys(signups).length, "mail", G3], ["plans", LL("Plans", "Planos"), "planos", Object.keys(plans).length, "kr", G3], ["comms", LL("Announcement", "Comunicação"), "comunicacao", "", "bell", G3], ["feedback", UI("Feedback"), "feedback", Object.keys(feedback).length, "pulse", G3]]);
    const hash = (location.hash || "").slice(1);
    let sec = requestedWs ? "ws" : (SECS.find(function (s) { return s[2] === hash || s[0] === hash; }) || [])[0];
    if (!sec) { try { sec = localStorage.getItem("cmcollab:admsec"); } catch (e) { /* ignore */ } }
    if (!SECS.some(function (s) { return s[0] === sec; })) sec = SECS[0][0];
    const soon = users.filter(function (u) { return u.st === "soon"; }).length;
    let lastG = "";
    h += '<div class="adm-shell"><nav class="adm-nav no-i18n" aria-label="' + esc(LL("Administration", "Administração")) + '"><div class="adm-search"><input type="search" id="admQ" list="admQL" placeholder="' + esc(LL("Find a person or workspace", "Buscar pessoa ou workspace")) + '" autocomplete="off"><datalist id="admQL">' +
      users.map(function (u) { return '<option value="' + esc(u.email) + '">' + esc(u.name || "") + "</option>"; }).join("") + ids.map(function (id) { return '<option value="' + esc("ws: " + ((ws[id].info || {}).name || id)) + '"></option>'; }).join("") + "</datalist></div>" + SECS.map(function (s) {
      const badge = s[0] === "users" && soon ? '<span class="count warn" title="' + esc(LL("Expiring in 7 days", "Vencendo em 7 dias")) + '">' + soon + "</span>" : s[3] !== "" ? '<span class="count">' + s[3] + "</span>" : "";
      const gh = !OWNER && s[5] !== lastG ? '<span class="adm-g">' + esc(s[5]) + "</span>" : ""; lastG = s[5];
      return gh + '<button data-sec="' + s[0] + '"' + (s[0] === sec ? ' class="on" aria-current="page"' : "") + '><span class="adm-ni">' + (window.CMIcon ? window.CMIcon(s[4], 16) : "") + "<span>" + s[1] + "</span></span>" + badge + "</button>";
    }).join("") + '</nav><div class="adm-main no-i18n-wrap">';
    const pane = function (k, html) { return '<div class="adm-pane" data-pane="' + k + '"' + (k === sec ? "" : " hidden") + ">" + html + "</div>"; };
    if (OWNER && CUR_ORG && orgs[CUR_ORG]) h += pane("org", orgPane());
    h += pane("overview", overviewPane(ids, map)) + pane("users", usersPane(ids, map)) + pane("ws", wsPane(ids));
    if (!OWNER) h += pane("orgs", orgsPane(ids)) + pane("modules", modulesPane(ids)) + pane("usage", usagePane(ids, map)) + pane("audit", auditPane()) + pane("signups", signupsSection()) + pane("plans", plansSection()) + pane("comms", annSection()) + pane("feedback", feedbackSection());
    h += "</div></div>" + '<div id="admDrawer">' + (NEWP ? newPersonHtml(ids) : drawerK && map[drawerK] ? drawerHtml(map[drawerK]) : "") + "</div>";
    h += '<div class="modal-lite" id="inviteDlg" hidden><div class="card"><h2></h2><p class="muted small">' + t("The sign-in link was e-mailed automatically. If you like, also send this personal message (e.g. by WhatsApp).") + '</p>' +
      '<textarea rows="10" readonly></textarea><div class="row-end"><button class="btn" id="dlgClose">Close</button><button class="btn" id="copyInv">Copy message</button><a class="btn primary" id="mailBtn" href="#">Open in e-mail</a></div></div></div>';
    el.innerHTML = h;
    const company = document.getElementById("admCompany");
    if (company) company.onchange = function () { CUR_ORG = company.value || null; history.replaceState(null, "", "#empresa"); render(); };
    const SLUG = {}; SECS.forEach(function (x) { SLUG[x[0]] = x[2]; });
    function go(k, st) {
      if (st) { UF.st = st; saveUF(); return render(), go(k); }
      el.querySelectorAll("[data-sec]").forEach(function (x) { const on = x.dataset.sec === k; x.classList.toggle("on", on); if (on) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
      el.querySelectorAll("[data-pane]").forEach(function (p) { p.hidden = p.dataset.pane !== k; });
      try { localStorage.setItem("cmcollab:admsec", k); history.replaceState(null, "", "#" + SLUG[k]); } catch (e) { /* ignore */ }
      window.scrollTo({ top: 0 });
    }
    el.querySelectorAll("[data-sec]").forEach(function (b) { b.onclick = function () { go(b.dataset.sec); }; });
    el.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { const g = b.dataset.go.split(":"); if (g[1]) { UF.st = g[1]; saveUF(); render(); } go(g[0] === "users" ? "users" : g[0]); }; });
    function rr(focusId) { render(); const f = focusId && document.getElementById(focusId); if (f) { f.focus(); if (f.setSelectionRange && f.type === "search") { const n = f.value.length; f.setSelectionRange(n, n); } } }
    el.querySelectorAll("[data-ust]").forEach(function (b) { b.onclick = function () { UF.st = b.dataset.ust; saveUF(); rr(); }; });
    const uQ = document.getElementById("uQ"); if (uQ) uQ.oninput = function () { UF.q = uQ.value; saveUF(); rr("uQ"); };
    const uWs = document.getElementById("uWs"); if (uWs) uWs.onchange = function () { UF.ws = uWs.value; saveUF(); rr(); };
    const uSort = document.getElementById("uSort"); if (uSort) uSort.onchange = function () { UF.sort = uSort.value; saveUF(); rr(); };
    el.querySelectorAll("[data-sel]").forEach(function (c) { c.onchange = function () { if (c.checked) SEL[c.dataset.sel] = 1; else delete SEL[c.dataset.sel]; rr(); }; });
    const uAll = document.getElementById("uAll"); if (uAll) uAll.onchange = function () { usersFiltered(map).forEach(function (u) { if (uAll.checked) SEL[u.k] = 1; else delete SEL[u.k]; }); rr(); };
    const selAcc = function () { return Object.keys(SEL).filter(function (k) { return map[k]; }).reduce(function (l, k) { return l.concat(accSel(map[k])); }, []); };
    el.querySelectorAll("[data-bulk]").forEach(function (b) { b.onclick = function () {
      const q = b.dataset.bulk.split("|"), list = selAcc();
      if (q[0] === "clear") { Object.keys(SEL).forEach(function (k) { delete SEL[k]; }); return rr(); }
      if (q[0] === "welcome") {
        const byWs = {}; list.filter(function (a) { return a.st !== "off"; }).forEach(function (a) { (byWs[a.id] = byWs[a.id] || []).push(a.m.email); });
        const n = Object.keys(byWs).reduce(function (s, k) { return s + byWs[k].length; }, 0);
        if (!n) return toast(LL("No active access selected", "Nenhum acesso ativo selecionado"));
        if (window.confirm(t("Send the welcome e-mail to") + " " + n + " " + t("people") + "?")) Object.keys(byWs).forEach(function (w) { sendWelcome(w, byWs[w]); });
        return;
      }
      if (q[0] === "date") { const v = document.getElementById("bDate").value; if (!v) return toast(LL("Choose a date", "Escolha uma data")); if (applyExp(list, "date", new Date(v + "T23:59:00").getTime())) Object.keys(SEL).forEach(function (k) { delete SEL[k]; }); return; }
      if (applyExp(list, q[0], Number(q[1] || 0))) Object.keys(SEL).forEach(function (k) { delete SEL[k]; });
    }; });
    el.querySelectorAll("[data-aexp]").forEach(function (b) { b.onclick = function () {
      const q = b.dataset.aexp.split("|"), m = ((ws[q[0]] || {}).members || {})[q[1]]; if (!m) return;
      applyExp([{ id: q[0], k: q[1], m: m, ws: ws[q[0]].info.name }], q[2], Number(q[3]));
    }; });
    el.querySelectorAll("[data-adate]").forEach(function (i) { i.onchange = function () {
      const q = i.dataset.adate.split("|"), m = ((ws[q[0]] || {}).members || {})[q[1]]; if (!m || !i.value) return;
      applyExp([{ id: q[0], k: q[1], m: m, ws: ws[q[0]].info.name }], "date", new Date(i.value + "T23:59:00").getTime());
    }; });
    el.querySelectorAll("[data-user]").forEach(function (b) { b.onclick = function () { drawerK = b.dataset.user; rr(); }; });
    el.querySelectorAll("tr[data-row]").forEach(function (tr) { tr.addEventListener("click", function (e) { if (e.target.closest("input,button,a,label,select")) return; drawerK = tr.dataset.row; rr(); }); });
    el.querySelectorAll("[data-dclose]").forEach(function (b) { b.onclick = function () { drawerK = null; const d = document.getElementById("admDrawer"); if (d) d.innerHTML = ""; }; });
    if (drawerK) document.onkeydown = function (e) { if (e.key === "Escape" && drawerK) { drawerK = null; const d = document.getElementById("admDrawer"); if (d) d.innerHTML = ""; } };
    el.querySelectorAll(".ws-det").forEach(function (d) { d.ontoggle = function () { if (d.open) { UF.open = d.id.slice(4); saveUF(); } else if (UF.open === d.id.slice(4)) { UF.open = ""; saveUF(); } }; });
    if (!OWNER) bindModules();
    bindOrgs();
    if (!OWNER) bindNewPerson();
    el.querySelectorAll("[data-reinv]").forEach(function (b) { b.onclick = function () {
      const em = b.dataset.reinv, k = A.key(em); b.disabled = true;
      const pre = invites[k] ? Promise.resolve() : db.ref("invites/" + k).set({ email: em, name: (buildUsers()[k] || {}).name || em.split("@")[0], by: me.email, t: TS() });
      pre.then(function () { return mailInvite([em]); }).then(function (j) { b.disabled = false; toast(j.ok && (j.sent || []).length ? LL("Invitation e-mailed to ", "Convite enviado para ") + em : LL("Could not send: ", "Não foi possível enviar: ") + (j.error || "")); if (j.ok) audit({ invites: 1 }, LL("Invitation e-mailed: ", "Convite enviado: ") + em); });
    }; });
    const admQ = document.getElementById("admQ"); if (admQ) admQ.onchange = admQ.onkeydown = function (e) {
      if (e.type === "keydown" && e.key !== "Enter") return; const v = admQ.value.trim(); if (!v) return;
      if (v.indexOf("ws: ") === 0) { const nm = v.slice(4), id = ids.find(function (i) { return ((ws[i].info || {}).name || i) === nm; }); if (id) { UF.open = id; saveUF(); render(); go("ws"); const d = document.getElementById("wsd-" + id); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } } return; }
      const u = users.find(function (x) { return x.email === v.toLowerCase(); }) || users.find(function (x) { return (x.name || "").toLowerCase().indexOf(v.toLowerCase()) >= 0 || x.email.indexOf(v.toLowerCase()) >= 0; });
      if (u) { drawerK = u.k; render(); go("users"); } else { UF.q = v; saveUF(); render(); go("users"); }
    };
    const auQ = document.getElementById("auQ"); if (auQ) auQ.oninput = function () { AF.q = auQ.value; rr("auQ"); };
    const auPer = document.getElementById("auPer"); if (auPer) auPer.onchange = function () { AF.per = auPer.value; rr(); };
    const auBy = document.getElementById("auBy"); if (auBy) auBy.onchange = function () { AF.by = auBy.value; rr(); };
    const auCsv = document.getElementById("auCsv"); if (auCsv) auCsv.onclick = function () { csvDl("cm-collaborator-auditoria", [LL("when", "quando"), LL("who", "quem"), LL("action", "ação"), LL("area", "área"), LL("for", "para"), UI("workspace"), LL("fields", "campos")], auditRows().map(function (e) { return [e.t ? new Date(e.t).toISOString() : "", e.by, e.act, e.area, e.who, e.ws, (e.paths || "").replace(/\n/g, " | ")]; })); };
    const usCsv = document.getElementById("usCsv"); if (usCsv) usCsv.onclick = function () {
      const MK = ["collab", "planning", "itsm", "game", "sst"];
      csvDl("cm-collaborator-uso", [LL("name", "nome"), "email", LL("first access", "primeiro acesso"), LL("last access", "último acesso"), LL("active days (30 d)", "dias ativos (30 d)")].concat(MK.map(function (m) { return LL("last use: ", "último uso: ") + m; })), Object.keys(accounts).map(function (k) {
        const a = accounts[k] || {}, ds = Object.keys(a.days || {}).filter(function (d) { return Date.parse(d) >= Date.now() - 30 * DAY; }).length;
        return [a.name || "", a.email || "", a.first ? new Date(a.first).toISOString().slice(0, 10) : "", a.last ? new Date(a.last).toISOString().slice(0, 10) : "", ds].concat(MK.map(function (m) { return a.mods && a.mods[m] ? new Date(a.mods[m]).toISOString().slice(0, 10) : ""; }));
      }));
    };
    const uCsv = document.getElementById("uCsv"); if (uCsv) uCsv.onclick = function () {
      const q = function (v) { v = v == null ? "" : String(v); return '"' + v.replace(/"/g, '""') + '"'; };
      const rows = []; usersFiltered(map).forEach(function (u) { u.acc.forEach(function (a) { rows.push([u.name, u.email, a.ws, a.m.role || "editor", a.m.expires ? new Date(a.m.expires).toISOString().slice(0, 10) : "", a.st === "none" ? "sem prazo" : a.st === "off" ? UI("expirado") : a.st === "soon" ? UI("vence em 7 dias") : "ativo", a.m.noRenew ? UI("sim") : "", a.boards, a.plans, a.m.welcomed ? new Date(a.m.welcomed).toISOString().slice(0, 10) : "", a.m.prospected ? new Date(a.m.prospected).toISOString().slice(0, 10) : ""].map(q).join(",")); }); });
      const blob = new Blob(["﻿" + [UI("nome"), "email", UI("workspace"), "papel", "validade", "situacao", "nao_renovar", UI("quadros"), UI("planejamentos"), "boas_vindas", "prospeccao"].join(",") + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
      const x = document.createElement("a"); x.href = URL.createObjectURL(blob); x.download = "cm-collaborator-usuarios-licencas-" + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(x); x.click(); x.remove();
    };

    document.getElementById("newWs").onsubmit = function (e) { e.preventDefault(); createWorkspace(e.target); };
    const af = document.getElementById("annForm");
    if (af) af.onsubmit = function (e) { e.preventDefault(); db.ref("announcement").set({ title: af.title.value.trim(), text: af.text.value.trim(), on: af.on.checked, t: TS(), by: me.email }).then(function () { audit({ announcement: 1 }, LL("Announcement saved", "Comunicado salvo") + (af.on.checked ? "" : LL(" (off)", " (desligado)"))); toast("Announcement saved"); load(); }, fail); };
    const pf = document.getElementById("planForm"); if (pf) pf.onsubmit = function (e) { e.preventDefault(); savePlan(pf); };
    el.querySelectorAll("[data-delplan]").forEach(function (b) { b.onclick = function () { if (window.confirm(t("Remove this plan? The customer goes back to Free."))) db.ref("plans/" + b.dataset.delplan).remove().then(function () { const u = {}; u["plans/" + b.dataset.delplan] = null; audit(u, LL("Plan removed (back to Free)", "Plano removido (volta ao Free)")); load(); }, fail); }; });
    document.getElementById("soBtn").onclick = A.signOut;
    el.querySelectorAll("form[data-newboard]").forEach(function (f) { f.onsubmit = function (e) { e.preventDefault(); createBoard(f.dataset.newboard, f); }; });
    el.querySelectorAll("form[data-add]").forEach(function (f) { f.onsubmit = function (e) { e.preventDefault(); addMember(f.dataset.add, f); }; });
    function pair(s) { return s.split("|"); }
    el.querySelectorAll("[data-role]").forEach(function (s) { s.onchange = function () { const p = pair(s.dataset.role); setRole(p[0], p[1], s.value); }; });
    el.querySelectorAll("[data-invite]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.invite); const m = ((ws[p[0]] || {}).members || {})[p[1]]; if (m) inviteAndTell([m.email], p[0]); openInvite(p[0], p[1]); }; });
    el.querySelectorAll("[data-welcome]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.welcome); const m = ((ws[p[0]] || {}).members || {})[p[1]]; if (m) sendWelcome(p[0], [m.email]); }; });
    el.querySelectorAll("[data-welcomeall]").forEach(function (b) { b.onclick = function () {
      const id = b.dataset.welcomeall, mm = (ws[id] || {}).members || {};
      const list = Object.keys(mm).map(function (k) { return mm[k]; }).filter(function (m) { return m.email !== me.email && (!m.expires || m.expires > Date.now()); });
      const pend = list.filter(function (m) { return !m.welcomed; });
      const use = pend.length ? pend : list;
      if (!use.length) return toast("No one has access yet.");
      if (window.confirm(t("Send the welcome e-mail to") + " " + use.length + " " + t("people") + "?\n\n" + use.map(function (m) { return m.email; }).join("\n"))) sendWelcome(id, use.map(function (m) { return m.email; }));
    }; });
    el.querySelectorAll("[data-prospect]").forEach(function (b) { b.onclick = function () {
      const p = pair(b.dataset.prospect), m = ((ws[p[0]] || {}).members || {})[p[1]]; if (!m) return;
      if (m.expires && m.expires < Date.now()) return toast("This person's access has expired – extend it before sending");
      const again = m.prospected ? "\n\n" + t("Already sent on") + " " + fmtDate(m.prospected) + "." : "";
      if (window.confirm(t("Send the sales prospecting e-mail to") + " " + m.email + "?" + again)) sendProspect(p[0], [m.email]);
    }; });
    el.querySelectorAll("form[data-add] select[name=mailType]").forEach(function (s) { s.onchange = function () {
      const d = s.form.days; if (s.value === "prospect" && d && Number(d.value) === 0) d.value = "14";
    }; });
    el.querySelectorAll("[data-remove]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.remove); removeMember(p[0], p[1]); }; });
    el.querySelectorAll("[data-delp]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.delp); deletePlanningAdm(p[0], p[1]); }; });
    el.querySelectorAll("[data-renp]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.renp); renamePlanning(p[0], p[1]); }; });
    el.querySelectorAll("[data-reng]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.reng); renameGame(p[0], p[1]); }; });
    el.querySelectorAll("[data-delg]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.delg); deleteGameAdm(p[0], p[1]); }; });
    el.querySelectorAll("[data-reni]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.reni); renameItsm(p[0], p[1]); }; });
    el.querySelectorAll("[data-deli]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.deli); deleteItsmAdm(p[0], p[1]); }; });
    el.querySelectorAll("[data-copyp]").forEach(function (b) { b.onclick = function () { const u = abs("../planning/?id=" + encodeURIComponent(b.dataset.copyp)); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast("Link copied"); }, function () { window.prompt(UI("Link"), u); }); }; });
    el.querySelectorAll("[data-delb]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.delb); deleteBoard(p[0], p[1]); }; });
    el.querySelectorAll("[data-ren]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.ren); renameBoard(p[0], p[1]); }; });
    el.querySelectorAll("[data-wsarea]").forEach(function (sel) { sel.onchange = function () { db.ref("workspaces/" + sel.dataset.wsarea + "/info/area").set(sel.value || null).then(function () { toast(window.MB_LANG === "pt" ? UI("Área atualizada") : "Area updated"); }, fail); }; });
    el.querySelectorAll("[data-delws]").forEach(function (b) { b.onclick = function () { deleteWorkspace(b.dataset.delws); }; });
    el.querySelectorAll("[data-ext]").forEach(function (b) { b.onclick = function () { const p = pair(b.dataset.ext); extendMember(p[0], p[1], Number(p[2])); }; });
    const suWs = document.getElementById("suWs"); if (suWs) suWs.onchange = function () { signupWs = suWs.value; signupDays = null; render(); };
    const suD = document.getElementById("suDays"); if (suD) suD.onchange = function () { signupDays = Number(suD.value) || 0; };
    const suAll = document.getElementById("suAll"); if (suAll) suAll.onclick = grantAllPending;
    const suCsv = document.getElementById("suCsv"); if (suCsv) suCsv.onclick = exportSignups;
    el.querySelectorAll("[data-grant]").forEach(function (b) { b.onclick = function () { grantSignup(b.dataset.grant); }; });
    el.querySelectorAll("[data-delsu]").forEach(function (b) { b.onclick = function () { if (window.confirm(t("Delete this sign-up?"))) db.ref("signups/" + b.dataset.delsu).remove().then(function () { audit({ signups: 1 }, LL("Beta sign-up deleted", "Inscrição no beta apagada")); load(); }, fail); }; });
    el.querySelectorAll("[data-copy-beta]").forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(abs("../beta/")).then(function () { toast("Link copied"); }); }; });
    const csv = document.getElementById("fbCsv"); if (csv) csv.onclick = exportCsv;
    el.querySelectorAll("[data-delfb]").forEach(function (b) { b.onclick = function () { if (window.confirm(t("Delete this response?"))) db.ref("feedback/" + b.dataset.delfb).remove().then(load, fail); }; });
    el.querySelectorAll("[data-copy-fb]").forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(abs("../feedback/")).then(function () { toast("Link copied"); }); }; });
    el.querySelectorAll("[data-copy]").forEach(function (b) {
      b.onclick = function () { navigator.clipboard.writeText(abs("../board/?id=" + encodeURIComponent(b.dataset.copy))).then(function () { toast("Link copied"); }); };
    });
    const dlg = document.getElementById("inviteDlg");
    document.getElementById("dlgClose").onclick = function () { dlg.hidden = true; };
    dlg.onclick = function (e) { if (e.target === dlg) dlg.hidden = true; };
    document.getElementById("copyInv").onclick = function () { navigator.clipboard.writeText(dlg.querySelector("textarea").value).then(function () { toast("Message copied"); }); };
  }

  function start() {
    if (!A || !A.enabled) return setup();
    el.innerHTML = '<p class="muted">' + t("Loading…") + "</p>";
    A.ready().then(function (user) {
      if (!user) return screen("Sign in required", t("Administration is only for the account owner."), '<a class="btn primary" href="../workspaces/?next=' + encodeURIComponent(location.pathname) + '">' + t("Sign in") + "</a>");
      me = user; db = A.db();
      return A.isAdmin().then(function (ok) {
        MEK = A.key(user.email);
        if (!ok) { OWNER = true; document.title = t("Manage workspaces") + " · CM Collaborator"; const h1 = document.querySelector("main h1"); if (h1) h1.textContent = t("My workspaces, boards & people"); return load(); }
        const na = document.getElementById("navAdmin"); if (na) na.hidden = false;
        return load();
      });
    }).catch(function (e) { screen("Error", esc(e.message)); });
  }
  window.addEventListener("hashchange", function () { if (me && db) render(); });
  start();
})();
