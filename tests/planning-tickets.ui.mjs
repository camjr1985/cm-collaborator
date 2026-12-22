/* Planning · Tickets (support results of a year) – UI test with synthetic data.
 * Run: python3 -m http.server 8765 (repo root) & PW=… node tests/planning-tickets.ui.mjs   (XLSX=/path/export.xlsx also tests a real export) */
import fs from "node:fs";
const PW = process.env.PW || "playwright";
const { chromium, devices } = await import(PW + "/index.mjs").catch(() => import("playwright"));
const BASE = process.env.BASE || "http://localhost:8765", SHOTS = process.env.SHOTS || "/tmp/pfy"; fs.mkdirSync(SHOTS, { recursive: true });
const MOCK = fs.readFileSync(new URL("./mock-firebase.js", import.meta.url), "utf8"), STUB = MOCK + fs.readFileSync(new URL("./site-root.ui.mjs", import.meta.url), "utf8").split("const SDK_STUB = MOCK + `")[1].split("`;")[0], U = "admin@cm.test", K = U.replace(/\./g, ",");
const SEED = { admins: { [K]: true }, workspaces: { ws1: { info: { name: "WS", owner: K, ownerEmail: U }, plannings: { p1: { title: "P", method: "hybrid", created: 1 } } } }, planning: { p1: { info: { ws: "ws1", title: "P", method: "hybrid" }, data: { settings: { portfolio: { on: true, year: 2026, org: "ORG", ref: "2026-12-22" } }, items: { a: { type: "task", title: "Projeto A", status: "doing", pf: { id: "1", island: "Sistemas", level: "Estratégico" } } } } } } };
let bad = 0; const errors = [], check = (c, m) => { console.log((c ? "  ✓ " : "  ✗ ") + m); if (!c) bad++; };
const b = await chromium.launch();
async function open(dev, db) {
  const ctx = await b.newContext(dev ? { ...devices[dev], locale: "pt-BR" } : { viewport: { width: 1366, height: 860 }, locale: "pt-BR" });
  await ctx.route(/gstatic\.com\/firebasejs\//, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/firebase-app-compat\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: MOCK }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: "text/css", body: "" }));
  await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/, (r) => r.fulfill({ contentType: "text/javascript", body: STUB }));
  await ctx.addInitScript(([u, s]) => { if (!localStorage.getItem("mockdb")) localStorage.setItem("mockdb", JSON.stringify(s)); localStorage.setItem("mockuser", u); localStorage.setItem("cmcollab:lang", "pt"); }, [U, db || SEED]);
  const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/net::ERR|favicon/.test(m.text())) errors.push(m.text()); });
  await p.goto(BASE + "/planning/?id=p1"); await p.waitForSelector(".pf", { timeout: 9000 }).catch(async (e) => { console.log(errors, (await p.textContent("body")).slice(0, 300)); throw e; }); return p;
}
const noH = async (p, l) => check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), l + ": sem rolagem horizontal");
const H = ["Número do Chamado", "Título", "Entidade", "Data de Abertura", "Status", "Tipo", "Requerente", "Técnico", "Prioridade", "Urgência", "Localização", "Última Atualização", "Categoria", "Grupo Técnico", "Data de Fechamento", "Data de Solução"];
const T = (id, t, e, o, s, y, c, x, r) => [id, t, e, o, s, y, "Pessoa Secreta", "tec1", "Alta", "Alta", "SALA 1", "2026-12-01 10:00:00", c, "N1", x, r];
const R = [
  T("1", "Rede &#62; lenta 123.456.789-09", "FUNDACAO X", "2026-01-10 08:00:00", "Fechado", "Incidente", "REDE > WIFI", "2026-01-12 08:00:00", "2026-01-10 10:00:00"),
  T("2", "Acesso ana@x.com.br", "FUNDACAO X > HOSPITAL A", "2026-01-31 23:00:00", "Fechado", "Requisição", "ACESSO", "2026-02-05 08:00:00", "2026-02-02 23:00:00"),
  T("3", "Troca", "FUNDACAO X > HOSPITAL A", "2026-03-01 08:00:00", "Pendente", "Requisição", "REDE > CABO", "", ""),
  T("4", "Novo", "FUNDACAO X > HOSPITAL A", "2026-12-20 08:00:00", "Em atendimento (atribuído)", "Incidente", "REDE", "", ""),
  T("5", "Velho", "FUNDACAO X", "2025-12-20 08:00:00", "Fechado", "Incidente", "REDE", "2025-12-21 08:00:00", "2025-12-21 08:00:00")];
