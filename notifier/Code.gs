/**
 * CM Collaborator – automatic e-mail notifier (free, Google Apps Script).
 *
 * Runs under the company's DEDICATED Google account (Digital Agile Technology), so e-mails go out
 * with the product name as sender – never from a personal mailbox. The product name comes from the
 * site (window.CMCOLLAB_BRAND), so renaming the product needs no change here.
 * Free quota: ~100 recipients/day on a consumer Google account.
 *
 * Security: the site sends the signed-in user's Firebase ID token. This script
 *  1) validates the token with Firebase Auth,
 *  2) checks in the Realtime Database (with the user's own token) that the caller is an admin
 *     or the workspace owner, and that the recipient really is a member of that workspace.
 * The e-mail content is built here, so the endpoint cannot be used to send arbitrary messages.
 *
 * Deploy: Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone.
 * Copy the /exec URL into assets/js/config.js → window.CMCOLLAB_MAILER.
 */
var CFG = {
  brand: "CM Collaborator",          // fallback only – the site sends its current product name
  company: "Digital Agile Technology",
  apiKey: "AIzaSyCd46gn1BXzMEq1JNbjcQ9WTCUa7fvjcNg",
  db: "https://cm-collaborator-default-rtdb.europe-west1.firebasedatabase.app",
  site: "https://cmcollaborator.com/",
  replyTo: "",            // optional: address that receives replies (leave empty to keep this account)
  maxPerCall: 25
};

function doGet() { return json({ ok: true, service: CFG.brand + " notifier", quota: MailApp.getRemainingDailyQuota() }); }

function doPost(e) {
  try {
    var q = (e && e.parameter) || {};
    if (/^mon-/.test(String(q.k || ""))) return json(monIngest(String(q.k), String(q.t || ""), (e.postData && e.postData.contents) || ""));
    var req = JSON.parse(e.postData.contents || "{}");
    if (/^mon-/.test(String(req.kind || ""))) return json(monIngest(String(req.kind), String(req.token || ""), req));
    var brand = String(req.brand || "").replace(/[^\w À-ÿ&.·-]/g, "").trim().slice(0, 40) || CFG.brand;
    var who = verify(req.idToken);
    if (req.kind === "assign" || req.kind === "due" || req.kind === "watch") return json(planNotify(req, who, brand));
    if (/^itsm-/.test(String(req.kind || ""))) return json(itsmNotify(req, who, brand));
    if (req.kind === "digest") return json(digestManual(req, who, brand));
    if (req.kind === "digest-status") return json({ ok: true, daily: ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "dailyDigest"; }) });
    if (/^jira-/.test(String(req.kind || ""))) return json(jiraHandle(req, who));
    if (/^azure-/.test(String(req.kind || ""))) return json(azureHandle(req, who));
    if (/^kanbanize-/.test(String(req.kind || ""))) return json(kbHandle(req, who));
    if (/^game-/.test(String(req.kind || ""))) return json(gameNotify(req, who, brand));
    if (/^sst-/.test(String(req.kind || ""))) return json(sstNotify(req, who, brand));
    if (req.kind === "invite") return json(platformInvite(req, who, brand));
    if (req.kind === "broadcast") return json(platformBroadcast(req, who, brand));
    var wsId = String(req.ws || "");
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(wsId)) throw new Error("bad workspace");
    var info = get("workspaces/" + wsId + "/info", req.idToken) || {};
    info.boards = get("workspaces/" + wsId + "/boards", req.idToken) || {};
    var isAdmin = get("admins/" + key(who.email), req.idToken) === true;
    if (!isAdmin && info.owner !== key(who.email)) throw new Error("not allowed");
    var isProspect = req.kind === "prospect";
    if (req.kind && !isProspect) throw new Error("unknown e-mail type");
    var list = [].concat(req.to || []).slice(0, CFG.maxPerCall);
    var sent = [], skipped = [];
    list.forEach(function (to) {
      to = String(to).toLowerCase();
      var m = get("workspaces/" + wsId + "/members/" + key(to), req.idToken);
      if (!m) { skipped.push(to); return; }
      // a prospect e-mail says "your access is active": never send it to an expired member
      if (isProspect && m.expires && m.expires < Date.now()) { skipped.push(to); return; }
      var mail = isProspect ? prospect(m, info, brand, req.variant === "b") : welcome(m, info, req.lang === "en" ? "en" : "pt", brand);
      var opt = { name: brand, htmlBody: mail.html };
      if (CFG.replyTo) opt.replyTo = CFG.replyTo; // empty = replies ("remover", demo requests) go to this platform account
      MailApp.sendEmail(m.email, mail.subject, mail.text, opt);
      sent.push(to);
    });
    return json({ ok: true, sent: sent, skipped: skipped, quota: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  }
}

function verify(idToken) {
  if (!idToken) throw new Error("no token");
  var r = UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + CFG.apiKey,
    { method: "post", contentType: "application/json", payload: JSON.stringify({ idToken: idToken }), muteHttpExceptions: true });
  var u = (JSON.parse(r.getContentText()).users || [])[0];
  if (!u || !u.email || !u.emailVerified) throw new Error("invalid token");
  return u;
}
function get(path, idToken) {
  var r = UrlFetchApp.fetch(CFG.db + "/" + path + ".json?auth=" + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  return JSON.parse(r.getContentText());
}
function key(email) { return String(email).toLowerCase().replace(/\./g, ","); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

// Brand signature card appended to every automatic e-mail (brand name comes from the site; falls back to CFG.brand)
function brandSig(brand, pt) {
  brand = String(brand || CFG.brand);
  var w = brand.split(/\s+/), mark = w[0].length <= 3 ? w[0] : w.map(function (x) { return x.charAt(0); }).join("").slice(0, 2).toUpperCase();
  var tag = pt === false ? "AI collaborative boards · Planning · OKRs · Jira, Azure DevOps and Kanbanize integration" : "Quadros colaborativos com IA · Planning · OKRs · Integração com Jira, Azure DevOps e Kanbanize";
  var site = CFG.site.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return '<div style="padding:0 24px 22px"><table cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif"><tr><td style="background:#0e1a33;border-radius:12px;padding:14px 18px">' +
    '<table cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr><td style="padding-right:12px;vertical-align:middle"><span style="display:inline-block;background:#2cc4b3;color:#0e1a33;font-weight:bold;border-radius:8px;padding:7px 9px;font-size:14px">' + esc(mark) + '</span></td>' +
    '<td style="vertical-align:middle;color:#ffffff"><div style="font-size:16px;font-weight:bold;color:#ffffff">' + esc(brand) + '</div><div style="font-size:12px;color:#c9d2e3">' + tag + '</div></td></tr></table>' +
    '<div style="height:2px;background:#e8c468;margin:10px 0 8px;border-radius:2px;font-size:1px;line-height:2px">&nbsp;</div>' +
    '<div style="font-size:12px;color:#c9d2e3">' + (pt === false ? "A solution by " : "Uma solução ") + '<b style="color:#e8c468">' + esc(CFG.company) + '</b> · <a href="' + CFG.site + '" style="color:#2cc4b3;text-decoration:none">' + site + '</a></div></td></tr></table></div>';
}

/* RULE: every e-mail ends with the brand signature – brandSig() in the HTML and brandSigText() in the plain text. */
function brandSigText(brand, pt) {
  var site = CFG.site.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return "\n\n--\n" + String(brand || CFG.brand) + "\n" + (pt === false ? "A solution by " : "Uma solução ") + CFG.company + " · " + site;
}

function welcome(m, info, lang, brand) {
  brand = brand || CFG.brand;
  var w0 = brand.split(/\s+/)[0], mark = (w0.length <= 3 ? w0 : brand.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2)).toUpperCase();
  var pt = lang === "pt", first = String(m.name || "").split(" ")[0] || "";
  var hub = CFG.site + "workspaces/", fb = CFG.site + "feedback/", guide = CFG.site + "beta/CM-Collaborator-Boas-vindas.pdf";
  var until = m.expires ? Utilities.formatDate(new Date(m.expires), "Europe/Lisbon", "dd/MM/yyyy") : "";
  var wsName = info.name || "";
  var bl = Object.keys(info.boards || {}).sort().map(function (k) { return { k: k, t: (info.boards[k] && info.boards[k].title) || k }; });
  var sb = bl.filter(function (b) { return /comece|start here|^1[-\s·]/i.test(b.k + " " + b.t); })[0] || bl[0];
  var tour = sb && /comece|start here/i.test(sb.k + " " + sb.t);
  var L = pt ? {
    subject: "Seu acesso ao " + brand + " está ativo – workspace " + (info.name || ""),
    hi: "Olá" + (first ? " " + first : "") + ",",
    intro: "O seu acesso ao workspace <b>“" + esc(wsName) + "”</b> no " + brand + " já está ativo! 🎉",
    until: until ? "O seu acesso de teste é válido até <b>" + until + "</b>." : "O seu acesso não tem prazo de validade.",
    how: "Como entrar",
    s1: "Abra <a href=\"" + hub + "\">" + hub.replace("https://", "") + "</a>",
    s2: "Entre com <b>este mesmo e-mail</b> (" + esc(m.email) + ") – botão Google ou link de acesso por e-mail.",
    s3: sb ? "Abra o workspace e comece pelo quadro <b>“" + esc(sb.t) + "”</b>" + (tour ? ": missões curtas que mostram tudo." : ".") : "Abra o workspace <b>“" + esc(wsName) + "”</b> para ver os quadros compartilhados com você.",
    aiT: "Novidade ✨ – Assistente IA nos quadros",
    ai: ["<b>Construir um quadro</b> a partir do seu objetivo (frames, instruções e agenda);", "<b>Sugerir dinâmicas</b> para o grupo, com passos e tempos;", "<b>Analisar os resultados</b> depois da sessão: temas, prioridades e plano de ações."],
    aiH: "Clique no botão ✨ da barra de ferramentas do quadro.",
    guide: "One-page de boas-vindas – passo a passo, atalhos e dicas (PDF)",
    fb: "Antes de o acesso terminar, pedimos só <b>3 minutos de feedback</b>: <a href=\"" + fb + "\">dar feedback</a>.",
    cta: "Abrir meus quadros",
    bye: "Atenciosamente,<br><b>Carlos Alexandre</b><br>CEO · " + CFG.company,
    auto: "Mensagem automática do " + brand + " · " + CFG.company + ". Recebeu este e-mail porque foi convidado(a) para um workspace."
  } : {
    subject: "Your access to " + brand + " is active – workspace " + (info.name || ""),
    hi: "Hi" + (first ? " " + first : "") + ",",
    intro: "Your access to the workspace <b>“" + esc(wsName) + "”</b> on " + brand + " is now active! 🎉",
    until: until ? "Your test access is valid until <b>" + until + "</b>." : "Your access has no end date.",
    how: "How to sign in",
    s1: "Open <a href=\"" + hub + "\">" + hub.replace("https://", "") + "</a>",
    s2: "Sign in with <b>this same e-mail</b> (" + esc(m.email) + ") – Google button or e-mail sign-in link.",
    s3: sb ? "Open the workspace and start with the board <b>“" + esc(sb.t) + "”</b>" + (tour ? ": short missions that show everything." : ".") : "Open the workspace <b>“" + esc(wsName) + "”</b> to see the boards shared with you.",
    aiT: "New ✨ – AI assistant on the boards",
    ai: ["<b>Build a board</b> from your goal (frames, instructions and agenda);", "<b>Suggest dynamics</b> for your group, with steps and timings;", "<b>Analyse the results</b> after the session: themes, priorities and action plan."],
    aiH: "Click the ✨ button on the board toolbar.",
    guide: "Welcome one-page – step by step, shortcuts and tips (PDF)",
    fb: "Before your access ends, please give us <b>3 minutes of feedback</b>: <a href=\"" + fb + "\">give feedback</a>.",
    cta: "Open my boards",
    bye: "Kind regards,<br><b>Carlos Alexandre</b><br>CEO · " + CFG.company,
    auto: "Automatic message from " + brand + " · " + CFG.company + ". You received it because you were invited to a workspace."
  };
  var html =
    '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
    '<div style="background:#0e1a33;padding:22px 24px;color:#ffffff"><span style="display:inline-block;background:#2cc4b3;color:#0e1a33;font-weight:bold;border-radius:8px;padding:6px 8px;font-size:13px">' + esc(mark) + '</span>' +
    ' <span style="font-size:18px;font-weight:bold;vertical-align:middle">' + esc(brand) + '</span></div>' +
    '<div style="padding:24px;color:#1d2433;font-size:15px;line-height:1.55">' +
    "<p>" + L.hi + "</p><p>" + L.intro + "</p><p>" + L.until + "</p>" +
    '<h3 style="margin:18px 0 6px;font-size:16px">' + L.how + "</h3><ol style=\"padding-left:20px;margin:0\"><li>" + L.s1 + "</li><li>" + L.s2 + "</li><li>" + L.s3 + "</li></ol>" +
    '<p style="text-align:center;margin:22px 0"><a href="' + hub + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;display:inline-block">' + L.cta + " →</a></p>" +
    '<div style="background:#fff8e6;border:1px solid #f0dca4;border-radius:12px;padding:14px 16px"><b>' + L.aiT + '</b><ul style="padding-left:18px;margin:8px 0">' + L.ai.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" + L.aiH + "</div>" +
    '<p style="background:#eef6ff;border:1px solid #cfe0f5;border-radius:12px;padding:12px 16px">📄 <a href="' + guide + '" style="font-weight:bold">' + L.guide + "</a></p><p>" + L.fb + "</p><p>" + L.bye + "</p></div>" +
    brandSig(brand, pt) + '<div style="padding:14px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">' + L.auto + "</div></div></div>";
  var text = html.replace(/<li>/g, "\n- ").replace(/<br>|<\/p>|<\/h3>|<\/div>|<\/ol>|<\/ul>/g, "\n").replace(/<a href="([^"]+)"[^>]*>([^<]*)<\/a>/g, "$2 ($1)").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  return { subject: L.subject, html: html, text: text };
}

/* Commercial prospecting e-mail (direct sales pitch), pt-BR only.
 * Variables come from the database, never from the request: member name/e-mail, workspace name/company, member.expires. */
var PROSPECT_VIDEOS = {
  full: "https://www.youtube.com/watch?v=9JWIf2etSHw",   // apresentação completa
  short: "https://www.youtube.com/shorts/ok8iQregw2c"     // vídeo curto de divulgação
};
function prospectDays() { // next two business days, starting 2 days ahead (Brazil time)
  var names = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], out = [], d = new Date(Date.now() + 2 * 864e5);
  while (out.length < 2) {
    var wd = Number(Utilities.formatDate(d, "America/Sao_Paulo", "u")) % 7; // 1=Mon … 7=Sun
    if (wd >= 1 && wd <= 5) out.push(names[wd] + " (" + Utilities.formatDate(d, "America/Sao_Paulo", "dd/MM") + ")");
    d = new Date(d.getTime() + 864e5);
  }
  return out;
}
function prospect(m, info, brand, altSubject) {
  brand = brand || CFG.brand;
  var w0 = brand.split(/\s+/)[0], mark = (w0.length <= 3 ? w0 : brand.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2)).toUpperCase();
  var first = String(m.name || "").split(" ")[0] || "";
  var hub = CFG.site + "workspaces/";
  var until = m.expires ? Utilities.formatDate(new Date(m.expires), "America/Sao_Paulo", "dd/MM/yyyy") : "";
  var company = String(info.company || String(info.name || "").split(/\s+[–-]\s+/)[0] || "").trim();
  var co = company ? "a " + company : "sua empresa", coDe = company ? "da " + company : "da sua empresa";
  var days = prospectDays();
  var subject = altSubject
    ? "Estratégia e execução no mesmo lugar, com IA: um convite para " + (company ? "a " + company : "sua empresa")
    : (first ? first + ", um" : "Um") + " ambiente exclusivo do " + brand + " para " + (company ? "a " + company : "sua empresa");
  var li = function (ic, t, d) { return '<li style="margin:0 0 10px">' + ic + " <b>" + t + "</b> " + d + "</li>"; };
  var vbtn = function (href, label) { return '<a href="' + href + '" style="background:#0e1a33;color:#ffffff;text-decoration:none;font-weight:bold;padding:11px 18px;border-radius:10px;display:inline-block;margin:4px">' + label + "</a>"; };
  var cta = function (label) { return '<p style="text-align:center;margin:20px 0"><a href="' + hub + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:13px 24px;border-radius:10px;display:inline-block">' + label + " →</a></p>"; };
  var html =
    '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
    '<div style="background:#0e1a33;padding:22px 24px;color:#ffffff"><span style="display:inline-block;background:#2cc4b3;color:#0e1a33;font-weight:bold;border-radius:8px;padding:6px 8px;font-size:13px">' + esc(mark) + '</span>' +
    ' <span style="font-size:18px;font-weight:bold;vertical-align:middle">' + esc(brand) + '</span></div>' +
    '<div style="padding:24px;color:#1d2433;font-size:15px;line-height:1.55">' +
    "<p>Olá" + (first ? ", " + esc(first) : "") + "! Bom dia, boa tarde ou boa noite.</p>" +
    "<p>Meu nome é Carlos Alexandre, sou CEO da " + CFG.company + ", e gostaria muito de oferecer " + (company ? "à " + esc(company) : "à sua empresa") + " a oportunidade de usar o <b>" + esc(brand) + "</b> no dia a dia dos seus times, sem custo durante o período de teste.</p>" +
    "<p>Preparei um <b>ambiente exclusivo " + esc(coDe) + "</b>, já pronto para uso" + (until ? " e válido até <b>" + until + "</b>" : "") + ". A ideia é simples: o seu time experimenta com um projeto real e decide com base em resultado, não em apresentação.</p>" +
    cta("Começar a usar agora") +
    "<p>Sabemos como é: a estratégia nasce no Miro, o plano vai para uma planilha, a execução corre no Jira, e o status chega desatualizado na reunião de segunda. Cada passagem custa horas de retrabalho e decisões tomadas no escuro. O " + esc(brand) + " junta tudo isso em um só lugar.</p>" +
    '<div style="background:#eef9f7;border:1px solid #bfe9e3;border-radius:12px;padding:16px;text-align:center;margin:18px 0">' +
    '<div style="font-weight:bold;font-size:16px;margin-bottom:8px">▶ Veja o ' + esc(brand) + " em ação</div>" +
    vbtn(PROSPECT_VIDEOS.short, "▶ Vídeo curto") + vbtn(PROSPECT_VIDEOS.full, "▶ Apresentação completa") + "</div>" +
    "<p><b>O que o seu time ganha:</b></p><ul style=\"padding-left:18px;margin:8px 0\">" +
    li("🤖", "IA que trabalha junto com o time:", "monta o workshop completo, cronometra a dinâmica e transforma as ideias em um plano de ação com responsáveis.") +
    li("🎯", "Planejamento mais intuitivo e assertivo do que o Miro:", "roadmap, Scrum, Kanban ou Waterfall, com OKR, iniciativa, épico e história conectados e alertas antes de um marco atrasar.") +
    li("🔗", "Integração nativa com Jira, Azure DevOps e Kanbanize:", "o que é decidido no quadro vira item real nas ferramentas da engenharia, e o progresso volta sozinho.") +
    "</ul>" +
    '<div style="background:#fff8e6;border:1px solid #f0dca4;border-radius:12px;padding:14px 16px;margin:18px 0"><b>Para aproveitar o teste em 10 minutos:</b><ol style="padding-left:20px;margin:8px 0 0">' +
    "<li>Entre com este e-mail (" + esc(m.email) + ") pelo botão acima.</li>" +
    "<li>Clique em ✨ e peça à IA para montar o quadro do seu próximo planejamento ou workshop.</li>" +
    "<li>Transforme o resultado em um roadmap e, se quiser, conecte ao Jira ou ao Azure DevOps.</li></ol></div>" +
    "<p>Para o teste render ainda mais, ofereço <b>20 minutos</b> na " + days[0] + " ou na " + days[1] + " para configurarmos juntos o ambiente com um caso real " + esc(coDe) + ". É só responder este e-mail com o melhor horário.</p>" +
    "<p>E se a experiência fizer sentido para o seu time, conversamos sobre levar o " + esc(brand) + " para toda " + (company ? "a " + esc(company) : "a empresa") + ".</p>" +
    "<p>Atenciosamente,<br><b>Carlos Alexandre</b><br>CEO · " + CFG.company + "</p></div>" +
    brandSig(brand, true) + '<div style="padding:14px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">Você recebeu este convite porque atua com liderança em tecnologia e produto. Se preferir não receber mais mensagens, é só responder “remover”.</div></div></div>';
  var text = html.replace(/<li[^>]*>/g, "\n- ").replace(/<br>|<\/p>|<\/h3>|<\/div>|<\/ol>|<\/ul>/g, "\n").replace(/<a href="([^"]+)"[^>]*>([^<]*)<\/a>/g, "$2 ($1) ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\n{3,}/g, "\n\n").trim();
  return { subject: subject, html: html, text: text };
}

/* Run from the editor: sends a sample prospecting e-mail to this (platform) account only. */
function testProspectToMe() {
  var me = Session.getActiveUser().getEmail();
  var mail = prospect({ email: me, name: "Carlos Teste", expires: Date.now() + 14 * 864e5 }, { name: "Empresa Exemplo – Teste" }, CFG.brand);
  MailApp.sendEmail(me, mail.subject, mail.text, { name: CFG.brand, htmlBody: mail.html });
}

/* Run once from the editor to authorise MailApp/UrlFetch and test the template. */
function testToMe() {
  var me = Session.getActiveUser().getEmail();
  var mail = welcome({ email: me, name: "Teste", expires: Date.now() + 7 * 864e5 }, { name: "Design & UX – Beta test" }, "pt");
  MailApp.sendEmail(me, mail.subject, mail.text, { name: CFG.brand, htmlBody: mail.html });
}

/* ---------------- Planning notifications (assignment, deadlines) ---------------- */
function planNotify(req, who, brand) {
  var tok = req.idToken, plan = String(req.plan || "");
  if (!/^[A-Za-z0-9_-]{1,90}$/.test(plan)) throw new Error("bad planning");
  var pinfo = get("planning/" + plan + "/info", tok);
  if (!pinfo || !pinfo.ws) throw new Error("planning not found");
  var wsId = pinfo.ws, winfo = get("workspaces/" + wsId + "/info", tok) || {}, members = get("workspaces/" + wsId + "/members", tok) || {};
  var me = key(who.email), isAdmin = get("admins/" + me, tok) === true, mm = members[me];
  var canEdit = isAdmin || winfo.owner === me || (mm && mm.role === "editor" && (!mm.expires || mm.expires > Date.now()));
  if (!canEdit) throw new Error("not allowed");
  var data = get("planning/" + plan + "/data", tok) || {}, items = data.items || {}, sts = (data.settings || {}).statuses || [];
  var stName = function (id) { for (var i = 0; i < sts.length; i++) if (sts[i].id === id) return sts[i].name; return id || ""; };
  var stCat = function (id) { for (var i = 0; i < sts.length; i++) if (sts[i].id === id) return sts[i].cat; return "todo"; };
  var isMember = function (email) { var m = members[key(email)]; return (m && (!m.expires || m.expires > Date.now())) || key(email) === winfo.owner || (winfo.ownerEmail && winfo.ownerEmail.toLowerCase() === String(email).toLowerCase()); };
  var nameOf = function (email) { var m = members[key(email)]; return (m && m.name) || String(email).split("@")[0]; };
  var pt = req.lang !== "en", link = CFG.site + "planning/?id=" + encodeURIComponent(plan);
  var byName = (members[me] && members[me].name) || who.displayName || String(who.email).split("@")[0];
  var fd = function (s) { return s ? s.split("-").reverse().join("/") : "–"; };
  var sent = [];
  function send(to, subject, introHtml, rows) {
    var table = '<table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0">' +
      '<tr style="background:#f3f5f9;text-align:left"><th style="padding:8px">' + (pt ? "Item" : "Item") + '</th><th style="padding:8px">' + (pt ? "Estado" : "Status") + '</th><th style="padding:8px">' + (pt ? "Início" : "Start") + '</th><th style="padding:8px">' + (pt ? "Prazo" : "Due") + "</th></tr>" +
      rows.map(function (r) { return '<tr style="border-top:1px solid #e3e7ef"><td style="padding:8px"><b>' + esc(r.key || "") + "</b> " + esc(r.title) + '</td><td style="padding:8px">' + esc(stName(r.status)) + '</td><td style="padding:8px">' + fd(r.start) + '</td><td style="padding:8px;' + (r.late ? "color:#e5484d;font-weight:bold" : "") + '">' + fd(r.end) + "</td></tr>"; }).join("") + "</table>";
    var html = '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:620px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
      '<div style="background:#0e1a33;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">' + esc(brand) + ' · Planning</div><div style="padding:22px 24px;color:#1d2433;font-size:15px;line-height:1.55">' +
      "<p>" + (pt ? "Olá " : "Hi ") + esc(nameOf(to).split(" ")[0]) + ",</p><p>" + introHtml + "</p>" + table +
      '<p style="text-align:center;margin:20px 0"><a href="' + link + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px;display:inline-block">' + (pt ? "Abrir o planejamento" : "Open the planning") + " →</a></p></div>" +
      brandSig(brand, pt) + '<div style="padding:12px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">' + (pt ? "Notificação automática do " : "Automatic notification from ") + esc(brand) + " · " + CFG.company + "</div></div></div>";
    var text = html.replace(/<\/tr>|<\/p>|<br>|<\/div>/g, "\n").replace(/<\/td>|<\/th>/g, "  ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo;
    MailApp.sendEmail(to, subject, text, opt); sent.push(to);
  }
  if (req.kind === "watch") { // a followed card changed status → tell its followers right away
    var wi = items[String(req.item || "")];
    if (!wi || !wi.watch) return { ok: true, sent: [] };
    var from = String(req.from || ""), fromOk = sts.some(function (x) { return x.id === from; });
    var seen = {};
    Object.keys(wi.watch).forEach(function (k) {
      var w = wi.watch[k] || {}, to = String(w.email || "").toLowerCase();
      if (!to || w.status === false || seen[to] || to === String(who.email).toLowerCase() || !isMember(to) || sent.length >= CFG.maxPerCall) return;
      seen[to] = 1;
      send(w.email, (pt ? "Status alterado: " : "Status changed: ") + (wi.key ? wi.key + " · " : "") + wi.title,
        esc(byName) + (pt ? " moveu um card que você acompanha para <b>" : " moved a card you follow to <b>") + esc(stName(wi.status)) + "</b>" + (fromOk ? (pt ? " (antes: " : " (before: ") + esc(stName(from)) + ")" : "") + (pt ? " no planejamento <b>“" : " in the planning <b>“") + esc(pinfo.title) + "”</b>.", [wi]);
    });
    return { ok: true, sent: sent };
  }
  if (req.kind === "assign") {
    var it = items[String(req.item || "")];
    if (!it || !it.assignee || !isMember(it.assignee)) return { ok: true, sent: [], skipped: ["not a member"] };
    if (String(it.assignee).toLowerCase() === String(who.email).toLowerCase()) return { ok: true, sent: [] };
    send(it.assignee, (pt ? "Atribuído a você: " : "Assigned to you: ") + (it.key ? it.key + " · " : "") + it.title,
      esc(byName) + (pt ? " atribuiu um item a você no planejamento <b>“" : " assigned you an item in the planning <b>“") + esc(pinfo.title) + "”</b>.", [it]);
  } else {
    var today = Utilities.formatDate(new Date(), "Europe/Lisbon", "yyyy-MM-dd"), lim = Utilities.formatDate(new Date(Date.now() + 3 * 864e5), "Europe/Lisbon", "yyyy-MM-dd");
    var per = {};
    Object.keys(items).forEach(function (k) {
      var x = items[k]; if (!x.assignee || !x.end || stCat(x.status) === "done" || x.end > lim) return;
      if (!isMember(x.assignee)) return;
      x.late = x.end < today; (per[x.assignee] = per[x.assignee] || []).push(x);
    });
    Object.keys(per).slice(0, CFG.maxPerCall).forEach(function (to) {
      var list = per[to].sort(function (a, b) { return a.end < b.end ? -1 : 1; }), late = list.filter(function (x) { return x.late; }).length;
      send(to, (pt ? "Prazos no planejamento “" : "Deadlines in the planning “") + pinfo.title + "”" + (late ? (pt ? " – " + late + " em atraso" : " – " + late + " overdue") : ""),
        (pt ? "Estes itens atribuídos a você estão atrasados ou vencem nos próximos 3 dias no planejamento <b>“" : "These items assigned to you are overdue or due in the next 3 days in the planning <b>“") + esc(pinfo.title) + "”</b>.", list);
    });
  }
  return { ok: true, sent: sent, quota: MailApp.getRemainingDailyQuota() };
}

/* ---------------- Business Game (add-on module) ----------------
 * kinds: game-invite (to: [e-mails]), game-round (round), game-results (round). Only the game's professors can call it:
 * the whole game node is readable only by professors/admins under the database rules, so reading it with the caller's token
 * is the permission check. Recipients are always people of the game (never free addresses). Languages: pt, pt-pt, en, es. */
function gameNotify(req, who, brand) {
  var tok = req.idToken, gid = String(req.game || "");
  if (!/^[A-Za-z0-9_-]{1,90}$/.test(gid)) throw new Error("bad game");
  var g = get("game/" + gid, tok);
  if (!g || !g.info) throw new Error("not allowed");
  var people = g.people || {}, teams = g.teams || {}, cfg = g.config || {}, info = g.info;
  var lang = { pt: "pt", "pt-pt": "pt-pt", en: "en", es: "es" }[String(req.lang || cfg.lang || "pt")] || "pt";
  var T = function (pt, en, es, pp) { return lang === "en" ? en : lang === "es" ? es : lang === "pt-pt" ? (pp || pt) : pt; };
  var tz = /^[A-Za-z_]+\/[A-Za-z_\/-]+$/.test(String(req.tz || "")) ? req.tz : "America/Sao_Paulo";
  var link = CFG.site + "game/?id=" + encodeURIComponent(gid), inst = (cfg.brand && cfg.brand.name) || "";
  var round = Math.max(0, Math.min(99, parseInt(req.round, 10) || 0)), r = (g.rounds || {})[round] || {};
  var pub = ((g.results || {})[round] || {}).public || {}, rk = pub.ranking || {};
  var order = Object.keys(rk).sort(function (a, b) { return rk[b].score - rk[a].score; });
  var students = Object.keys(people).filter(function (k) { return people[k] && people[k].role === "student" && people[k].email; });
  var only = req.to ? [].concat(req.to).map(function (x) { return key(String(x)); }) : null;
  var EV = { crise: T("Crise econômica", "Economic crisis", "Crisis económica", "Crise económica"), boom: T("Aquecimento da economia", "Economic boom", "Auge económico"), concorrente: T("Novo concorrente", "New competitor", "Nuevo competidor"),
    insumos: T("Alta de insumos", "Input costs rise", "Suben los insumos", "Subida das matérias-primas"), juros: T("Alta de juros", "Interest rates rise", "Suben las tasas de interés", "Subida das taxas de juro"), greve: T("Greve", "Strike", "Huelga") };
  var sent = [], skipped = [];
  students.forEach(function (k) {
    if (sent.length >= CFG.maxPerCall) return;
    if (only && only.indexOf(k) < 0) return;
    var p = people[k], team = teams[p.team] || {}, first = esc(String(p.name || p.email.split("@")[0]).split(" ")[0]);
    var subject, body;
    if (req.kind === "game-invite") {
      subject = T("Convite: Business Game “", "Invitation: Business Game “", "Invitación: Business Game “") + info.title + "”";
      body = "<p>" + T("Você foi convidado(a) para a partida <b>“", "You have been invited to the game <b>“", "Has sido invitado(a) a la partida <b>“") + esc(info.title) + "”</b>" + (inst ? " – " + esc(inst) : "") + T(", na equipe <b>", ", in team <b>", ", en el equipo <b>", ", na equipa <b>") + esc(team.name || p.team || "") + "</b>.</p>" +
        "<p>" + T("Cada equipe dirige uma empresa: a cada rodada vocês decidem preço, produção, marketing, P&D, pessoas, investimentos e financiamento, e o mercado reage às decisões de todas as equipes.", "Each team runs a company: every round you decide price, production, marketing, R&D, people, investment and financing, and the market reacts to every team's decisions.", "Cada equipo dirige una empresa: en cada ronda deciden precio, producción, marketing, I+D, personas, inversión y financiación.", "Cada equipa gere uma empresa: em cada ronda decidem preço, produção, marketing, I&D, pessoas, investimento e financiamento.") + "</p>" +
        "<p>" + T("Entre com este e-mail (", "Sign in with this e-mail (", "Inicia sesión con este e-mail (", "Entre com este e-mail (") + esc(p.email) + ").</p>";
    } else if (req.kind === "game-round") {
      if (!r || r.status !== "open") { skipped.push(p.email); return; }
      subject = T("Rodada ", "Round ", "Ronda ", "Ronda ") + round + T(" aberta – ", " is open – ", " abierta – ", " aberta – ") + info.title;
      body = "<p>" + T("A rodada <b>", "Round <b>", "La ronda <b>", "A ronda <b>") + round + "</b>" + T(" está aberta para as decisões da sua equipe", " is open for your team's decisions", " está abierta para las decisiones de tu equipo", " está aberta para as decisões da sua equipa") + " (<b>" + esc(team.name || "") + "</b>)." +
        (r.deadline ? " " + T("Prazo: ", "Deadline: ", "Plazo: ") + "<b>" + Utilities.formatDate(new Date(r.deadline), tz, "dd/MM HH:mm") + "</b> (" + esc(tz) + ")." : "") + "</p>" +
        ((r.events || []).length ? "<p>" + T("Eventos desta rodada: ", "Events this round: ", "Eventos de esta ronda: ") + (r.events || []).map(function (e) { return "<b>" + esc(EV[e.type] || e.type) + "</b>"; }).join(", ") + ".</p>" : "");
    } else if (req.kind === "game-results") {
      if (!rk[p.team]) { skipped.push(p.email); return; }
      subject = T("Resultados da rodada ", "Results of round ", "Resultados de la ronda ", "Resultados da ronda ") + round + " – " + info.title;
      body = "<p>" + T("Os resultados da rodada <b>", "The results of round <b>", "Los resultados de la ronda <b>", "Os resultados da ronda <b>") + round + "</b>" + T(" estão disponíveis.", " are available.", " están disponibles.") + "</p>" +
        "<p>" + T("Sua equipe", "Your team", "Tu equipo", "A sua equipa") + " (<b>" + esc(team.name || "") + "</b>) " + T("está em ", "is in ", "está en ") + "<b>" + (order.indexOf(p.team) + 1) + "º</b> " + T("lugar, com ", "place, with ", "lugar, con ") + "<b>" + (Math.round(rk[p.team].score * 10) / 10) + "</b> " + T("pontos.", "points.", "puntos.") + "</p>";
    } else throw new Error("unknown e-mail type");
    var html = '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:620px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
      '<div style="background:#0e1a33;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">' + esc(brand) + " · Business Game" + (inst ? '<div style="font-size:13px;font-weight:normal;color:#c9d2e3">' + esc(inst) + "</div>" : "") + "</div>" +
      '<div style="padding:22px 24px;color:#1d2433;font-size:15px;line-height:1.55"><p>' + T("Olá ", "Hi ", "Hola ") + first + ",</p>" + body +
      '<p style="text-align:center;margin:22px 0"><a href="' + link + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px;display:inline-block">' + T("Abrir a partida", "Open the game", "Abrir la partida") + "</a></p></div>" +
      brandSig(brand, lang === "pt" || lang === "pt-pt") + '<div style="padding:12px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">' + T("Notificação automática do ", "Automatic notification from ", "Notificación automática de ") + esc(brand) + " · " + CFG.company + "</div></div></div>";
    var text = html.replace(/<\/p>|<br>|<\/div>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim() + "\n\n" + link;
    var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo;
    MailApp.sendEmail(p.email, subject, text, opt); sent.push(p.email);
  });
  return { ok: true, sent: sent, skipped: skipped, quota: MailApp.getRemainingDailyQuota() };
}

/* ---------------- Jira Cloud integration ----------------
 * The API token is stored only in this script's properties (per workspace), never in the browser or Firebase.
 * Admins / workspace owners connect; editors import and push changes. */
function jiraHandle(req, who) {
  var tok = req.idToken, me = key(who.email), isAdmin = get("admins/" + me, tok) === true, wsId;
  if (req.plan) {
    if (!/^[A-Za-z0-9_-]{1,90}$/.test(String(req.plan))) throw new Error("bad planning");
    var pinfo = get("planning/" + req.plan + "/info", tok); if (!pinfo) throw new Error("planning not found"); wsId = pinfo.ws;
  } else wsId = String(req.ws || "");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(wsId)) throw new Error("bad workspace");
  var winfo = get("workspaces/" + wsId + "/info", tok) || {}, mm = get("workspaces/" + wsId + "/members/" + me, tok);
  var isOwner = isAdmin || winfo.owner === me;
  var isEditor = isOwner || !!(mm && mm.role === "editor" && (!mm.expires || mm.expires > Date.now()));
  var P = PropertiesService.getScriptProperties(), pk = "jira:" + wsId, conn;
  if (req.kind === "jira-connect") {
    if (!isOwner) throw new Error("only the workspace owner or an admin can connect Jira");
    var site = String(req.site || "").trim().replace(/\/+$/, "").toLowerCase();
    if (!/^https:\/\/[a-z0-9-]+\.atlassian\.net$/.test(site)) throw new Error("the site must look like https://your-company.atlassian.net");
    conn = { site: site, email: String(req.email || "").trim(), token: String(req.token || "").trim() };
    if (!conn.email || !conn.token) throw new Error("e-mail and API token are required");
    var acc = jira(conn, "GET", "/rest/api/3/myself");
    conn.by = who.email; conn.at = Date.now();
    P.setProperty(pk, JSON.stringify(conn));
    return { ok: true, site: site, account: acc.displayName || conn.email };
  }
  if (req.kind === "jira-disconnect") {
    if (!isOwner) throw new Error("not allowed");
    P.deleteProperty(pk); return { ok: true };
  }
  var raw = P.getProperty(pk); if (!raw) throw new Error("Jira is not connected for this workspace");
  conn = JSON.parse(raw);
  if (!isEditor) throw new Error("not allowed");
  if (req.kind === "jira-projects") {
    var pr = jira(conn, "GET", "/rest/api/3/project/search?maxResults=100&orderBy=name");
    return { ok: true, site: conn.site, projects: (pr.values || []).map(function (x) { return { key: x.key, name: x.name }; }) };
  }
  var F = jiraFields(conn);
  if (req.kind === "jira-import") {
    var jql = String(req.jql || "").slice(0, 3000); if (!jql) throw new Error("JQL is empty");
    var fields = ["summary", "issuetype", "status", "assignee", "duedate", "parent"];
    if (F.start) fields.push(F.start); if (F.points) fields.push(F.points);
    var out = [], next = null, n = 0, r;
    do {
      var body = { jql: jql, maxResults: 100, fields: fields }; if (next) body.nextPageToken = next;
      r = jira(conn, "POST", "/rest/api/3/search/jql", body);
      (r.issues || []).forEach(function (i) {
        var f = i.fields || {}, it = f.issuetype || {}, st = f.status || {};
        out.push({ key: i.key, title: f.summary || i.key, type: it.name || "", level: it.hierarchyLevel, subtask: !!it.subtask,
          status: st.name || "", cat: (st.statusCategory || {}).key || "new",
          assignee: f.assignee ? (f.assignee.emailAddress || "") : "", assigneeName: f.assignee ? (f.assignee.displayName || "") : "",
          start: F.start ? (f[F.start] || null) : null, due: f.duedate || null, points: F.points ? (f[F.points] == null ? null : f[F.points]) : null,
          parent: f.parent ? f.parent.key : null, url: conn.site + "/browse/" + i.key });
      });
      next = r.nextPageToken; n++;
    } while (next && !r.isLast && n < 10);
    return { ok: true, site: conn.site, issues: out, startField: !!F.start, pointsField: !!F.points };
  }
  if (req.kind === "jira-push") {
    var item = get("planning/" + req.plan + "/data/items/" + String(req.item || ""), tok);
    if (!item || !item.ext || item.ext.source !== "jira" || !item.ext.key) throw new Error("not a Jira item");
    var sts = get("planning/" + req.plan + "/data/settings/statuses", tok) || [], cat = "todo", stName = "";
    sts.forEach(function (x) { if (x.id === item.status) { cat = x.cat; stName = x.name; } });
    var k = encodeURIComponent(item.ext.key), upd = { summary: item.title, duedate: item.end || null };
    if (F.start) upd[F.start] = item.start || null;
    jira(conn, "PUT", "/rest/api/3/issue/" + k, { fields: upd });
    var want = { todo: "new", doing: "indeterminate", done: "done" }[cat] || "new", moved = false;
    var cur = jira(conn, "GET", "/rest/api/3/issue/" + k + "?fields=status").fields.status;
    if ((cur.statusCategory || {}).key !== want || (stName && cur.name.toLowerCase() !== stName.toLowerCase() && (cur.statusCategory || {}).key !== want)) {
      var trs = jira(conn, "GET", "/rest/api/3/issue/" + k + "/transitions").transitions || [], pick = null;
      trs.forEach(function (t) { if (!pick && t.to && stName && t.to.name.toLowerCase() === stName.toLowerCase()) pick = t; });
      trs.forEach(function (t) { if (!pick && t.to && (t.to.statusCategory || {}).key === want) pick = t; });
      if (pick) { jira(conn, "POST", "/rest/api/3/issue/" + k + "/transitions", { transition: { id: pick.id } }); moved = true; }
    }
    return { ok: true, moved: moved };
  }
  if (req.kind === "jira-create") {
    var ci = integNewItem(req, tok, "jira"), S = get("planning/" + req.plan + "/data/settings/jira", tok) || {};
    var pkey = String(S.project || "").replace(/[^A-Za-z0-9_]/g, "");
    if (!pkey) { var its = get("planning/" + req.plan + "/data/items", tok) || {}; Object.keys(its).some(function (x) { var e = its[x].ext; if (e && e.source === "jira" && e.key) { pkey = String(e.key).split("-")[0]; return true; } return false; }); }
    if (!pkey) throw new Error("choose a Jira project in the import settings first");
    var meta = jira(conn, "GET", "/rest/api/3/issue/createmeta/" + encodeURIComponent(pkey) + "/issuetypes?maxResults=100");
    var types = (meta.issueTypes || meta.values || []).filter(function (x) { return !x.subtask; });
    var want = { initiative: [/initiative|iniciativa/i, 2], epic: [/epic|épico/i, 1], phase: [/epic|épico/i, 1], story: [/story|história|historia/i, 0], bug: [/bug|defeito/i, 0], task: [/task|tarefa/i, 0], milestone: [/task|tarefa|milestone|marco/i, 0] }[ci.item.type] || [/task|tarefa/i, 0];
    var pick = types.filter(function (x) { return want[0].test(x.name); })[0] || types.filter(function (x) { return x.hierarchyLevel === want[1]; })[0] || types.filter(function (x) { return x.hierarchyLevel === 0; })[0];
    if (!pick) throw new Error("no suitable issue type in project " + pkey);
    var fields = { project: { key: pkey }, summary: ci.item.title, issuetype: { id: pick.id } };
    if (ci.parentExt && ci.parentExt.key) fields.parent = { key: ci.parentExt.key };
    var extra = {}; if (ci.item.end) extra.duedate = ci.item.end; if (F.start && ci.item.start) extra[F.start] = ci.item.start;
    var created;
    try { created = jira(conn, "POST", "/rest/api/3/issue", { fields: Object.assign({}, fields, extra) }); }
    catch (e) { created = jira(conn, "POST", "/rest/api/3/issue", { fields: fields }); } // dates not on the create screen
    return { ok: true, key: created.key, ref: created.id, url: conn.site + "/browse/" + created.key };
  }
  throw new Error("unknown action");
}
function integNewItem(req, tok, source) {
  var item = get("planning/" + req.plan + "/data/items/" + String(req.item || ""), tok);
  if (!item) throw new Error("item not found");
  if (item.ext) throw new Error("this item is already linked to " + item.ext.source);
  var par = item.parent ? get("planning/" + req.plan + "/data/items/" + item.parent, tok) : null;
  return { item: item, parentExt: par && par.ext && par.ext.source === source ? par.ext : null };
}
function jira(conn, method, path, body) {
  var o = { method: method.toLowerCase(), muteHttpExceptions: true, headers: { Authorization: "Basic " + Utilities.base64Encode(conn.email + ":" + conn.token), Accept: "application/json" } };
  if (body) { o.contentType = "application/json"; o.payload = JSON.stringify(body); }
  var r = UrlFetchApp.fetch(conn.site + path, o), c = r.getResponseCode(), t = r.getContentText();
  if (c >= 300) {
    var m = t;
    try { var j = JSON.parse(t); var errs = (j.errorMessages || []).concat(Object.keys(j.errors || {}).map(function (x) { return x + ": " + j.errors[x]; })); if (errs.length) m = errs.join("; "); } catch (e) { /* not JSON */ }
    if (c === 401) m = "invalid e-mail or API token";
    throw new Error("Jira " + c + ": " + String(m).slice(0, 300));
  }
  return t ? JSON.parse(t) : {};
}
function jiraFields(conn) {
  var cache = CacheService.getScriptCache(), ck = "jf:" + conn.site, v = cache.get(ck);
  if (v) return JSON.parse(v);
  var F = {};
  (jira(conn, "GET", "/rest/api/3/field") || []).forEach(function (f) {
    var n = String(f.name || "").toLowerCase();
    if (!F.start && (n === "start date" || n === "data de início" || n === "data de inicio" || n === "data inicial")) F.start = f.id;
    if (!F.points && (n === "story point estimate" || n === "story points" || n === "estimativa de story points" || n === "pontos da história")) F.points = f.id;
  });
  cache.put(ck, JSON.stringify(F), 21600);
  return F;
}

/* ---------------- shared access check for integrations ---------------- */
function integAccess(req, who) {
  var tok = req.idToken, me = key(who.email), isAdmin = get("admins/" + me, tok) === true, wsId;
  if (req.plan) {
    if (!/^[A-Za-z0-9_-]{1,90}$/.test(String(req.plan))) throw new Error("bad planning");
    var pinfo = get("planning/" + req.plan + "/info", tok); if (!pinfo) throw new Error("planning not found"); wsId = pinfo.ws;
  } else wsId = String(req.ws || "");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(wsId)) throw new Error("bad workspace");
  var winfo = get("workspaces/" + wsId + "/info", tok) || {}, mm = get("workspaces/" + wsId + "/members/" + me, tok);
  var isOwner = isAdmin || winfo.owner === me;
  return { tok: tok, wsId: wsId, isOwner: isOwner, isEditor: isOwner || !!(mm && mm.role === "editor" && (!mm.expires || mm.expires > Date.now())) };
}
function integItem(req, acc, source) {
  var item = get("planning/" + req.plan + "/data/items/" + String(req.item || ""), acc.tok);
  if (!item || !item.ext || item.ext.source !== source) throw new Error("not an item from " + source);
  var sts = get("planning/" + req.plan + "/data/settings/statuses", acc.tok) || [], cat = "todo", stName = "";
  sts.forEach(function (x) { if (x.id === item.status) { cat = x.cat; stName = x.name; } });
  return { item: item, cat: cat, stName: stName };
}
function httpJson(url, method, headers, body, ctype) {
  var o = { method: method.toLowerCase(), muteHttpExceptions: true, headers: headers };
  if (body !== undefined) { o.contentType = ctype || "application/json"; o.payload = JSON.stringify(body); }
  var r = UrlFetchApp.fetch(url, o), c = r.getResponseCode(), t = r.getContentText();
  if (c >= 300) {
    var m = t; try { var j = JSON.parse(t); m = j.message || (j.error && (j.error.message || j.error)) || j.errorMessage || t; } catch (e) { /* not JSON */ }
    if (c === 401 || c === 203) m = "invalid credentials";
    throw new Error(c + ": " + String(m).replace(/<[^>]+>/g, " ").slice(0, 300));
  }
  if (c === 203) throw new Error("invalid credentials");
  try { return t ? JSON.parse(t) : {}; } catch (e) { throw new Error("unexpected response (check the URL and credentials)"); }
}