const B = T("6", "", "FUNDACAO X", "2026-04-16 16:52:01", "Solucionado", "Requisição", "ACESSO", "", "2026-04-22 13:39:23"); /* title broken in two lines */
const CSV = [H, ...R, ["6", "assinatura (", ...Array(14).fill("")], ["continua)", ...B.slice(2), ""]].map((r) => r.map((x) => '"' + x + '"').join(";")).join("\n");
const tiles = (p) => p.$$eval("#view .pf-tile", (t) => Object.fromEntries(t.map((x) => [x.querySelector(".pf-tl").textContent, x.querySelector("b").textContent])));
async function load(p, file) {
  await p.click('.pl-tabs [data-view="tickets"]'); await p.click('[data-act="imp"]'); const t0 = Date.now(); await p.setInputFiles("#tkImp [name=file]", file); await p.waitForSelector("#tkGo:enabled", { timeout: 90000 }); console.log("  leitura", Date.now() - t0, "ms");
  await p.click("#tkGo"); await p.waitForSelector("[data-col]"); await p.screenshot({ path: SHOTS + "/imp1.png" }); await p.click("#tkGo"); await p.waitForSelector("[data-st]"); await p.screenshot({ path: SHOTS + "/imp2.png" }); await p.click("#tkGo"); await p.waitForSelector("#tkTitle"); await p.screenshot({ path: SHOTS + "/imp3.png" });
  check(!(await p.evaluate(() => (JSON.parse(localStorage.getItem("mockdb")).planning.p1.data.settings.tickets || {}).on)), "nada gravado antes de confirmar");
}
async function pdfs(p, name, pages) {
  for (const orient of ["landscape", "portrait"]) {
    const html = await p.evaluate(([o, g]) => window.CMPortfolio.pdfHtml({ orient: o, pages: g, wm: {} }), [orient, pages]); const pp = await p.context().newPage(); await pp.setContent(html); await pp.emulateMedia({ media: "print" }); fs.writeFileSync(SHOTS + "/" + name + "-" + orient + ".pdf", await pp.pdf({ preferCSSPageSize: true, printBackground: true }));
    const r = await pp.evaluate(() => [...document.querySelectorAll(".pg")].map((g) => { const c = g.querySelector(".ct").getBoundingClientRect(); return [Math.round(g.querySelector(".pn").getBoundingClientRect().top - c.bottom), [...g.querySelectorAll("table,.kp>div,.kp b,.kp span,td,th")].some((e) => e.getBoundingClientRect().right > c.right + 1 || e.scrollWidth > e.clientWidth + 2 && e.clientWidth)]; }));
    check(r.length && r.every((x) => x[0] >= 0 && !x[1]), name + " PDF " + orient + ": nada cortado " + JSON.stringify(r)); await pp.close();
  }
}
const p = await open(); check(await p.locator('.pl-tabs [data-view="tickets"]').count() === 1, "aba Chamados na visão do ano");
await load(p, { name: "x.csv", mimeType: "text/csv", buffer: Buffer.from(CSV) });
const rv = await p.textContent(".pf-prev"); check(/5 chamados de 2026/.test(rv) && /1 de outros anos/.test(rv) && /1 chamado\(s\) quebrado/.test(rv), "revisão: 5 de 2026, 1 de 2025 fora, 1 recomposto");
await p.fill("#tkTitle", "Resultados Suporte · Teste 2026"); await p.click("#tkGo"); await p.waitForSelector("#tkList");
let t = await tiles(p); console.log(" ", JSON.stringify(t)); check(t.Total === "5" && t["Em aberto"] === "2" && t.Pendente === "1" && t.Solucionado === "1" && t.Fechado === "2" && t["Abertos há mais de 30 dias"] === "1" && t.Resolvidos === "60%", "cartões");
const mt = await p.$$eval(".tk-mt tbody tr", (r) => r.map((x) => [...x.cells].map((c) => c.textContent).join("|"))); console.log("  " + mt.join("\n  "));
check(mt[0] === "Abertos|2|0|1|1|0|0|0|0|0|0|0|1|5" && mt[3] === "Resolvidos|1|1|0|1|0|0|0|0|0|0|0|0|3" && mt[4] === "Em aberto no fim do mês|1|0|1|1|1|1|1|1|1|1|1|2|–", "janeiro a dezembro");
const raw = await p.evaluate(() => localStorage.getItem("mockdb")); const txt = await p.textContent("#tkList"); check(!/Secreta|123\.456|ana@x/.test(txt + raw) && /\[CPF\]/.test(txt) && /Rede > lenta/.test(txt) && /assinatura \( continua\)/.test(txt), "sem requerente, CPF nem e-mail; título recomposto");
await p.click('[data-set="e"][data-v="HOSPITAL A"]'); check((await tiles(p)).Total === "3" && await p.locator('[data-set="l"]').count() === 1, "unidade → locais"); await p.click('[data-set="c"][data-v="REDE"]'); check((await tiles(p)).Total === "2" && await p.locator('[data-set="c"][data-v="REDE > CABO"]').count() === 1, "categoria → subcategorias, com filtros somados");
await p.click('[data-act="clear"]'); await p.click('.tk-yc [data-v="0"]'); check((await tiles(p)).Total === "2", "clicar em janeiro filtra"); await p.click('[data-act="clear"]'); await p.fill("#tkQ", "assinatura"); await p.waitForTimeout(500); check((await tiles(p)).Total === "1", "pesquisa");
await p.reload(); await p.waitForSelector("#tkList"); check((await tiles(p)).Total === "5", "recarregar lê do banco"); await p.click('.pl-tabs [data-view="portfolio"]'); check(/Resultados Suporte · Teste 2026/.test(await p.textContent("#pfTickets")), "cartão no Portfólio"); await p.click("[data-go-tk]"); await p.waitForSelector("#tkList"); await pdfs(p, "sint", "all");
const db = JSON.parse(await p.evaluate(() => localStorage.getItem("mockdb"))); await p.close();
for (const d of ["iPhone 13"]) { const m = await open(d, db); await m.click('.pl-tabs [data-view="tickets"]'); await m.waitForSelector("#tkList"); await noH(m, d); await m.close(); }
if (process.env.XLSX) {
  const q = await open(); await load(q, process.env.XLSX); console.log("  " + (await q.textContent(".pf-prev")).slice(0, 400)); if (process.env.TITLE) await q.fill("#tkTitle", process.env.TITLE); const t0 = Date.now(); await q.click("#tkGo"); await q.waitForSelector("#tkList", { timeout: 60000 }); console.log("  gravar", Date.now() - t0, "ms", JSON.stringify(await tiles(q)));
  console.log("  " + (await q.$$eval(".tk-mt tbody tr", (r) => r.map((x) => [...x.cells].map((c) => c.textContent).join("|")))).join("\n  ")); const d2 = JSON.parse(await q.evaluate(() => localStorage.getItem("mockdb"))); console.log("  tamanho", d2.planning.p1.tickets.z.length, "resumo", d2.planning.p1.data.settings.tickets.sum.length);
  await noH(q, "real"); await q.setViewportSize({ width: 1366, height: 3300 }); await q.waitForTimeout(3200); await q.screenshot({ path: SHOTS + "/real.png", fullPage: true }); const t1 = Date.now(); await q.click('.tk-yc [data-v="3"]'); console.log("  filtro", Date.now() - t1, "ms"); await pdfs(q, "real", "tickets");
  await q.click('.pl-tabs [data-view="portfolio"]'); await q.screenshot({ path: SHOTS + "/real-pf.png", fullPage: true }); await q.close();
  const m = await open("iPhone 13", d2); await m.click('.pl-tabs [data-view="tickets"]'); await m.waitForSelector("#tkList"); await noH(m, "real iPhone"); await m.screenshot({ path: SHOTS + "/real-m.png", fullPage: true }); await m.close();
}
check(!errors.length, "sem erros no console " + errors.slice(0, 3).join(" | ")); await b.close(); console.log(bad ? bad + " FALHA(S)" : "OK"); process.exit(bad ? 1 : 0);