/* ---------------- Azure DevOps Boards ----------------
 * Connection: organisation URL (https://dev.azure.com/<org>) + Personal Access Token (Work Items read & write). */
function azureHandle(req, who) {
  var acc = integAccess(req, who), P = PropertiesService.getScriptProperties(), pk = "azure:" + acc.wsId, conn;
  function az(method, path, body, ctype) {
    return httpJson(conn.org + path, method, { Authorization: "Basic " + Utilities.base64Encode(":" + conn.pat), Accept: "application/json" }, body, ctype);
  }
  if (req.kind === "azure-connect") {
    if (!acc.isOwner) throw new Error("only the workspace owner or an admin can connect Azure DevOps");
    var org = String(req.org || "").trim().replace(/\/+$/, "");
    var m = org.match(/^https:\/\/dev\.azure\.com\/([A-Za-z0-9._-]+)$/i) || org.match(/^https:\/\/([A-Za-z0-9-]+)\.visualstudio\.com$/i);
    if (!m) throw new Error("the organisation URL must look like https://dev.azure.com/your-org");
    conn = { org: org, pat: String(req.pat || "").trim() };
    if (!conn.pat) throw new Error("the Personal Access Token is required");
    var pr = az("GET", "/_apis/projects?api-version=7.1&$top=1");
    conn.by = who.email; conn.at = Date.now(); P.setProperty(pk, JSON.stringify(conn));
    return { ok: true, site: org, account: m[1], projects: pr.count };
  }
  if (req.kind === "azure-disconnect") { if (!acc.isOwner) throw new Error("not allowed"); P.deleteProperty(pk); return { ok: true }; }
  var raw = P.getProperty(pk); if (!raw) throw new Error("Azure DevOps is not connected for this workspace");
  conn = JSON.parse(raw);
  if (!acc.isEditor) throw new Error("not allowed");
  var stCache = {};
  function states(project, type) {
    var k = project + "|" + type; if (stCache[k]) return stCache[k];
    stCache[k] = (az("GET", "/" + encodeURIComponent(project) + "/_apis/wit/workitemtypes/" + encodeURIComponent(type) + "/states?api-version=7.1").value || []);
    return stCache[k];
  }
  var CAT = { Proposed: "new", InProgress: "indeterminate", Resolved: "indeterminate", Completed: "done", Removed: "removed" };
  if (req.kind === "azure-projects") {
    var ps = az("GET", "/_apis/projects?api-version=7.1&$top=200").value || [];
    return { ok: true, site: conn.org, projects: ps.map(function (x) { return { key: x.name, name: x.name }; }).sort(function (a, b) { return a.name.localeCompare(b.name); }) };
  }
  if (req.kind === "azure-import") {
    var project = String(req.project || "").trim(); if (!project) throw new Error("choose a project");
    var wiql = String(req.query || "").trim() || "SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project AND [System.State] <> 'Removed' ORDER BY [System.Id]";
    var q = az("POST", "/" + encodeURIComponent(project) + "/_apis/wit/wiql?api-version=7.1&$top=1000", { query: wiql });
    var ids = (q.workItems || []).map(function (w) { return w.id; }).slice(0, 1000), out = [];
    for (var i = 0; i < ids.length; i += 200) {
      var b = az("POST", "/" + encodeURIComponent(project) + "/_apis/wit/workitemsbatch?api-version=7.1", { ids: ids.slice(i, i + 200), $expand: "None", errorPolicy: "Omit" });
      (b.value || []).forEach(function (w) {
        if (!w || !w.fields) return;
        var f = w.fields, type = f["System.WorkItemType"] || "", st = f["System.State"] || "", cat = "new";
        states(f["System.TeamProject"] || project, type).forEach(function (s) { if (s.name === st) cat = CAT[s.category] || "new"; });
        if (cat === "removed") return;
        var a = f["System.AssignedTo"], d = function (v) { return v ? String(v).slice(0, 10) : null; };
        out.push({ key: "#" + w.id, ref: w.id, title: f["System.Title"] || ("#" + w.id), type: type, level: /^(epic|feature)$/i.test(type) ? 1 : 0,
          status: st, cat: cat, assignee: a ? (a.uniqueName || "") : "", assigneeName: a ? (a.displayName || "") : "",
          start: d(f["Microsoft.VSTS.Scheduling.StartDate"]), due: d(f["Microsoft.VSTS.Scheduling.TargetDate"] || f["Microsoft.VSTS.Scheduling.DueDate"] || f["Microsoft.VSTS.Scheduling.FinishDate"]),
          points: f["Microsoft.VSTS.Scheduling.StoryPoints"] != null ? f["Microsoft.VSTS.Scheduling.StoryPoints"] : (f["Microsoft.VSTS.Scheduling.Effort"] != null ? f["Microsoft.VSTS.Scheduling.Effort"] : null),
          parent: f["System.Parent"] ? "#" + f["System.Parent"] : null, project: f["System.TeamProject"] || project, wtype: type,
          url: conn.org + "/" + encodeURIComponent(f["System.TeamProject"] || project) + "/_workitems/edit/" + w.id });
      });
    }
    return { ok: true, site: conn.org, issues: out };
  }
  if (req.kind === "azure-push") {
    var x = integItem(req, acc, "azure"), it = x.item, id = Number(it.ext.ref || String(it.ext.key).replace("#", ""));
    var ops = [{ op: "add", path: "/fields/System.Title", value: it.title }];
    if (it.start) ops.push({ op: "add", path: "/fields/Microsoft.VSTS.Scheduling.StartDate", value: it.start + "T00:00:00Z" });
    if (it.end) ops.push({ op: "add", path: "/fields/Microsoft.VSTS.Scheduling.TargetDate", value: it.end + "T00:00:00Z" });
    var want = { todo: "Proposed", doing: "InProgress", done: "Completed" }[x.cat], pick = null;
    var sts = it.ext.project && it.ext.wtype ? states(it.ext.project, it.ext.wtype) : [];
    sts.forEach(function (s) { if (!pick && x.stName && s.name.toLowerCase() === x.stName.toLowerCase()) pick = s.name; });
    sts.forEach(function (s) { if (!pick && s.category === want) pick = s.name; });
    if (pick) ops.push({ op: "add", path: "/fields/System.State", value: pick });
    try { az("PATCH", "/_apis/wit/workitems/" + id + "?api-version=7.1", ops, "application/json-patch+json"); }
    catch (e) { // some processes have no StartDate/TargetDate on this type: retry with title + state only
      az("PATCH", "/_apis/wit/workitems/" + id + "?api-version=7.1", ops.filter(function (o) { return !/Scheduling/.test(o.path); }), "application/json-patch+json");
    }
    return { ok: true, moved: !!pick };
  }
  if (req.kind === "azure-create") {
    var ci = integNewItem(req, acc.tok, "azure"), S = get("planning/" + req.plan + "/data/settings/azure", acc.tok) || {}, project = S.project;
    if (!project) throw new Error("choose an Azure DevOps project in the import settings first");
    var names = (az("GET", "/" + encodeURIComponent(project) + "/_apis/wit/workitemtypes?api-version=7.1").value || []).map(function (x) { return x.name; });
    var cand = { initiative: ["Epic"], epic: ["Feature", "Epic"], phase: ["Feature", "Epic"], story: ["User Story", "Product Backlog Item", "Requirement", "Issue"], task: ["Task", "Issue"], bug: ["Bug", "Issue"], milestone: ["Task", "Issue"] }[ci.item.type] || ["Task", "Issue"];
    var wt = cand.filter(function (n) { return names.indexOf(n) >= 0; })[0] || names.filter(function (n) { return /task|issue/i.test(n); })[0];
    if (!wt) throw new Error("no suitable work item type in project " + project);
    var ops = [{ op: "add", path: "/fields/System.Title", value: ci.item.title }];
    if (ci.parentExt && ci.parentExt.ref) ops.push({ op: "add", path: "/relations/-", value: { rel: "System.LinkTypes.Hierarchy-Reverse", url: conn.org + "/_apis/wit/workItems/" + ci.parentExt.ref } });
    var dates = [];
    if (ci.item.start) dates.push({ op: "add", path: "/fields/Microsoft.VSTS.Scheduling.StartDate", value: ci.item.start + "T00:00:00Z" });
    if (ci.item.end) dates.push({ op: "add", path: "/fields/Microsoft.VSTS.Scheduling.TargetDate", value: ci.item.end + "T00:00:00Z" });
    var path = "/" + encodeURIComponent(project) + "/_apis/wit/workitems/$" + encodeURIComponent(wt) + "?api-version=7.1", w;
    try { w = az("POST", path, ops.concat(dates), "application/json-patch+json"); } catch (e) { w = az("POST", path, ops, "application/json-patch+json"); }
    return { ok: true, key: "#" + w.id, ref: w.id, project: project, wtype: wt, url: conn.org + "/" + encodeURIComponent(project) + "/_workitems/edit/" + w.id };
  }
  throw new Error("unknown action");
}

/* ---------------- Kanbanize / Businessmap ----------------
 * Connection: account URL (https://<account>.kanbanize.com or .businessmap.io) + API key (profile → API). */
function kbHandle(req, who) {
  var acc = integAccess(req, who), P = PropertiesService.getScriptProperties(), pk = "kanbanize:" + acc.wsId, conn;
  function kb(method, path, body) { return httpJson(conn.url + "/api/v2" + path, method, { apikey: conn.key, Accept: "application/json" }, body); }
  function arr(r) { var d = r && r.data; if (Array.isArray(d)) return d; if (d && Array.isArray(d.data)) return d.data; return []; }
  if (req.kind === "kanbanize-connect") {
    if (!acc.isOwner) throw new Error("only the workspace owner or an admin can connect Kanbanize");
    var u = String(req.url || "").trim().replace(/\/+$/, "").replace(/\/api\/v2$/, "").toLowerCase();
    if (/^[a-z0-9-]+$/.test(u)) u = "https://" + u + ".kanbanize.com";
    if (!/^https:\/\/[a-z0-9-]+\.(kanbanize\.com|businessmap\.io)$/.test(u)) throw new Error("the account URL must look like https://your-account.kanbanize.com");
    conn = { url: u, key: String(req.key || "").trim() };
    if (!conn.key) throw new Error("the API key is required");
    var md = {};
    try { md = (kb("GET", "/me") || {}).data || {}; } catch (e) { if (/credentials|401|403/.test(e.message)) throw e; kb("GET", "/boards?fields=board_id"); }
    conn.by = who.email; conn.at = Date.now(); P.setProperty(pk, JSON.stringify(conn));
    return { ok: true, site: u, account: md.realname || md.username || md.email || u.replace("https://", "") };
  }
  if (req.kind === "kanbanize-disconnect") { if (!acc.isOwner) throw new Error("not allowed"); P.deleteProperty(pk); return { ok: true }; }
  var raw = P.getProperty(pk); if (!raw) throw new Error("Kanbanize is not connected for this workspace");
  conn = JSON.parse(raw);
  if (!acc.isEditor) throw new Error("not allowed");
  var SEC = { 1: "new", 2: "new", 3: "indeterminate", 4: "done", 5: "done" };
  if (req.kind === "kanbanize-projects") {
    var bs = arr(kb("GET", "/boards?is_archived=0&fields=board_id,name"));
    return { ok: true, site: conn.url, projects: bs.map(function (b) { return { key: String(b.board_id), name: b.name }; }) };
  }
  if (req.kind === "kanbanize-import") {
    var board = String(req.project || "").replace(/\D/g, ""); if (!board) throw new Error("choose a board");
    var cols = {}, users = {}, types = {};
    arr(kb("GET", "/boards/" + board + "/columns")).forEach(function (c) { cols[c.column_id] = c; });
    try { arr(kb("GET", "/users?fields=user_id,email,realname,username")).forEach(function (x) { users[x.user_id] = x; }); } catch (e) { /* user list may need admin rights */ }
    try { arr(kb("GET", "/cardTypes")).forEach(function (x) { types[x.type_id] = x.name; }); } catch (e) { /* optional */ }
    var out = [], page = 1, pages = 1;
    do {
      var r = kb("GET", "/cards?board_ids=" + board + "&per_page=200&page=" + page);
      arr(r).forEach(function (c) {
        var col = cols[c.column_id] || {}, sec = c.section || col.section, cat = SEC[sec] || "new";
        if (sec === 5) return; // archive
        var o = users[c.owner_user_id] || {}, tn = types[c.type_id] || "";
        out.push({ key: (c.custom_id ? String(c.custom_id) : "KB-" + c.card_id), ref: c.card_id, title: c.title || ("#" + c.card_id), type: tn, level: /initiative|epic/i.test(tn) ? 1 : 0,
          status: col.name || "", cat: cat, assignee: o.email || "", assigneeName: o.realname || o.username || "",
          start: c.planned_start_date ? String(c.planned_start_date).slice(0, 10) : null, due: c.deadline ? String(c.deadline).slice(0, 10) : (c.planned_end_date ? String(c.planned_end_date).slice(0, 10) : null),
          points: c.size != null ? c.size : null, parent: null, board: Number(board), workflow: c.workflow_id || col.workflow_id || null,
          url: conn.url + "/ctrl_board/" + board + "/cards/" + c.card_id + "/details/" });
      });
      var pg = r && r.data && r.data.pagination; pages = pg ? (pg.all_pages || 1) : 1; page++;
    } while (page <= pages && page <= 10);
    return { ok: true, site: conn.url, issues: out };
  }
  if (req.kind === "kanbanize-push") {
    var x = integItem(req, acc, "kanbanize"), it = x.item, body = { title: it.title };
    if (it.end) body.deadline = it.end;
    var want = { todo: [2, 1], doing: [3], done: [4] }[x.cat] || [2, 1], pick = null;
    if (it.ext.board) {
      var cs = arr(kb("GET", "/boards/" + it.ext.board + "/columns")).filter(function (c) { return !it.ext.workflow || c.workflow_id === it.ext.workflow; });
      cs.forEach(function (c) { if (!pick && x.stName && String(c.name).toLowerCase() === x.stName.toLowerCase()) pick = c; });
      want.forEach(function (s) { cs.forEach(function (c) { if (!pick && c.section === s && !c.parent_column_id) pick = c; }); });
      if (pick) body.column_id = pick.column_id;
    }
    kb("PATCH", "/cards/" + Number(it.ext.ref), body);
    return { ok: true, moved: !!pick };
  }
  if (req.kind === "kanbanize-create") {
    var ci = integNewItem(req, acc.tok, "kanbanize"), S = get("planning/" + req.plan + "/data/settings/kanbanize", acc.tok) || {};
    var b = String(S.project || "").replace(/\D/g, ""); if (!b) throw new Error("choose a Kanbanize board in the import settings first");
    var sts2 = get("planning/" + req.plan + "/data/settings/statuses", acc.tok) || [], cat2 = "todo";
    sts2.forEach(function (x) { if (x.id === ci.item.status) cat2 = x.cat; });
    var cols = arr(kb("GET", "/boards/" + b + "/columns")).filter(function (c) { return !c.parent_column_id; });
    var secs = { todo: [2, 1], doing: [3], done: [4] }[cat2] || [2, 1], col = null;
    secs.forEach(function (sc) { cols.forEach(function (c) { if (!col && c.section === sc) col = c; }); });
    col = col || cols[0]; if (!col) throw new Error("the board has no columns");
    var lanes = arr(kb("GET", "/boards/" + b + "/lanes")).filter(function (l) { return !l.workflow_id || l.workflow_id === col.workflow_id; });
    var lane = lanes.filter(function (l) { return !l.parent_lane_id; })[0] || lanes[0]; if (!lane) throw new Error("the board has no lanes");
    var body2 = { column_id: col.column_id, lane_id: lane.lane_id, title: ci.item.title };
    if (ci.item.end) body2.deadline = ci.item.end;
    var r2 = kb("POST", "/cards", body2), d2 = r2 && r2.data, card = Array.isArray(d2) ? d2[0] : d2;
    if (!card || !card.card_id) throw new Error("Kanbanize did not return the new card");
    return { ok: true, key: card.custom_id ? String(card.custom_id) : "KB-" + card.card_id, ref: card.card_id, board: Number(b), workflow: col.workflow_id || null, url: conn.url + "/ctrl_board/" + b + "/cards/" + card.card_id + "/details/" };
  }
  throw new Error("unknown action");
}

/* ---------------- Planning alerts: milestones, key activities and delays ----------------
 * Settings per planning in planning/<id>/data/settings/notify:
 *   { enabled, before:[7,3,1], scope:{milestones,key,all}, overdue:"daily"|"every3"|"weekly"|"off", to:{assignee,owner,watchers:[emails]} }
 * Items flagged as key activity have prio:true. Sent by dailyDigest() (time trigger) or on demand ("digest"). */
function dayStr(d) { return Utilities.formatDate(d, "Europe/Lisbon", "yyyy-MM-dd"); }
function dayDiff(a, b) { return Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 864e5); }
function digestCompute(planId, P, W, today, test) {
  var info = P.info || {}, data = P.data || {}, cfg = (data.settings || {}).notify, planOn = !!(cfg && cfg.enabled);
  cfg = cfg || {};
  var sts = (data.settings || {}).statuses || [], items = data.items || {};
  var cat = function (id) { for (var i = 0; i < sts.length; i++) if (sts[i].id === id) return sts[i].cat; return "todo"; };
  var before = (cfg.before || [7, 1]).map(Number), maxB = Math.max.apply(null, before.concat([0]));
  var sc = cfg.scope || { milestones: true, key: true }, to = cfg.to || { assignee: true, owner: true }, od = cfg.overdue || "daily";
  var members = W.members || {}, winfo = W.info || {};
  var memberEmail = function (e) { if (!e) return null; var m = members[key(e)]; if (m && (!m.expires || m.expires > Date.now())) return m.email; if (winfo.ownerEmail && winfo.ownerEmail.toLowerCase() === String(e).toLowerCase()) return winfo.ownerEmail; if (info.createdBy && info.createdBy.toLowerCase() === String(e).toLowerCase()) return info.createdBy; return null; };
  var owner = winfo.ownerEmail || info.createdBy || null, per = {};
  /* long impediments: an open block (no "until") for more than blockedDays (default 7) → on day N and every 7 days after; on by default */
  var bd = cfg.blockedDays == null ? 7 : Number(cfg.blockedDays), BTN = { internal: "Dependência interna", external: "Dependência externa", team: "Outra equipe / área", approval: "Aprovação / decisão", info: "Falta de informação", environment: "Ambiente / infraestrutura", technical: "Problema técnico", resource: "Pessoa indisponível", other: "Outro" };
  if (bd > 0) Object.keys(items).forEach(function (k) {
    var it = items[k]; if (!it || cat(it.status) === "done") return;
    var bl = it.blocks || {}, open = null;
    Object.keys(bl).forEach(function (b) { if (bl[b] && bl[b].since && !bl[b].until && (!open || bl[b].since < open.since)) open = bl[b]; });
    if (!open) return;
    var days = Math.floor((Date.now() - open.since) / 864e5);
    if (days < bd || (!test && (days - bd) % 7 !== 0)) return;
    var deps = Object.keys(open.deps || {}).map(function (x) { return (items[x] || {}).key || (items[x] || {}).title || ""; }).filter(String).join(", ");
    var row = { key: it.key, title: it.title, type: it.type, end: it.end, d: -days, kind: "blocked", prio: !!it.prio, assignee: it.assignee || "", btype: BTN[open.type] || open.type || "", bdesc: open.desc || "", bdeps: deps || open.party || "" };
    var put = function (e) { if (!e) return; e = e.toLowerCase(); var l = per[e] = per[e] || []; if (!l.some(function (x) { return x.kind === "blocked" && x.key === row.key && x.title === row.title; })) l.push(row); };
    [it.assignee, open.owner, open.by, owner].concat(Object.keys(it.watch || {}).map(function (w) { return (it.watch[w] || {}).email; })).forEach(function (e) { put(memberEmail(e) || (e && e === owner ? owner : null)); });
  });
  Object.keys(items).forEach(function (k) {
    var it = items[k]; if (!it.end || cat(it.status) === "done") return;
    var d = dayDiff(it.end, today), send = false, kind = null;
    var row = { key: it.key, title: it.title, type: it.type, end: it.end, start: it.start, d: d, kind: d < 0 ? "late" : d === 0 ? "today" : "soon", prio: !!it.prio, assignee: it.assignee || "" };
    var put = function (e) { if (!e) return; e = e.toLowerCase(); var l = per[e] = per[e] || []; if (!l.some(function (x) { return x.key === row.key && x.title === row.title; })) l.push(row); };
    // per-card followers (alerts configured on the card itself)
    Object.keys(it.watch || {}).forEach(function (wk) {
      var w = it.watch[wk] || {}, b = (w.before || []).map(Number), ok = false;
      if (d < 0) ok = !!w.late; else ok = test ? (b.length > 0 && d <= Math.max.apply(null, b)) : b.indexOf(d) >= 0;
      if (ok) put(memberEmail(w.email));
    });
    if (!planOn) return;
    var inScope = sc.all || (sc.milestones && it.type === "milestone") || (sc.key && it.prio);
    if (!inScope) return;
    if (d < 0) { var late = -d; kind = "late"; send = test || od === "daily" || (od === "every3" && (late === 1 || late % 3 === 1)) || (od === "weekly" && (late === 1 || late % 7 === 1)); }
    else if (d === 0) { kind = "today"; send = true; }
    else { kind = "soon"; send = test ? d <= maxB : before.indexOf(d) >= 0; }
    if (!send) return;
    var rc = [];
    if (to.assignee !== false && it.assignee) rc.push(memberEmail(it.assignee));
    if (to.owner && owner) rc.push(memberEmail(owner) || owner);
    (to.watchers || []).forEach(function (w) { rc.push(memberEmail(w)); });
    rc.filter(Boolean).forEach(put);
  });
  return per;
}
function digestSend(planId, P, W, per, brand, lang) {
  var info = P.info || {}, pt = lang !== "en", link = CFG.site + "planning/?id=" + encodeURIComponent(planId), sent = [];
  var members = W.members || {}, nameOf = function (e) { var m = members[key(e)]; return (m && m.name) || String(e).split("@")[0]; };
  var fd = function (s) { return s ? s.split("-").reverse().join("/") : "–"; };
  Object.keys(per).slice(0, CFG.maxPerCall).forEach(function (to) {
    var list = per[to].sort(function (a, b) { return a.d - b.d; });
    var blk = list.filter(function (x) { return x.kind === "blocked"; }), late = list.filter(function (x) { return x.kind === "late"; }), tod = list.filter(function (x) { return x.kind === "today"; }), soon = list.filter(function (x) { return x.kind === "soon"; });
    var row = function (x) {
      var lbl = x.kind === "late" ? (pt ? (-x.d) + " dia(s) de atraso" : (-x.d) + " day(s) late") : x.kind === "today" ? (pt ? "vence hoje" : "due today") : (pt ? "em " + x.d + " dia(s)" : "in " + x.d + " day(s)");
      var col = x.kind === "late" ? "#e5484d" : x.kind === "today" ? "#c27c00" : "#2f80ed";
      return '<tr style="border-top:1px solid #e3e7ef"><td style="padding:8px">' + (x.type === "milestone" ? "◆ " : x.prio ? "★ " : "") + "<b>" + esc(x.key || "") + "</b> " + esc(x.title) + '</td><td style="padding:8px">' + (x.assignee ? esc(nameOf(x.assignee)) : "–") + '</td><td style="padding:8px">' + fd(x.end) + '</td><td style="padding:8px;color:' + col + ';font-weight:bold">' + lbl + "</td></tr>";
    };
    var brow = function (x) { return '<tr style="border-top:1px solid #e3e7ef"><td style="padding:8px"><b>' + esc(x.key || "") + "</b> " + esc(x.title) + '<br><span style="color:#5c6b80;font-size:13px">' + esc(x.btype) + (x.bdesc ? " – " + esc(x.bdesc) : "") + (x.bdeps ? " · " + (pt ? "depende de: " : "depends on: ") + esc(x.bdeps) : "") + '</span></td><td style="padding:8px">' + (x.assignee ? esc(nameOf(x.assignee)) : "–") + '</td><td style="padding:8px;color:#e5484d;font-weight:bold;white-space:nowrap">' + (pt ? "bloqueado há " + (-x.d) + " dias" : "blocked for " + (-x.d) + " days") + "</td></tr>"; };
    var bsec = blk.length ? '<h3 style="margin:16px 0 4px;font-size:15px">' + (pt ? "Impedimentos há mais de " : "Blocked for more than ") + Math.min.apply(null, blk.map(function (x) { return -x.d; })) + (pt ? " dias" : " days") + '</h3><table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="background:#fdeeee;text-align:left"><th style="padding:8px">Item</th><th style="padding:8px">' + (pt ? "Responsável" : "Owner") + '</th><th style="padding:8px"></th></tr>' + blk.map(brow).join("") + "</table>" : "";
    var sec = function (title, arr) { return arr.length ? '<h3 style="margin:16px 0 4px;font-size:15px">' + title + '</h3><table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="background:#f3f5f9;text-align:left"><th style="padding:8px">Item</th><th style="padding:8px">' + (pt ? "Responsável" : "Owner") + '</th><th style="padding:8px">' + (pt ? "Prazo" : "Due") + '</th><th style="padding:8px"></th></tr>' + arr.map(row).join("") + "</table>" : ""; };
    var html = '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:640px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
      '<div style="background:#0e1a33;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">' + esc(brand) + " · " + (pt ? "Alertas do planejamento" : "Planning alerts") + '</div><div style="padding:20px 24px;color:#1d2433;font-size:15px;line-height:1.55">' +
      "<p>" + (pt ? "Olá " : "Hi ") + esc(nameOf(to).split(" ")[0]) + ",</p><p>" + (pt ? "Resumo dos prazos e impedimentos que você acompanha no planejamento <b>“" : "Deadlines and impediments you follow in the planning <b>“") + esc(info.title || planId) + "”</b>:</p>" +
      bsec + sec(pt ? "Em atraso" : "Overdue", late) + sec(pt ? "Vencem hoje" : "Due today", tod) + sec(pt ? "Próximos prazos" : "Coming up", soon) +
      '<p style="text-align:center;margin:22px 0"><a href="' + link + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px;display:inline-block">' + (pt ? "Abrir o planejamento" : "Open the planning") + " →</a></p></div>" +
      brandSig(brand, pt) + '<div style="padding:12px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">' + (pt ? "Alerta automático configurado no planejamento (menu Alertas por e-mail) ou no próprio card (Alertas deste card) · " : "Automatic alert set up in the planning (E-mail alerts) or on the card itself (Alerts for this card) · ") + esc(brand) + " · " + CFG.company + "</div></div></div>";
    var subj = (blk.length ? (pt ? "⛔ " + blk.length + " bloqueado(s) · " : "⛔ " + blk.length + " blocked · ") : "") + (late.length ? (pt ? "⚠ " + late.length + " em atraso · " : "⚠ " + late.length + " overdue · ") : "") + (pt ? "Alertas: " : "Alerts: ") + (info.title || planId);
    var text = html.replace(/<\/tr>|<\/p>|<\/h3>|<br>|<\/div>/g, "\n").replace(/<\/td>|<\/th>/g, "  ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo;
    MailApp.sendEmail(to, subj, text, opt); sent.push(to);
  });
  return sent;
}
function digestManual(req, who, brand) {
  var acc = integAccess(req, who); if (!acc.isEditor) throw new Error("not allowed");
  var P = { info: get("planning/" + req.plan + "/info", acc.tok), data: get("planning/" + req.plan + "/data", acc.tok) };
  var W = { info: get("workspaces/" + acc.wsId + "/info", acc.tok), members: get("workspaces/" + acc.wsId + "/members", acc.tok) };
  var per = digestCompute(req.plan, P, W, dayStr(new Date()), true);
  if (!Object.keys(per).length) return { ok: true, sent: [], empty: true };
  return { ok: true, sent: digestSend(req.plan, P, W, per, brand, req.lang), quota: MailApp.getRemainingDailyQuota() };
}
/* Daily automatic run. Needs: this account with "Firebase Realtime Database Viewer" on the Firebase project,
 * and the scopes in appsscript.json (firebase.database + userinfo.email). Install once with installDaily(). */
function adminGet(path) {
  var r = UrlFetchApp.fetch(CFG.db + "/" + path + ".json?access_token=" + encodeURIComponent(ScriptApp.getOAuthToken()), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error("database read failed (" + r.getResponseCode() + "): " + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText());
}
function dailyDigest() {
  var today = dayStr(new Date()), plans = adminGet("planning") || {}, wsCache = {}, total = 0;
  Object.keys(plans).forEach(function (pid) {
    var P = plans[pid]; if (!P || !P.info || !P.data) return;
    var hasWatch = Object.keys(P.data.items || {}).some(function (k) { var w = (P.data.items[k] || {}).watch; return w && Object.keys(w).length; });
    var hasBlock = Object.keys(P.data.items || {}).some(function (k) { var b = (P.data.items[k] || {}).blocks || {}; return Object.keys(b).some(function (x) { return b[x] && b[x].since && !b[x].until; }); });
    if (!((P.data.settings || {}).notify || {}).enabled && !hasWatch && !hasBlock) return;
    var ws = P.info.ws; if (!wsCache[ws]) wsCache[ws] = adminGet("workspaces/" + ws) || {};
    var per = digestCompute(pid, P, wsCache[ws], today, false);
    if (Object.keys(per).length && MailApp.getRemainingDailyQuota() > Object.keys(per).length) total += digestSend(pid, P, wsCache[ws], per, CFG.brand, "pt").length;
  });
  try { total += sstDaily(); } catch (e) { console.log("sst daily: " + e); }
  console.log("daily digest: " + total + " e-mails");
  return total;
}
function installDaily() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "dailyDigest") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("dailyDigest").timeBased().everyDays(1).atHour(8).inTimezone("Europe/Lisbon").create();
  return dailyDigest();
}

function testRead() { var p = adminGet("planning") || {}; Logger.log("planning ok: " + Object.keys(p).length); return Object.keys(p).length; }


/* ---------------- ITSM module (ITIL 4 and ITIL 5): service-centre e-mails ----------------
 * Kinds sent by the site: itsm-opened, itsm-assigned, itsm-comment, itsm-resolved, itsm-escalated, itsm-major, itsm-change-approval.
 * SLA at risk / breached: time trigger itsmSlaCheck (every 15 min) – install once with installItsmSla().
 * Security: the caller's own token must be able to read the record (agent of the central, or the requester of that ticket);
 * recipients are always people of the central (home workspace, invited members or connected workspaces); content is built here.
 * Daily cap per central (settings.mailCap, default 40) protects the ~100/day account quota. Every e-mail ends with brandSig(). */
var ITSM_KINDS = { "itsm-opened": 1, "itsm-assigned": 1, "itsm-comment": 1, "itsm-resolved": 1, "itsm-escalated": 1, "itsm-major": 1, "itsm-change-approval": 1 };
var ITSM_ST = {
  incident: { "new": "Novo", doing: "Em atendimento", waiting: "Aguardando cliente", resolved: "Resolvido", closed: "Fechado", cancelled: "Cancelado" },
  request: { "new": "Nova", approval: "Aguardando aprovação", doing: "Em cumprimento", waiting: "Aguardando cliente", resolved: "Concluída", closed: "Fechada", rejected: "Rejeitada", cancelled: "Cancelada" },
  change: { draft: "Rascunho", assess: "Em avaliação", approved: "Aprovada", scheduled: "Agendada", implemented: "Implementada", failed: "Falhou / retornada", reviewed: "Revisada", closed: "Fechada", rejected: "Rejeitada", cancelled: "Cancelada" },
  problem: { "new": "Novo", analysis: "Em análise", known: "Erro conhecido", resolved: "Resolvido", closed: "Fechado", cancelled: "Cancelado" },
  task: { todo: "A fazer", doing: "Em andamento", done: "Concluída" },
  improvement: { identified: "Identificada", assessed: "Avaliada", approved: "Aprovada", doing: "Em execução", done: "Concluída", discarded: "Descartada" }
};
function itsmPeople(info, ws) {
  var out = {}, now = Date.now(), wm = (ws && ws.members) || {}, im = info.members || {}, own = ws && ws.info && ws.info.owner;
  Object.keys(wm).forEach(function (k) { var m = wm[k]; if (m && m.email && (!m.expires || m.expires > now)) out[k] = { email: m.email, name: m.name || m.email.split("@")[0], agent: m.role === "editor", mgr: false }; });
  if (own) out[own] = Object.assign(out[own] || { email: (ws.info.ownerEmail || own.replace(/,/g, ".")), name: (ws.info.ownerName || own.replace(/,/g, ".").split("@")[0]) }, { agent: true, mgr: true });
  Object.keys(im).forEach(function (k) { var m = im[k]; if (!m || !m.email || (m.expires && m.expires < now)) return; var p = out[k] || (out[k] = { email: m.email, name: m.name || m.email.split("@")[0] }); if (m.role === "agent" || m.role === "manager") p.agent = true; if (m.role === "manager") p.mgr = true; });
  if (info.owner) { var oe = String(info.createdBy || info.owner.replace(/,/g, ".")).toLowerCase(); out[info.owner] = Object.assign(out[info.owner] || { email: oe, name: oe.split("@")[0] }, { agent: true, mgr: true }); } // the centre's owner always counts, even when not listed as a workspace member
  return out;
}
function itsmCap(id, settings, n) {
  var P = PropertiesService.getScriptProperties(), k = "itsmcap:" + id + ":" + dayStr(new Date()), used = Number(P.getProperty(k) || 0), cap = Number((settings || {}).mailCap) || 40;
  if (used + n > cap) return false; P.setProperty(k, String(used + n)); return true;
}
function itsmMail(brand, to, subject, title, introHtml, rec, link, extraHtml) {
  var st = (ITSM_ST[rec.kind] || {})[rec.status] || rec.status || "";
  var html = '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:620px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
    '<div style="background:#0e1a33;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">' + esc(brand) + ' · ' + esc(title) + '</div><div style="padding:22px 24px;color:#1d2433;font-size:15px;line-height:1.55">' +
    "<p>Olá, " + esc(String(to.name || to.email).split(" ")[0]) + "!</p><p>" + introHtml + "</p>" +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0;background:#f7f8fb;border-radius:10px"><tr><td style="padding:10px 12px"><b>' + esc(rec.key || "") + "</b> " + esc(rec.title || "") +
    '<br><span style="color:#5b6478">Status: ' + esc(st) + (rec.priority ? " · Prioridade " + esc(rec.priority) : "") + "</span></td></tr></table>" + (extraHtml || "") +
    '<p style="text-align:center;margin:20px 0"><a href="' + link + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px;display:inline-block">Abrir o chamado</a></p></div>' +
    brandSig(brand, true) + '<div style="padding:12px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">Notificação automática da central de serviços · ' + esc(brand) + " · " + CFG.company + "</div></div></div>";
  var text = html.replace(/<\/tr>|<\/p>|<br>|<\/div>/g, "\n").replace(/<\/td>|<\/th>/g, "  ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo;
  MailApp.sendEmail(to.email, subject, text, opt);
}
function itsmNotify(req, who, brand) {
  var tok = req.idToken, id = String(req.itsm || ""), rid = String(req.rec || "");
  if (!ITSM_KINDS[req.kind]) throw new Error("unknown e-mail type");
  if (!/^[A-Za-z0-9_-]{1,90}$/.test(id) || !/^[A-Za-z0-9_-]{1,40}$/.test(rid)) throw new Error("bad record");
  var rec = get("itsm/" + id + "/data/records/" + rid, tok); // proves the caller may see this record
  if (!rec) throw new Error("not allowed");
  var info = adminGet("itsm/" + id + "/info") || {}, settings = adminGet("itsm/" + id + "/data/settings") || {};
  if (settings.emails === false) return { ok: true, sent: [], off: true };
  var ws = adminGet("workspaces/" + info.ws) || {}, ppl = itsmPeople(info, ws), meK = key(who.email);
  var caller = ppl[meK] || { name: who.displayName || String(who.email).split("@")[0] };
  if (!ppl[meK] && !(get("admins/" + meK, tok) === true)) throw new Error("not allowed");
  var link = CFG.site + "itsm/?id=" + encodeURIComponent(id) + "&rec=" + encodeURIComponent(rid);
  var reqK = rec.requester && rec.requester.k, group = ((settings.groups || {})[rec.group]) || {};
  var to = {}, add = function (k) { if (k && ppl[k] && k !== meK) to[k] = ppl[k]; };
  var groupAgents = function () { var g = Object.keys(group.members || {}).filter(function (k) { return ppl[k] && ppl[k].agent; }); if (!g.length) g = Object.keys(ppl).filter(function (k) { return ppl[k].mgr; }); return g; };
  var managers = function () { return Object.keys(ppl).filter(function (k) { return ppl[k].mgr; }); };
  var subject = "", intro = "", extra = "", title = "Central de serviços";
  var lastComment = function () { var c = adminGet("itsm/" + id + "/data/comments/" + rid) || {}; var ks = Object.keys(c).sort(function (a, b) { return (c[a].t || 0) - (c[b].t || 0); }); return ks.length ? c[ks[ks.length - 1]] : null; };
  if (req.kind === "itsm-opened") {
    add(reqK); groupAgents().forEach(add);
    subject = "Chamado registrado: " + rec.key + " · " + rec.title;
    intro = "O chamado <b>" + esc(rec.key) + "</b> foi registrado na central <b>“" + esc(info.title) + "”</b>.";
  } else if (req.kind === "itsm-assigned") {
    var ak = key(rec.assignee || ""); if (key(req.to || "") !== ak) throw new Error("not the assignee");
    add(ak); subject = "Atribuído a você: " + rec.key + " · " + rec.title;
    intro = esc(caller.name) + " atribuiu a você um registro da central <b>“" + esc(info.title) + "”</b>.";
  } else if (req.kind === "itsm-comment") {
    var c = lastComment();
    if (meK === reqK) { if (rec.assignee) add(key(rec.assignee)); else groupAgents().forEach(add); } else add(reqK);
    subject = "Nova mensagem em " + rec.key + " · " + rec.title;
    intro = esc(caller.name) + " escreveu no chamado:";
    if (c) extra = '<blockquote style="margin:8px 0;padding:8px 12px;border-left:3px solid #2cc4b3;background:#f7fcfb">' + esc(String(c.text || "").slice(0, 1500)).replace(/\n/g, "<br>") + "</blockquote>";
  } else if (req.kind === "itsm-resolved") {
    add(reqK); subject = "Resolvido: " + rec.key + " · " + rec.title;
    intro = "Seu chamado foi resolvido. Confira a solução e confirme no link abaixo (ou reabra se ainda não funcionar).";
    if (rec.resolution) extra = '<p style="background:#e8f6ee;border-radius:10px;padding:10px 12px"><b>Solução:</b> ' + esc(rec.resolution) + "</p>";
  } else if (req.kind === "itsm-escalated") {
    if (group.lead) add(key(group.lead)); managers().forEach(add);
    subject = "Escalonamento " + (req.mode === "functional" ? "funcional" : "hierárquico") + ": " + rec.key + " · " + rec.title;
    intro = esc(caller.name) + " escalonou este registro" + (rec.escalated && rec.escalated.why ? ": “" + esc(rec.escalated.why) + "”" : ".");
  } else if (req.kind === "itsm-major") {
    managers().forEach(add); groupAgents().forEach(add); if (req.update) add(reqK);
    var cm = rec.comms || {}, ck = Object.keys(cm).sort(function (a, b) { return (cm[a].t || 0) - (cm[b].t || 0); }), last = ck.length ? cm[ck[ck.length - 1]] : null;
    subject = (req.update ? "Atualização – incidente grave: " : "Incidente grave: ") + rec.key + " · " + rec.title; title = "Incidente grave";
    intro = req.update ? "Nova atualização do incidente grave:" : esc(caller.name) + " declarou um <b>incidente grave</b>.";
    if (req.update && last) extra = '<p style="background:#fff4f4;border-radius:10px;padding:10px 12px">' + esc(String(last.text || "").slice(0, 2000)).replace(/\n/g, "<br>") + "</p>";
  } else if (req.kind === "itsm-change-approval") {
    Object.keys(rec.approvers || {}).forEach(function (k) { if (!(rec.approvals || {})[k]) add(k); });
    subject = "Aprovação pendente: " + rec.key + " · " + rec.title; title = rec.kind === "change" ? "Habilitação de mudança" : "Aprovação";
    intro = "Sua aprovação é necessária para " + (rec.kind === "change" ? "a mudança" : "a requisição") + " abaixo." + (rec.risk && rec.risk.level ? " Risco: <b>" + ({ low: "baixo", medium: "médio", high: "alto" }[rec.risk.level] || "") + "</b>." : "") + (rec.window && rec.window.start ? " Janela: " + Utilities.formatDate(new Date(rec.window.start), "America/Sao_Paulo", "dd/MM HH:mm") + "." : "");
  }
  var list = Object.keys(to).slice(0, CFG.maxPerCall);
  if (!list.length) return { ok: true, sent: [] };
  if (!itsmCap(id, settings, list.length)) return { ok: false, error: "limite diário de e-mails desta central atingido" };
  list.forEach(function (k) { itsmMail(brand, to[k], subject, title, intro, rec, link, extra); });
  return { ok: true, sent: list.map(function (k) { return to[k].email; }), quota: MailApp.getRemainingDailyQuota() };
}
/* SLA clock (same rules as assets/js/itsm-core.js: business hours, pause in "waiting") */
function itsmBiz(a, b, c) {
  c = c || {}; if (!(b > a)) return 0; if (c.mode !== "business") return (b - a) / 60000;
  var off = (c.tz == null ? -180 : c.tz) * 60000, hm = function (x) { var p = String(x || "0:0").split(":"); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); };
  var s = hm(c.start || "08:00"), e = hm(c.end || "18:00"), days = c.days || [1, 2, 3, 4, 5], total = 0;
  for (var day = Math.floor((a + off) / 864e5) * 864e5, g = 0; day < b + off && g < 4000; day += 864e5, g++) {
    if (days.indexOf(new Date(day).getUTCDay()) < 0) continue;
    var x0 = Math.max(day + s * 60000, a + off), x1 = Math.min(day + e * 60000, b + off); if (x1 > x0) total += (x1 - x0) / 60000;
  }
  return total;
}
function itsmSlaCheck() {
  var all = adminGet("itsm") || {}, now = Date.now(), P = PropertiesService.getScriptProperties(), total = 0;
  Object.keys(all).forEach(function (id) {
    var C = all[id] || {}, info = C.info || {}, D = C.data || {}, settings = D.settings || {};
    if (settings.emails === false || !D.records) return;
    var ws = null, ppl = null, cal0 = settings.calendar || {};
    Object.keys(D.records).forEach(function (rid) {
      var r = D.records[rid], s = r && r.sla;
      if (!s || !s.start || !s.res || s.stopAt || (r.kind !== "incident" && r.kind !== "request" && r.kind !== "security")) return;
      var cal = ((D.areas || {})[r.area] || {}).calendar || cal0;
      var paused = (Number(s.pausedMs) || 0) + (s.pausedAt ? itsmBiz(s.pausedAt, now, cal) : 0);
      if (s.pausedAt) return; // clock stopped while waiting for the customer
      var pct = (itsmBiz(s.start, now, cal) - paused) / s.res, level = pct >= 1 ? "breach" : pct >= 0.75 ? "risk" : "";
      if (!level) return;
      var pk = "itsmsla:" + id + ":" + rid + ":" + level; if (P.getProperty(pk)) return;
      if (!ws) { ws = adminGet("workspaces/" + info.ws) || {}; ppl = itsmPeople(info, ws); }
      var group = (settings.groups || {})[r.group] || {}, to = {};
      var add = function (k) { if (k && ppl[k]) to[k] = ppl[k]; };
      if (r.assignee) add(key(r.assignee)); else Object.keys(group.members || {}).forEach(add);
      if (level === "breach") { if (group.lead) add(key(group.lead)); Object.keys(ppl).forEach(function (k) { if (ppl[k].mgr) add(k); }); }
      var list = Object.keys(to).slice(0, 10); if (!list.length) return;
      if (MailApp.getRemainingDailyQuota() <= list.length + 5 || !itsmCap(id, settings, list.length)) return;
      var link = CFG.site + "itsm/?id=" + encodeURIComponent(id) + "&rec=" + encodeURIComponent(rid);
      list.forEach(function (k) {
        itsmMail(CFG.brand, to[k], (level === "breach" ? "SLA violado: " : "SLA em risco: ") + r.key + " · " + r.title, "Nível de serviço",
          level === "breach" ? "O prazo de resolução deste chamado foi <b>ultrapassado</b>. Verifique o atendimento e, se preciso, escalone." : "Este chamado já consumiu <b>" + Math.round(pct * 100) + "%</b> do prazo de resolução.", r, link, "");
      });
      P.setProperty(pk, String(now)); total += list.length;
    });
  });
  console.log("itsm sla: " + total + " e-mails");
  return total;
}
function installItsmSla() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "itsmSlaCheck") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("itsmSlaCheck").timeBased().everyMinutes(15).create();
  return itsmSlaCheck();
}

/* ---------------- ITSM: incidents by e-mail (Gmail of the platform account) ----------------
 * Each central (and each area) has an address on this account: digitalagiletechnology+itsm_<central>[_<area>]@gmail.com
 * Companies on Office 365 redirect their support mailbox to it with a mail-flow rule.
 * itsmMailIn (time trigger, every 5 min – install once with installItsmMailIn) reads new messages to those addresses and:
 *  - "[INC-0001]" in the subject and a sender who is the requester or an agent  -> comment on that record;
 *  - otherwise -> new record (area SOC: security incident; else incident), SLA from the central's tables, confirmation to the sender.
 * Who may open: settings.mailIn.accept = members (default) | domains | any. Loops are blocked (auto-replies, bulk, own address).
 * Writes go to the database with this account's OAuth token, so the account needs a role that can write the Realtime Database. */
var ITSM_ADDR = /digitalagiletechnology\+itsm_([a-z0-9-]{3,90}?)(?:_([a-z0-9]{1,30}))?@gmail\.com/i;
function adminWrite(method, path, body, headers) {
  var o = { method: method, muteHttpExceptions: true, contentType: "application/json", headers: headers || {} };
  if (body !== undefined) o.payload = JSON.stringify(body);
  var r = UrlFetchApp.fetch(CFG.db + "/" + path + ".json?access_token=" + encodeURIComponent(ScriptApp.getOAuthToken()), o);
  return r;
}
function adminPatch(path, obj) {
  var r = adminWrite("patch", path, obj);
  if (r.getResponseCode() !== 200) throw new Error("database write failed (" + r.getResponseCode() + "): " + r.getContentText().slice(0, 200));
}
function itsmNextKey(id, pre) { // counter with optimistic locking (ETag), same counter as the site
  for (var i = 0; i < 6; i++) {
    var path = "itsm/" + id + "/data/counters/" + pre;
    var g = UrlFetchApp.fetch(CFG.db + "/" + path + ".json?access_token=" + encodeURIComponent(ScriptApp.getOAuthToken()), { headers: { "X-Firebase-ETag": "true" }, muteHttpExceptions: true });
    var etag = g.getHeaders()["ETag"] || g.getHeaders()["etag"], n = Number(JSON.parse(g.getContentText() || "null")) || 0;
    var r = adminWrite("put", path, n + 1, { "if-match": etag });
    if (r.getResponseCode() === 200) return pre + "-" + ("000" + (n + 1)).slice(-Math.max(4, String(n + 1).length));
    Utilities.sleep(300);
  }
  throw new Error("counter busy");
}
function itsmPushId() { var c = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz", t = Date.now(), id = ""; for (var i = 0; i < 8; i++) { id = c.charAt(t % 64) + id; t = Math.floor(t / 64); } for (var j = 0; j < 12; j++) id += c.charAt(Math.floor(Math.random() * 64)); return id; }
function itsmTargets(rec, sla) { // same precedence as assets/js/itsm-core.js targets(): service > area > default
  var soc = rec.kind === "security", pol = (sla && sla.policies) || {}, p = rec.priority || "P3", best = null, rank = 0;
  var DEF = soc ? { P1: { resp: 15, contain: 60, res: 1440 }, P2: { resp: 30, contain: 240, res: 4320 }, P3: { resp: 120, contain: 1440, res: 7200 }, P4: { resp: 480, contain: 4320, res: 21600 } }
    : { P1: { resp: 15, res: 240 }, P2: { resp: 30, res: 480 }, P3: { resp: 240, res: 1440 }, P4: { resp: 480, res: 4320 } };
  Object.keys(pol).forEach(function (k) { var x = pol[k]; if (!x || x.priority !== p || (!!x.soc) !== soc) return; if (x.area && x.area !== rec.area) return; if (x.service && x.service !== rec.service) return; var r = x.service ? 3 : x.area ? 2 : 1; if (r > rank) { best = x; rank = r; } });
  var d = ((soc ? sla && sla.soc : sla && sla.defaults) || DEF)[p] || DEF[p];
  var o = { start: Date.now(), resp: Number(best ? best.resp : d.resp) || 0, res: Number(best ? best.res : d.res) || 0, policy: best ? best.name || null : null };
  if (soc) o.contain = Number(best && best.contain ? best.contain : d.contain) || 0;
  return o;
}
function itsmLicensed(ws) {
  var now = Date.now(), e = adminGet("entitlements/ws/" + ws + "/itsm") || {};
  return e.on === true && (!e.until || e.until > now);
}
function mailBody(m) {
  var t = m.getPlainBody() || "";
  t = t.split(/\r?\n(?:-- ?\r?\n|_{5,}|De: |From: |Em .{5,80} escreveu:|On .{5,80} wrote:)/)[0]; // drop quoted history and signatures
  return t.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 3800);
}
function itsmMailIn() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(1000)) return 0;
  try {
    var label = GmailApp.getUserLabelByName("itsm-lido") || GmailApp.createLabel("itsm-lido");
    var threads = GmailApp.search("in:inbox newer_than:3d -label:itsm-lido", 0, 60), cache = {}, done = 0, me = Session.getEffectiveUser().getEmail().toLowerCase();
    threads.forEach(function (th) {
      var handled = false;
      th.getMessages().forEach(function (m) {
        if (!m.isUnread()) return;
        var to = [m.getTo(), m.getCc(), m.getHeader("Delivered-To"), m.getHeader("X-Original-To")].join(","), hit = ITSM_ADDR.exec(to);
        if (!hit) return;
        handled = true; m.markRead();
        try { if (itsmMailOne(m, hit[1].toLowerCase(), (hit[2] || "").toLowerCase(), cache, me)) done++; } catch (e) { console.warn("itsm mail-in: " + e.message); }
      });
      if (handled) th.addLabel(label);
    });
    Object.keys(cache).forEach(function (id) { var c = cache[id]; if (c && c.touched) try { adminPatch("itsm/" + id + "/data/settings/mailIn", { lastRun: Date.now(), lastCount: c.touched }); } catch (e) { /* ignore */ } });
    console.log("itsm mail-in: " + done);
    return done;
  } finally { lock.releaseLock(); }
}
function itsmMailOne(m, id, area, cache, me) {
  var fromRaw = m.getFrom(), em = ((/<([^>]+)>/.exec(fromRaw) || [])[1] || fromRaw).trim().toLowerCase(), name = fromRaw.replace(/<[^>]+>/, "").replace(/"/g, "").trim() || em.split("@")[0];
  var skip = function (why) { console.log("itsm mail-in skip [" + id + "] " + em + ": " + why); return false; };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || em === me || /mailer-daemon|postmaster|no-?reply/.test(em)) return skip("sender");
  var auto = String(m.getHeader("Auto-Submitted") || "").toLowerCase(), prec = String(m.getHeader("Precedence") || "").toLowerCase();
  if ((auto && auto !== "no") || /bulk|junk|list|auto_reply/.test(prec) || m.getHeader("X-Autoreply") || m.getHeader("X-Autorespond")) return skip("auto/bulk headers: " + auto + " " + prec);
  if (!cache[id]) {
    var info = adminGet("itsm/" + id + "/info"); if (!info) { cache[id] = null; return skip("central not found"); }
    cache[id] = { info: info, settings: adminGet("itsm/" + id + "/data/settings") || {}, areas: adminGet("itsm/" + id + "/data/areas") || {}, ws: adminGet("workspaces/" + info.ws) || {}, lic: itsmLicensed(info.ws) || (!!info.owner && adminGet("admins/" + info.owner) === true), touched: 0 }; // same as the rules: admin-owned centres always pass
  }
  var C = cache[id]; if (!C) return skip("central not found"); if (!C.lic) return skip("no ITSM licence");
  var mi = C.settings.mailIn || {}; if (mi.enabled === false) return skip("intake disabled");
  var ppl = itsmPeople(C.info, C.ws), k = key(em), dom = em.split("@")[1], person = ppl[k];
  var okDomain = !!(C.info.domains || {})[dom.replace(/\./g, ",")];
  var accept = mi.accept || "members";
  if (!person && !(accept === "domains" && okDomain) && accept !== "any") return skip("sender not allowed (" + accept + ")");
  if (area && !C.areas[area]) area = "";
  var subj = String(m.getSubject() || "(sem assunto)").replace(/^\s*((re|res|fw|fwd|enc|rv)\s*:\s*)+/i, "").trim().slice(0, 140) || "(sem assunto)";
  var link0 = CFG.site + "itsm/?id=" + encodeURIComponent(id);
  var ref = /\[([A-Z]{2,6}-\d{4,7})\]/.exec(m.getSubject() || "");
  if (ref) { // reply on an existing record -> comment
    var recs = adminGet("itsm/" + id + "/data/records") || {}, rid = Object.keys(recs).filter(function (x) { return recs[x] && recs[x].key === ref[1]; })[0];
    if (rid) {
      var r0 = recs[rid], isReq = r0.requester && (r0.requester.k === k || String(r0.requester.email || "").toLowerCase() === em);
      if (!isReq && !(person && person.agent)) return skip("reply from someone outside the record");
      var u0 = {}; u0["data/comments/" + rid + "/" + itsmPushId()] = { by: em, t: Date.now(), text: mailBody(m) || "(mensagem vazia)", via: "email" };
      u0["data/records/" + rid + "/updated"] = Date.now();
      adminPatch("itsm/" + id, u0); C.touched++;
      return true;
    }
  }
  var soc = !!(area && C.areas[area] && C.areas[area].soc), kind = soc ? "security" : "incident", pre = ((C.settings.prefixes || {})[kind]) || (soc ? "SEC" : "INC");
  var mx = C.settings.matrix || {}, prio = soc ? "P3" : (mx["medium|medium"] || "P3");
  var sla = adminGet("itsm/" + id + "/data/sla") || {};
  var groups = C.settings.groups || {}, gid = Object.keys(groups).filter(function (g) { return area && groups[g] && groups[g].area === area; })[0] || (groups.sd ? "sd" : "");
  var atts = m.getAttachments({ includeInlineImages: false }).length;
  var rec = { kind: kind, status: "new", title: subj, desc: mailBody(m) + (atts ? "\n\n(" + atts + " anexo(s) no e-mail original não foram importados.)" : ""), priority: prio, source: "email",
    created: Date.now(), updated: Date.now(), by: em, area: area || null, group: gid || null,
    requester: { k: k, email: em, name: name.slice(0, 60), ws: C.info.ws, external: person ? null : true } };
  if (!soc) { rec.impact = "medium"; rec.urgency = "medium"; } else { rec.detectedAt = Date.now(); rec.soc = { src: "E-mail" }; }
  rec.sla = itsmTargets(rec, sla);
  rec.key = itsmNextKey(id, pre);
  var rid2 = itsmPushId(), u = {};
  Object.keys(rec).forEach(function (x) { if (rec[x] === null || rec[x] === "") delete rec[x]; });
  Object.keys(rec.requester).forEach(function (x) { if (rec.requester[x] == null) delete rec.requester[x]; });
  u["data/records/" + rid2] = rec;
  u["data/history/" + rid2 + "/" + itsmPushId()] = { by: em, t: Date.now(), field: "created", to: "new", via: "email" };
  u["mine/" + k + "/" + rid2] = true;
  adminPatch("itsm/" + id, u); C.touched++;
  var link = link0 + "&rec=" + encodeURIComponent(rid2), brand = CFG.brand;
  var g = groups[gid] || {}, agents = Object.keys(g.members || {}).filter(function (x) { return ppl[x] && ppl[x].agent; });
  if (!agents.length) agents = Object.keys(ppl).filter(function (x) { return ppl[x].mgr; });
  var list = agents.slice(0, 10), reply = mi.autoReply !== false;
  if (MailApp.getRemainingDailyQuota() > list.length + 6 && itsmCap(id, C.settings, list.length + (reply ? 1 : 0))) {
    list.forEach(function (x) { itsmMail(brand, ppl[x], (soc ? "Incidente de segurança por e-mail: " : "Chamado por e-mail: ") + rec.key + " · " + rec.title, soc ? "SOC" : "Central de serviços", "Um chamado chegou por e-mail de <b>" + esc(name) + "</b> (" + esc(em) + ")" + (person ? "" : " – remetente externo") + ".", rec, link, ""); });
    if (reply) {
      var html = '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:620px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
        '<div style="background:#0e1a33;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">' + esc(brand) + " · " + esc(C.info.title || "Central de serviços") + '</div><div style="padding:22px 24px;color:#1d2433;font-size:15px;line-height:1.55">' +
        "<p>Olá, " + esc(name.split(" ")[0]) + "!</p><p>Recebemos sua mensagem e registramos o chamado <b>" + esc(rec.key) + "</b>. Para acrescentar informações, responda a este e-mail mantendo <b>[" + esc(rec.key) + "]</b> no assunto.</p>" +
        '<table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0;background:#f7f8fb;border-radius:10px"><tr><td style="padding:10px 12px"><b>' + esc(rec.key) + "</b> " + esc(rec.title) + "</td></tr></table>" +
        (person ? '<p style="text-align:center;margin:20px 0"><a href="' + link + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px;display:inline-block">Acompanhar o chamado</a></p>' : "") +
        "</div>" + brandSig(brand, true) + '<div style="padding:12px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">Resposta automática da central de serviços · ' + esc(brand) + " · " + CFG.company + "</div></div></div>";
      var addr = "digitalagiletechnology+itsm_" + id + (area ? "_" + area : "") + "@gmail.com";
      MailApp.sendEmail(em, "[" + rec.key + "] " + rec.title, "Recebemos sua mensagem e registramos o chamado " + rec.key + ". Responda mantendo [" + rec.key + "] no assunto.", { name: brand, htmlBody: html, replyTo: addr });
    }
  }
  return true;
}
function installItsmMailIn() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "itsmMailIn") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("itsmMailIn").timeBased().everyMinutes(5).create();
  return itsmMailIn();
}

/* ---------------- ITSM Monitoring (F1): agent heartbeats, AWS/Azure alerts, HTTP checks ----------------
 * Free tier only (Apps Script + Firebase Spark). Limits: MON.maxCentral monitors per centre, MON.maxPlatform in total,
 * agent interval >= 5 min, HTTP >= 10 min, at most 1 beat per monitor per minute.
 * Data: itsm/<id>/data/monitors/<mid>, itsm/<id>/data/monEvents/<eid>, monIdx/<sha256(token)> = {c, m}.
 * Ingest: POST to the web app with ?k=mon-beat|mon-aws|mon-azure&t=<token> (or JSON {kind, token}).
 * monCheck (every 5 min, installMonCheck): silence, HTTP checks, incidents, recovery. */
var MON = { maxCentral: 10, maxHttp: 5, maxPlatform: 30, minAgent: 5, minHttp: 10, silentAfter: 3, failsToOpen: 2, keepEvents: 200, keepDays: 7 };
var CRIT_P = { critical: "P1", high: "P2", medium: "P3", low: "P4" };
function sha256hex(t) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8).map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join(""); }
function monLookup(token) {
  if (!/^[A-Za-z0-9_-]{24,80}$/.test(token)) return null;
  var h = sha256hex(token), cache = CacheService.getScriptCache(), ck = "monidx:" + h, hit = cache.get(ck);
  if (hit) return hit === "-" ? null : JSON.parse(hit);
  var x = adminGet("monIdx/" + h); cache.put(ck, x ? JSON.stringify(x) : "-", 600);
  return x;
}
function monPlatformCount() {
  var cache = CacheService.getScriptCache(), v = cache.get("moncount");
  if (v) return Number(v);
  var r = UrlFetchApp.fetch(CFG.db + "/monIdx.json?shallow=true&access_token=" + encodeURIComponent(ScriptApp.getOAuthToken()), { muteHttpExceptions: true });
  var n = r.getResponseCode() === 200 ? Object.keys(JSON.parse(r.getContentText() || "{}") || {}).length : 0;
  cache.put("moncount", String(n), 600); return n;
}
function monIngest(kind, token, body) {
  var ref = monLookup(token); if (!ref || !ref.c || !ref.m) return { ok: false, error: "unknown token" };
  var cache = CacheService.getScriptCache(), rk = "monrate:" + ref.m;
  if (kind === "mon-beat" && cache.get(rk)) return { ok: true, throttled: true };
  if (kind === "mon-beat") cache.put(rk, "1", 55);
  if (monPlatformCount() > MON.maxPlatform) return { ok: false, error: "platform monitor limit reached" };
  var mon = adminGet("itsm/" + ref.c + "/data/monitors/" + ref.m); if (!mon) return { ok: false, error: "monitor removed" };
  var info = adminGet("itsm/" + ref.c + "/info") || {};
  if (!(itsmLicensed(info.ws) || (!!info.owner && adminGet("admins/" + info.owner) === true))) return { ok: false, error: "no ITSM licence" };
  var now = Date.now(), path = "itsm/" + ref.c + "/data/monitors/" + ref.m;
  if (kind === "mon-beat") {
    var b = typeof body === "string" ? JSON.parse(body || "{}") : body, m = b.metrics || {};
    var met = { cpu: num(m.cpu), mem: num(m.mem), disk: num(m.disk), load: num(m.load), up: num(m.uptime) };
    var checks = (b.checks || []).slice(0, 10).map(function (c) { return { name: String(c.name || "").slice(0, 60), ok: !!c.ok, msg: String(c.msg || "").slice(0, 160) }; });
    var th = mon.thresholds || {}, over = [];
    ["cpu", "mem", "disk"].forEach(function (k) { if (met[k] != null && th[k] && met[k] >= Number(th[k])) over.push(k.toUpperCase() + " " + met[k] + "% (limite " + th[k] + "%)"); });
    checks.forEach(function (c) { if (!c.ok) over.push("Check " + c.name + " falhou" + (c.msg ? ": " + c.msg : "")); });
    var st = over.length ? "degraded" : "up", u = { lastBeat: now, lastMetrics: met, checks: checks, host: String(b.host || "").slice(0, 80), agentVer: String(b.version || "").slice(0, 20) };
    monTransition(ref.c, ref.m, mon, info, st, over.join(" · "), u);
    return { ok: true, status: st, interval: Math.max(MON.minAgent, Number(mon.interval) || MON.minAgent) };
  }
  if (kind === "mon-aws") {
    var sns = typeof body === "string" ? JSON.parse(body || "{}") : body;
    if (sns.Type === "SubscriptionConfirmation" && /^https:\/\/sns\.[a-z0-9-]+\.amazonaws\.com\//.test(String(sns.SubscribeURL || ""))) { UrlFetchApp.fetch(sns.SubscribeURL, { muteHttpExceptions: true }); monEvent(ref.c, ref.m, "info", "Assinatura do SNS confirmada"); return { ok: true, confirmed: true }; }
    if (sns.MessageId && cache.get("monmsg:" + sns.MessageId)) return { ok: true, dup: true };
    if (sns.MessageId) cache.put("monmsg:" + sns.MessageId, "1", 21600);
    var msg = {}; try { msg = JSON.parse(sns.Message || "{}"); } catch (x) { msg = { AlarmName: String(sns.Subject || "Alerta"), NewStateValue: "ALARM", NewStateReason: String(sns.Message || "") }; }
    var alarm = String(msg.NewStateValue || "") === "ALARM", txt = (msg.AlarmName || "Alarme CloudWatch") + " – " + String(msg.NewStateReason || "").slice(0, 300);
    monTransition(ref.c, ref.m, mon, info, alarm ? "down" : "up", txt, { lastBeat: now });
    return { ok: true };
  }
  if (kind === "mon-azure") {
    var az = typeof body === "string" ? JSON.parse(body || "{}") : body, ess = ((az.data || {}).essentials) || {};
    var aid = ess.alertId || az.id; if (aid && cache.get("monmsg:" + aid + ess.monitorCondition)) return { ok: true, dup: true };
    if (aid) cache.put("monmsg:" + aid + ess.monitorCondition, "1", 21600);
    var fired = String(ess.monitorCondition || "Fired") === "Fired", sev = String(ess.severity || "");
    monTransition(ref.c, ref.m, mon, info, fired ? (sev === "Sev0" || sev === "Sev1" ? "down" : "degraded") : "up", (ess.alertRule || "Alerta Azure Monitor") + (sev ? " (" + sev + ")" : "") + (ess.description ? " – " + String(ess.description).slice(0, 300) : ""), { lastBeat: now });
    return { ok: true };
  }
  return { ok: false, error: "unknown kind" };
}
function num(v) { var n = Number(v); return isFinite(n) ? Math.round(n * 10) / 10 : null; }
function monEvent(c, mid, type, msg) {
  var u = {}; u["itsm/" + c + "/data/monEvents/" + itsmPushId()] = { mid: mid, t: Date.now(), type: type, msg: String(msg || "").slice(0, 400) }; adminPatch("", u);
}
/* status machine: up | degraded | down | silent. Opens one incident per monitor (needs MON.failsToOpen bad signals in a row, so a blip does not page anyone);
 * events while it is open become comments; recovery comments and, if autoResolve, resolves it. Maintenance windows (approved changes that cite the CI) silence it. */
function monTransition(c, mid, mon, info, st, reason, extra) {
  var now = Date.now(), base = "itsm/" + c + "/data/monitors/" + mid + "/", u = {}, prev = mon.status || "new", bad = st === "down" || st === "silent" || st === "degraded";
  Object.keys(extra || {}).forEach(function (k) { u[base + k] = extra[k]; });
  u[base + "status"] = st; u[base + "statusAt"] = prev === st ? (mon.statusAt || now) : now;
  var fails = bad ? (Number(mon.fails) || 0) + 1 : 0; u[base + "fails"] = fails;
  if (prev !== st) u["itsm/" + c + "/data/monEvents/" + itsmPushId()] = { mid: mid, t: now, type: st, msg: String(reason || (st === "up" ? "Normalizado" : st)).slice(0, 400) };
  adminPatch("", u);
  if (bad && !mon.openRec && fails >= (st === "down" || st === "silent" ? MON.failsToOpen : MON.failsToOpen + 1) && !monInMaintenance(c, mon.ci)) monOpenIncident(c, mid, mon, info, st, reason);
  else if (bad && mon.openRec && prev !== st) monComment(c, mon.openRec, "Monitoramento: " + st + " – " + reason);
  else if (!bad && mon.openRec && prev !== "up") monRecover(c, mid, mon, reason);
}
function monInMaintenance(c, ci) {
  if (!ci) return false;
  var recs = adminGet("itsm/" + c + "/data/records") || {}, now = Date.now();
  return Object.keys(recs).some(function (k) { var r = recs[k]; return r && r.kind === "change" && (r.cis || {})[ci] && (r.status === "approved" || r.status === "scheduled") && r.window && r.window.start && r.window.end && new Date(r.window.start).getTime() <= now && new Date(r.window.end).getTime() >= now; });
}
function monComment(c, rid, text) { var u = {}; u["itsm/" + c + "/data/comments/" + rid + "/" + itsmPushId()] = { by: "monitor", t: Date.now(), text: String(text).slice(0, 1000), via: "monitor" }; u["itsm/" + c + "/data/records/" + rid + "/updated"] = Date.now(); adminPatch("", u); }
function monOpenIncident(c, mid, mon, info, st, reason) {
  var settings = adminGet("itsm/" + c + "/data/settings") || {}, sla = adminGet("itsm/" + c + "/data/sla") || {}, ci = mon.ci ? adminGet("itsm/" + c + "/data/cmdb/cis/" + mon.ci) : null;
  var prio = CRIT_P[(ci || {}).criticality] || "P2", ciName = (ci || {}).name || mon.name || "IC";
  var rec = { kind: "incident", status: "new", title: (st === "silent" ? "Sem sinal: " : st === "degraded" ? "Degradado: " : "Fora do ar: ") + ciName, desc: "Aberto automaticamente pelo Monitoramento.\n" + String(reason || ""),
    priority: prio, impact: prio === "P1" ? "high" : "medium", urgency: prio === "P1" || prio === "P2" ? "high" : "medium", source: "monitor", created: Date.now(), updated: Date.now(), by: "monitor", group: mon.group || (settings.groups && settings.groups.sd ? "sd" : null), monitor: mid };
  if (mon.ci) { rec.cis = {}; rec.cis[mon.ci] = true; }
  if (ci && ci.service) rec.service = ci.service;
  Object.keys(rec).forEach(function (k) { if (rec[k] == null) delete rec[k]; });
  rec.sla = itsmTargets(rec, sla); rec.key = itsmNextKey(c, (settings.prefixes || {}).incident || "INC");
  var rid = itsmPushId(), u = {};
  u["itsm/" + c + "/data/records/" + rid] = rec;
  u["itsm/" + c + "/data/history/" + rid + "/" + itsmPushId()] = { by: "monitor", t: Date.now(), field: "created", to: "new", via: "monitor" };
  u["itsm/" + c + "/data/monitors/" + mid + "/openRec"] = rid;
  adminPatch("", u);
  monNotify(c, info, settings, rec, rid, "Incidente automático: " + rec.key + " · " + rec.title, "O Monitoramento detectou um problema em <b>" + esc(ciName) + "</b>: " + esc(reason || st) + ".");
}
function monRecover(c, mid, mon, reason) {
  var rid = mon.openRec, r = adminGet("itsm/" + c + "/data/records/" + rid), u = {}, now = Date.now();
  u["itsm/" + c + "/data/monitors/" + mid + "/openRec"] = null;
  u["itsm/" + c + "/data/comments/" + rid + "/" + itsmPushId()] = { by: "monitor", t: now, text: "Monitoramento: normalizado" + (reason ? " – " + String(reason).slice(0, 300) : "") + ".", via: "monitor" };
  if (r && mon.autoResolve !== false && ["new", "doing", "waiting"].indexOf(r.status) >= 0) {
    u["itsm/" + c + "/data/records/" + rid + "/status"] = "resolved"; u["itsm/" + c + "/data/records/" + rid + "/resolvedAt"] = now;
    u["itsm/" + c + "/data/records/" + rid + "/closeCode"] = "Resolvido automaticamente (Monitoramento)"; u["itsm/" + c + "/data/records/" + rid + "/resolution"] = "Serviço normalizado (detectado pelo Monitoramento).";
    if (r.sla && !r.sla.stopAt) { u["itsm/" + c + "/data/records/" + rid + "/sla/stopAt"] = now; if (!r.sla.respAt) u["itsm/" + c + "/data/records/" + rid + "/sla/respAt"] = now; }
    u["itsm/" + c + "/data/history/" + rid + "/" + itsmPushId()] = { by: "monitor", t: now, field: "status", from: r.status, to: "resolved", via: "monitor" };
  }
  u["itsm/" + c + "/data/records/" + rid + "/updated"] = now;
  adminPatch("", u);
}
function monNotify(c, info, settings, rec, rid, subject, intro) {
  var ws = adminGet("workspaces/" + info.ws) || {}, ppl = itsmPeople(info, ws), groups = settings.groups || {}, g = groups[rec.group] || {};
  var list = Object.keys(g.members || {}).filter(function (x) { return ppl[x] && ppl[x].agent; });
  if (!list.length) list = Object.keys(ppl).filter(function (x) { return ppl[x].mgr; });
  list = list.slice(0, 8);
  if (!list.length || MailApp.getRemainingDailyQuota() < list.length + 5 || !itsmCap(c, settings, list.length)) return;
  var link = CFG.site + "itsm/?id=" + encodeURIComponent(c) + "&rec=" + encodeURIComponent(rid);
  list.forEach(function (x) { itsmMail(CFG.brand, ppl[x], subject, "Monitoramento", intro, rec, link, ""); });
}
function monHttp(c, mid, mon, info) {
  var t0 = Date.now(), st = "up", why = "", url = String(mon.target || "");
  if (!/^https?:\/\//.test(url)) return;
  try {
    var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true, validateHttpsCertificates: true }), code = r.getResponseCode(), ms = Date.now() - t0, lim = Number((mon.thresholds || {}).ms) || 5000;
    if (code >= 500 || code === 0) { st = "down"; why = "HTTP " + code; }
    else if (code >= 400) { st = "degraded"; why = "HTTP " + code; }
    else if (ms > lim) { st = "degraded"; why = "Resposta lenta: " + ms + " ms (limite " + lim + " ms)"; }
    monTransition(c, mid, mon, info, st, why, { lastBeat: Date.now(), lastMetrics: { code: code, ms: ms } });
  } catch (e) {
    monTransition(c, mid, mon, info, "down", /certificate|SSL|ssl/.test(e.message) ? "Certificado SSL inválido ou vencido" : "Sem resposta: " + String(e.message).slice(0, 120), { lastBeat: Date.now(), lastMetrics: { code: 0 } });
  }
}
function monCheck() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(1000)) return 0;
  try {
    var idx = adminGet("monIdx") || {}, byC = {}, n = 0, now = Date.now(), P = PropertiesService.getScriptProperties();
    Object.keys(idx).slice(0, MON.maxPlatform).forEach(function (h) { var x = idx[h]; if (x && x.c) (byC[x.c] = byC[x.c] || []).push(x.m); });
    Object.keys(byC).forEach(function (c) {
      var mons = adminGet("itsm/" + c + "/data/monitors") || {}, info = adminGet("itsm/" + c + "/info") || {};
      if (!(itsmLicensed(info.ws) || (!!info.owner && adminGet("admins/" + info.owner) === true))) return;
      byC[c].slice(0, MON.maxCentral).forEach(function (mid) {
        var mon = mons[mid]; if (!mon || mon.paused) return;
        var iv = Math.max(mon.kind === "http" ? MON.minHttp : MON.minAgent, Number(mon.interval) || 0) * 60000;
        if (mon.kind === "http") { var last = Number(P.getProperty("monhttp:" + mid) || 0); if (now - last >= iv - 30000) { P.setProperty("monhttp:" + mid, String(now)); monHttp(c, mid, mon, info); n++; } return; }
        if (mon.kind === "agent" && mon.lastBeat && now - mon.lastBeat > iv * MON.silentAfter && mon.status !== "silent") { monTransition(c, mid, mon, info, "silent", "Sem batimento há " + Math.round((now - mon.lastBeat) / 60000) + " min", {}); n++; }
        else if (mon.kind === "agent" && mon.status === "silent" && !mon.openRec && (Number(mon.fails) || 0) < MON.failsToOpen) { monTransition(c, mid, mon, info, "silent", "Continua sem batimento", {}); n++; }
      });
      var ev = adminGet("itsm/" + c + "/data/monEvents") || {}, keys = Object.keys(ev).sort(), cut = now - MON.keepDays * 864e5, del = {};
      keys.forEach(function (k, i) { if ((ev[k] || {}).t < cut || i < keys.length - MON.keepEvents) del["itsm/" + c + "/data/monEvents/" + k] = null; });
      if (Object.keys(del).length) adminPatch("", del);
    });
    console.log("monCheck: " + n);
    return n;
  } finally { lock.releaseLock(); }
}
function installMonCheck() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "monCheck") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("monCheck").timeBased().everyMinutes(5).create();
  return monCheck();
}


/* ---- Platform invitation (admin only): the person is registered in invites/<key>; no workspace needed.
   Short, personal and with one link – plain text + simple HTML, no emoji in the subject (helps against spam filters). */
function platformInvite(req, who, brand) {
  if (get("admins/" + key(who.email), req.idToken) !== true) throw new Error("not allowed");
  var pt = req.lang !== "en", list = [].concat(req.to || []).slice(0, CFG.maxPerCall), sent = [], skipped = [];
  var hub = CFG.site + "workspaces/";
  list.forEach(function (to) {
    to = String(to).toLowerCase();
    var v = get("invites/" + key(to), req.idToken);
    if (!v || !v.email) { skipped.push(to); return; }
    var first = String(v.name || "").split(" ")[0] || "", inviter = String(v.contact || Session.getEffectiveUser().getEmail() || "");
    var ws = get("userWorkspaces/" + key(to), req.idToken) || {}, wsNames = Object.keys(ws).map(function (k) { return ws[k] && ws[k].name; }).filter(String);
    var subject = pt ? "Convite para o " + brand + (v.note ? " – " + v.note : "") : "Invitation to " + brand + (v.note ? " – " + v.note : "");
    var lines = pt ? [
      "Olá" + (first ? " " + first : "") + ",",
      "Seja bem-vindo(a) ao " + brand + ". O seu acesso à plataforma já está ativo.",
      v.note ? "Motivo do convite: " + v.note + "." : "",
      "Como entrar: abra " + hub + " e clique em Entrar com Google ou Microsoft usando este e-mail (" + v.email + "). Não é preciso criar senha.",
      wsNames.length ? "Você já tem acesso a: " + wsNames.join(", ") + "." : "Se ainda não aparecer nenhum workspace, empresa ou plano para você, fale com o administrador que fez o convite: " + inviter + ".",
      "Atenciosamente,", "Carlos Alexandre – " + CFG.company
    ] : [
      "Hello" + (first ? " " + first : "") + ",",
      "Welcome to " + brand + ". Your access to the platform is active.",
      v.note ? "Reason for the invitation: " + v.note + "." : "",
      "How to sign in: open " + hub + " and click Sign in with Google or Microsoft using this e-mail (" + v.email + "). No password needed.",
      wsNames.length ? "You already have access to: " + wsNames.join(", ") + "." : "If no workspace, company or plan shows up for you yet, contact the administrator who invited you: " + inviter + ".",
      "Kind regards,", "Carlos Alexandre – " + CFG.company
    ];
    lines = lines.filter(String);
    var text = lines.join("\n\n") + "\n\n" + (pt ? "Você recebeu este e-mail porque foi cadastrado(a) no " : "You received this e-mail because you were registered in ") + brand + ".";
    var html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1d2433;max-width:560px">' +
      lines.slice(0, -2).map(function (l) { return "<p>" + esc(l).replace(esc(hub), '<a href="' + hub + '">' + esc(hub.replace("https://", "")) + "</a>") + "</p>"; }).join("") +
      '<p style="margin:22px 0"><a href="' + hub + '" style="background:#1f4fa3;color:#ffffff;text-decoration:none;padding:11px 18px;border-radius:8px;font-weight:bold">' + (pt ? "Entrar no " : "Open ") + esc(brand) + "</a></p>" +
      "<p>" + esc(lines[lines.length - 2]) + "<br><b>" + esc(lines[lines.length - 1]) + '</b></p><p style="font-size:12px;color:#6b7280">' + (pt ? "Você recebeu este e-mail porque foi cadastrado(a) no " : "You received this e-mail because you were registered in ") + esc(brand) + ".</p></div>";
    html += '<div style="max-width:584px;margin:18px 0 0 -24px">' + brandSig(brand, pt) + "</div>";
    var opt = { name: brand, htmlBody: html };
    if (CFG.replyTo) opt.replyTo = CFG.replyTo;
    MailApp.sendEmail(v.email, subject, text + brandSigText(brand, pt), opt);
    sent.push(to);
  });
  return { ok: true, sent: sent, skipped: skipped, quota: MailApp.getRemainingDailyQuota() };
}


/* ---------------- Health module (Saúde): alert summary and immediate alerts ----------------
 * Kinds: sst-digest (button "Enviar o resumo de alertas agora"), sst-record (accident, disease, absence or serious record just registered).
 * Daily: sstDaily() runs inside dailyDigest (08:00 Lisbon) for every workspace with settings.notify.daily and recipients.
 * Security: the caller's token must read sst/<ws>/settings (member of the workspace with the "sst" licence);
 * recipients = settings.notify.to filtered to active members of the workspace; content built here; no names of employees with
 * health data go beyond the record key/title already visible to the members. Daily cap shared with the ITSM helper (itsmCap). */
var SST_TYPES = { acc: "Acidente de trabalho", commute: "Acidente de trajeto", near: "Quase-acidente", unsafe: "Ato ou condição insegura", disease: "Doença ocupacional", exam: "Exame ocupacional", leave: "Afastamento / retorno", epi: "Solicitação de EPI", inspection: "Inspeção / não conformidade", env: "Incidente ambiental", improve: "Sugestão de melhoria" };
function sstAddM(d, m) { var x = new Date(d + "T12:00:00Z"); x.setUTCMonth(x.getUTCMonth() + Number(m)); return x.toISOString().slice(0, 10); }
function sstBr(d) { return d ? d.split("-").reverse().join("/") : "–"; }
function sstCompute(S, days) {
  var today = dayStr(new Date()), lim = Utilities.formatDate(new Date(Date.now() + days * 864e5), "Europe/Lisbon", "yyyy-MM-dd"), out = { late: [], soon: [], cat: [], acts: [], back: [] };
  var ppl = S.people || {};
  Object.keys(ppl).forEach(function (k) {
    var p = ppl[k]; if (!p || p.active === false) return;
    var push = function (what, next) { if (!next) return; var row = { who: p.name, sector: p.sector || "", what: what, next: next }; if (next < today) out.late.push(row); else if (next <= lim) out.soon.push(row); };
    var ex = Object.keys(p.exams || {}).map(function (x) { return p.exams[x]; }).filter(function (e) { return e.date && e.kind !== "dismissal"; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
    if (ex && Number(ex.months)) push("Exame periódico (ASO)", sstAddM(ex.date, ex.months));
    var nr = {}; Object.keys(p.trainings || {}).forEach(function (x) { var t = p.trainings[x], kk = (t.nr || "") + "|" + (t.course || ""); if (t.date && (!nr[kk] || nr[kk].date < t.date)) nr[kk] = t; });
    Object.keys(nr).forEach(function (kk) { var t = nr[kk]; if (Number(t.months)) push([t.nr, t.course].filter(Boolean).join(" – "), sstAddM(t.date, t.months)); });
    Object.keys(p.ppe || {}).forEach(function (x) { var e = p.ppe[x]; if (e.date && Number(e.months)) push("EPI " + e.item, sstAddM(e.date, e.months)); });
  });
  var R = S.records || {};
  Object.keys(R).forEach(function (k) {
    var r = R[k]; if (!r || r.status === "cancel") return;
    var catT = r.type === "acc" || r.type === "commute" || r.type === "disease";
    if (catT && r.when && !(r.cat && r.cat.num) && Date.now() - r.when > 864e5) out.cat.push({ key: r.key, title: r.title });
    Object.keys(r.actions || {}).forEach(function (a) { var x = r.actions[a]; if (!x.done && x.due && x.due < today) out.acts.push({ key: r.key, title: x.t, due: x.due }); });
    if ((r.type === "leave" || r.leave) && !r.returned && r.absEnd && r.absEnd >= today && r.absEnd <= Utilities.formatDate(new Date(Date.now() + 7 * 864e5), "Europe/Lisbon", "yyyy-MM-dd")) out.back.push({ key: r.key, title: r.person || r.title, due: r.absEnd, aso: Number(r.daysLost) >= 30 });
  });
  var ab = (S.settings || {}).absPlan || {}; Object.keys(ab).forEach(function (k) { var a = ab[k]; if (a && !a.done && a.due && a.due < today) out.acts.push({ key: "Absenteísmo", title: a.t, due: a.due }); });
  out.late.sort(function (a, b) { return a.next < b.next ? -1 : 1; }); out.soon.sort(function (a, b) { return a.next < b.next ? -1 : 1; });
  out.n = out.late.length + out.soon.length + out.cat.length + out.acts.length + out.back.length;
  return out;
}
function sstRecipients(W, settings) {
  var nt = settings.notify || {}, mem = W.members || {}, now = Date.now(), out = [];
  (nt.to || []).forEach(function (e) { var m = mem[key(e)]; if (m && m.email && (!m.expires || m.expires > now)) out.push({ email: m.email, name: m.name || m.email.split("@")[0] }); });
  return out;
}
function sstMailHtml(brand, wsName, title, introHtml, body, link, btn) {
  return '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:640px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e3e7ef">' +
    '<div style="background:#0e1a33;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">' + esc(brand) + " · Saúde · " + esc(title) + '</div><div style="padding:22px 24px;color:#1d2433;font-size:15px;line-height:1.55">' +
    '<p style="color:#5b6478;font-size:13px;margin:0 0 6px">' + esc(wsName) + "</p>" + introHtml + body +
    '<p style="text-align:center;margin:22px 0 6px"><a href="' + link + '" style="background:#e8c468;color:#0e1a33;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px;display:inline-block">' + esc(btn) + "</a></p></div>" +
    brandSig(brand, true) + '<div style="padding:12px 24px;background:#f7f8fb;color:#7a8499;font-size:12px">Notificação automática do módulo Saúde · ' + esc(brand) + " · " + CFG.company + " · Dados de saúde são sensíveis (LGPD): este e-mail não traz diagnóstico nem CID.</div></div></div>";
}
function sstTable(title, color, rows, cols) {
  if (!rows.length) return "";
  return '<h3 style="font-size:15px;margin:18px 0 6px;color:' + color + '">' + esc(title) + " (" + rows.length + ')</h3><table style="width:100%;border-collapse:collapse;font-size:13px">' +
    rows.slice(0, 25).map(function (r) { return '<tr style="border-bottom:1px solid #eef0f5">' + cols.map(function (c) { return '<td style="padding:6px 8px">' + c(r) + "</td>"; }).join("") + "</tr>"; }).join("") + (rows.length > 25 ? '<tr><td style="padding:6px 8px;color:#7a8499">… e mais ' + (rows.length - 25) + "</td></tr>" : "") + "</table>";
}
function sstSendDigest(ws, W, S, brand, days) {
  var settings = S.settings || {}, to = sstRecipients(W, settings); if (!to.length) return { sent: [], empty: true, noRecipients: true };
  var c = sstCompute(S, days); if (!c.n) return { sent: [], empty: true };
  if (!itsmCap("sst-" + ws, { mailCap: 30 }, to.length)) throw new Error("limite diário de e-mails deste workspace atingido");
  var wsName = (W.info || {}).name || ws, link = CFG.site + "sst/?ws=" + encodeURIComponent(ws);
  var body = sstTable("Vencidos", "#e5484d", c.late, [function (r) { return "<b>" + esc(r.who) + '</b><br><span style="color:#7a8499">' + esc(r.sector) + "</span>"; }, function (r) { return esc(r.what); }, function (r) { return '<span style="color:#e5484d">' + sstBr(r.next) + "</span>"; }]) +
    sstTable("Vencem em até " + days + " dias", "#c27c00", c.soon, [function (r) { return "<b>" + esc(r.who) + '</b><br><span style="color:#7a8499">' + esc(r.sector) + "</span>"; }, function (r) { return esc(r.what); }, function (r) { return sstBr(r.next); }]) +
    sstTable("CAT sem número (prazo legal: 1º dia útil)", "#e5484d", c.cat, [function (r) { return "<b>" + esc(r.key) + "</b> " + esc(r.title); }]) +
    sstTable("Retornos de afastamento nos próximos 7 dias", "#2f80ed", c.back, [function (r) { return "<b>" + esc(r.key) + "</b> " + esc(r.title); }, function (r) { return sstBr(r.due) + (r.aso ? ' · <b style="color:#c27c00">agendar ASO de retorno (NR-07)</b>' : ""); }]) +
    sstTable("Ações atrasadas", "#c27c00", c.acts, [function (r) { return "<b>" + esc(r.key) + "</b> " + esc(r.title); }, function (r) { return "desde " + sstBr(r.due); }]);
  var sent = [];
  to.forEach(function (t) {
    var intro = "<p>Olá, " + esc(String(t.name).split(" ")[0]) + "! Este é o resumo do que precisa de atenção em saúde e segurança do trabalho: <b>" + c.late.length + "</b> vencido(s), <b>" + c.soon.length + "</b> a vencer, <b>" + c.cat.length + "</b> CAT pendente(s), <b>" + c.back.length + "</b> retorno(s) e <b>" + c.acts.length + "</b> ação(ões) atrasada(s).</p><p>Convoque antes de vencer – a lista de convocação (CSV) está na aba Vencimentos.</p>";
    var html = sstMailHtml(brand, wsName, "Resumo de alertas", intro, body, link, "Abrir a Central de Saúde");
    var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo;
    MailApp.sendEmail(t.email, "Saúde · " + c.late.length + " vencido(s) e " + c.soon.length + " a vencer · " + wsName, html.replace(/<\/tr>|<\/p>|<br>|<\/h3>/g, "\n").replace(/<\/td>/g, "  ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim(), opt);
    sent.push(t.email);
  });
  return { sent: sent };
}
function sstNotify(req, who, brand) {
  var tok = req.idToken, ws = String(req.ws || "");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(ws)) throw new Error("bad workspace");
  var settings = get("sst/" + ws + "/settings", tok); // proves the caller is a member with the licence
  if (settings === null) throw new Error("not allowed");
  var W = adminGet("workspaces/" + ws) || {};
  if (req.kind === "sst-digest") {
    var S = adminGet("sst/" + ws) || {}, days = [7, 15, 30, 60].indexOf(Number(req.days)) >= 0 ? Number(req.days) : 30;
    var r = sstSendDigest(ws, W, S, brand, days); r.ok = true; r.quota = MailApp.getRemainingDailyQuota(); return r;
  }
  if (req.kind === "sst-record") {
    var rid = String(req.rec || ""); if (!/^[A-Za-z0-9_-]{1,40}$/.test(rid)) throw new Error("bad record");
    var rec = get("sst/" + ws + "/records/" + rid, tok); if (!rec) throw new Error("not allowed");
    if ((settings.notify || {}).instant === false) return { ok: true, sent: [], off: true };
    var to = sstRecipients(W, settings).filter(function (t) { return t.email.toLowerCase() !== String(who.email).toLowerCase(); });
    if (!to.length) return { ok: true, sent: [], empty: true };
    if (!itsmCap("sst-" + ws, { mailCap: 30 }, to.length)) throw new Error("limite diário de e-mails deste workspace atingido");
    var catT = rec.type === "acc" || rec.type === "commute" || rec.type === "disease", link = CFG.site + "sst/?ws=" + encodeURIComponent(ws) + "&rec=" + encodeURIComponent(rid), wsName = (W.info || {}).name || ws;
    var body = '<table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0;background:#f7f8fb;border-radius:10px"><tr><td style="padding:10px 12px"><b>' + esc(rec.key) + "</b> " + esc(rec.title) + '<br><span style="color:#5b6478">' + esc(SST_TYPES[rec.type] || rec.type) + (rec.place ? " · " + esc(rec.place) : "") + (rec.leave ? " · com afastamento" : "") + (rec.absEnd ? " · retorno previsto " + sstBr(rec.absEnd) : "") + "</span></td></tr></table>" +
      (catT ? '<p style="color:#e5484d"><b>CAT:</b> prazo legal até o 1º dia útil seguinte (imediato em caso de óbito) – Lei 8.213/91, art. 22 – e envio ao eSocial (S-2210).</p>' : "") +
      (rec.type === "leave" && Number(rec.daysLost) >= 30 ? '<p style="color:#c27c00">Afastamento de 30 dias ou mais: agende o ASO de retorno antes da volta (NR-07).</p>' : "");
    var sent = [];
    to.forEach(function (t) {
      var html = sstMailHtml(brand, wsName, "Novo registro", "<p>Olá, " + esc(String(t.name).split(" ")[0]) + "! " + esc(who.displayName || String(who.email).split("@")[0]) + " registrou agora:</p>", body, link, "Abrir o registro");
      var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo;
      MailApp.sendEmail(t.email, "Saúde · " + (SST_TYPES[rec.type] || "Registro") + ": " + rec.key + " · " + rec.title, html.replace(/<\/tr>|<\/p>|<br>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim(), opt);
      sent.push(t.email);
    });
    return { ok: true, sent: sent };
  }
  throw new Error("unknown e-mail type");
}
function sstDaily() {
  var all = adminGet("sst") || {}, total = 0;
  Object.keys(all).forEach(function (ws) {
    var S = all[ws] || {}, nt = (S.settings || {}).notify || {}; if (nt.daily === false || !(nt.to || []).length) return;
    var W = adminGet("workspaces/" + ws) || {}, ent = adminGet("entitlements/ws/" + ws + "/sst") || {};
    if (!ent.on || (ent.until && ent.until < Date.now())) return;
    try { total += (sstSendDigest(ws, W, S, CFG.brand, Number(nt.days) || 30).sent || []).length; } catch (e) { console.log("sst " + ws + ": " + e); }
  });
  return total;
}


/* ---- Announcement e-mail to registered users (admin only). The text is read from broadcasts/<id> (written by a
   platform admin), never from the request, and every recipient gets an individual message (no shared To/Cc). */
function platformBroadcast(req, who, brand) {
  if (get("admins/" + key(who.email), req.idToken) !== true) throw new Error("not allowed");
  var id = String(req.id || "");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new Error("bad id");
  var b = get("broadcasts/" + id, req.idToken);
  if (!b || !b.subject || !b.text) throw new Error("broadcast not found");
  var list = [].concat(req.to || []).slice(0, CFG.maxPerCall), sent = [], failed = [];
  var linkify = function (t) { return esc(t).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>'); };
  var html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1d2433;max-width:600px">' +
    String(b.text).split(/\n\s*\n/).map(function (p) { return "<p>" + linkify(p).replace(/\n/g, "<br>") + "</p>"; }).join("") + "</div>" +
    '<div style="max-width:624px;margin:18px 0 0 -24px">' + brandSig(brand, true) + "</div>";
  list.forEach(function (to) {
    to = String(to).toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) { failed.push(to); return; }
    try { var opt = { name: brand, htmlBody: html }; if (CFG.replyTo) opt.replyTo = CFG.replyTo; MailApp.sendEmail(to, String(b.subject), String(b.text) + brandSigText(brand, true), opt); sent.push(to); }
    catch (e) { failed.push(to); }
  });
  return { ok: true, sent: sent, failed: failed, quota: MailApp.getRemainingDailyQuota() };
}
