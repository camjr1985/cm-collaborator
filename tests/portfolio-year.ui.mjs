/* Planning · Portfolio by year (January to December), cancelled projects and raw GLPI CSV – UI test with synthetic data.
 * Run: python3 -m http.server 8765 (repo root) & PW=… node tests/portfolio-year.ui.mjs   (CSV=/path/export.csv tests a real export too) */
import fs from "node:fs";
const PW = process.env.PW || "playwright";
const { chromium, devices } = await import(PW + "/index.mjs").catch(() => import("playwright"));
const BASE = process.env.BASE || "http://localhost:8765", SHOTS = process.env.SHOTS || "/tmp/pfy"; fs.mkdirSync(SHOTS, { recursive: true });
const MOCK = fs.readFileSync(new URL("./mock-firebase.js", import.meta.url), "utf8"), STUB = MOCK + fs.readFileSync(new URL("./site-root.ui.mjs", import.meta.url), "utf8").split("const SDK_STUB = MOCK + `")[1].split("`;")[0], U = "admin@cm.test", K = U.replace(/\./g, ",");
const H = ["Nome", "Plug-ins - Projeto - Localização", "Estado", "Percentual finalizado", "Grupo gerente", "Última atualização", "Data planejada para começo", "Data real do começo", "Data planejada para fim", "Data real de fim", "Plug-ins - Projeto - Nível"];
const R = [
  ["A (1)", "U1", "ENCERRADO", "%100", "4 - PROJETOS", "30-03-2026 10:00", "10-01-2026 12:00", "12-01-2026 12:00", "31-03-2026 12:00", "29-03-2026 12:00", "Estratégico"],
  ["B (2)", "U1", "CANCELADO", "%30", "2 - PROTHEUS ERP", "07-04-2026 10:00", "", "", "", "06-04-2026 12:00", "Tático"],
  ["C (3)", "U2", "PROCESSANDO", "%40", "2 - PROTHEUS ERP", "07-10-2026 10:00", "01-09-2026 12:00", "01-09-2026 12:00", "31-12-2026 12:00", "", "Operacional"],
  ["D (4)", "U2", "ENCERRADO", "%0", "1 - INFRAESTRUTURA", "27-10-2026 08:00", "", "", "", "", "Operacional"],
  ["E (5)", "U2", "ENCERRADO", "%100", "1 - INFRAESTRUTURA", "27-10-2026 08:00", "", "", "", "15-05-2025 12:00", "Operacional"],
  ["F (6)", "U2", "BACKLOG", "%0", "1 - INFRAESTRUTURA", "27-10-2026 08:00", "", "", "", "", "Operacional"]];
const CSV = [H, ...R].map((r) => r.map((x) => '"' + x + '"').join(";")).join("\r\n");
const SEED = { admins: { [K]: true }, workspaces: { ws1: { info: { name: "WS", owner: K, ownerEmail: U }, plannings: { p1: { title: "P", method: "hybrid", created: 1 } } } }, planning: { p1: { info: { ws: "ws1", title: "P", method: "hybrid" }, data: { settings: { prefix: "P", seq: 0, portfolio: { on: true, org: "ORG" } } } } } };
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
const tiles = (p) => p.$$eval(".pf-tiles:not(.small) .pf-tile", (t) => Object.fromEntries(t.map((x) => [x.querySelector(".pf-tl").textContent, +x.querySelector("b").textContent])));
const noH = async (p, l) => check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), l + ": sem rolagem horizontal");
async function run(name, csv, want) {
  const p = await open();
  await p.evaluate(() => window.CMPortfolio.importDialog()); await new Promise((r) => setTimeout(r, 400)); await p.fill("#pfImp [name=ref]", "2026-12-22"); await p.fill("#pfImp [name=year]", "2026");
  await p.setInputFiles("#pfImp input[type=file]", { name: "x.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  const nItems = () => p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("mockdb")).planning.p1.data.items || {}).length);
  await p.waitForSelector("#pfGo:enabled"); await p.click("#pfGo"); await p.waitForSelector("[data-col]");
  check(await p.inputValue('[data-col="unit"]') === "Plug-ins - Projeto - Localização" && await p.inputValue('[data-col="state"]') === "Estado", name + " etapa Colunas: reconhecidas sozinhas"); await p.screenshot({ path: SHOTS + "/" + name + "-imp1.png" });
  await p.selectOption('[data-col="state"]', ""); check(await p.isDisabled("#pfGo"), name + ": sem coluna de status não avança"); await p.selectOption('[data-col="state"]', "Estado");
  await p.click("#pfGo"); await p.waitForSelector("[data-st]"); await p.screenshot({ path: SHOTS + "/" + name + "-imp2.png" });
  const stv = await p.$$eval("[data-st]", (x) => Object.fromEntries(x.map((e) => [e.getAttribute("aria-label"), e.options[e.selectedIndex].text]))); check(stv.PROCESSANDO === "Em andamento" && stv.CANCELADO === "Cancelado", name + " etapa Status: " + JSON.stringify(stv));
  await p.click("#pfGo"); await p.waitForSelector(".pf-prev"); check(await nItems() === 0, name + " etapa Revisão: nada gravado antes de confirmar"); await p.screenshot({ path: SHOTS + "/" + name + "-imp3.png" });
  await p.click("#pfBack"); await p.selectOption('[data-st][aria-label="PROCESSANDO"]', "blocked"); await p.click("#pfGo"); check(/Em andamento\s*0/.test(await p.textContent(".pf-prev")), name + ": mudar o status muda a revisão"); await p.click("#pfBack"); await p.selectOption('[data-st][aria-label="PROCESSANDO"]', "doing"); await p.click("#pfGo"); await p.click("#pfGo"); await p.waitForSelector("#pfYear", { timeout: 6000 }).catch(async (e) => { console.log(errors, (await p.locator("#pfImp").textContent().catch(() => "")).slice(0, 900), await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.mockdb).planning).slice(0, 900))); throw e; }); await p.waitForTimeout(300);
  const t = await tiles(p); console.log(name, JSON.stringify(t)); if (want) check(JSON.stringify(t) === JSON.stringify(want), "cartões");
  const sum = await p.$$eval(".pf-ys tbody tr", (r) => r.map((x) => [...x.cells].map((c) => c.textContent).join("|"))); console.log(sum.join("\n"));
  await noH(p, name + " macro"); await p.screenshot({ path: SHOTS + "/" + name + "-macro.png", fullPage: true });
  for (const orient of ["landscape", "portrait"]) {
    const html = await p.evaluate((o) => window.CMPortfolio.pdfHtml({ orient: o, pages: "all", wm: {} }), orient);
    const pp = await p.context().newPage(); await pp.setContent(html); await pp.emulateMedia({ media: "print" }); fs.writeFileSync(SHOTS + "/" + name + "-" + orient + ".pdf", await pp.pdf({ preferCSSPageSize: true, printBackground: true }));
    const ov = await pp.evaluate(() => [...document.querySelectorAll(".pg")].map((g) => Math.round(g.querySelector(".pn").getBoundingClientRect().top - g.querySelector(".ct").getBoundingClientRect().bottom)));
    check(ov.every((x) => x >= 0), name + " PDF " + orient + ": nada cortado (folga em px por página: " + ov.join(",") + ")");
    const wide = await pp.evaluate(() => [...document.querySelectorAll(".pg")].map((g, i) => { const c = g.querySelector(".ct").getBoundingClientRect().right; return [...g.querySelectorAll("table,.kp>div,.kp span,.bar,td,th")].some((e) => e.getBoundingClientRect().right > c + 1 || (e.tagName === "SPAN" && e.scrollWidth > e.clientWidth + 1)) ? i + 1 : 0; }).filter(Boolean));
    check(!wide.length, name + " PDF " + orient + ": nada passa da margem direita " + (wide.length ? "(páginas " + wide + ")" : ""));
    const fs8 = await pp.evaluate(() => Math.min(...[...document.querySelectorAll("td,th,.kp span,.ft")].map((e) => parseFloat(getComputedStyle(e).fontSize)))); check(fs8 >= 9.9, name + " PDF " + orient + ": texto de pelo menos 7,5 pt");
    const yr = await pp.evaluate(() => document.querySelectorAll("table.yt tbody tr:not(.g)").length); check(yr === t.Total, name + " PDF " + orient + ": todos os projetos em janeiro a dezembro (" + yr + ")");
    await pp.close();
  }
  return { p, sum };
}
const { p, sum } = await run("sint", CSV, { Total: 5, "Em andamento": 1, Bloqueado: 0, Backlog: 1, "Concluído": 2, Cancelado: 1, "Estratégico": 1, "Tático": 1, Operacional: 3 });
check(sum[0].startsWith("Iniciados|1|") && sum[2].split("|")[3] === "1" && sum[3].split("|")[4] === "1", "iniciado em jan, concluído em mar, cancelado em abr");
check(sum[1] === "Ativos no mês|1|1|1|1|–|–|–|–|1|1|1|1|–", "ativos por mês");
check(await p.locator("text=E (5)").count() === 0, "encerrado em 2025 fica fora");
await p.click('.pf-ycol[data-f="closeM=2026-03"]'); await p.waitForTimeout(150); check((await tiles(p)).Total === 1, "clicar em março filtra");
await p.click("[data-clear]"); await p.click('.pf-yt tr.grp[data-island="Sistemas"]'); await p.waitForTimeout(150); check((await tiles(p)).Total === 2 && await p.locator("#pfYear").count() === 1, "drill-down na ilha");
await p.click('.pf-yt tr[data-open]:has-text("C (3)")'); await p.waitForSelector(".pf-kv"); check(/Em andamento/.test(await p.textContent(".pf-kv")) && /31\/12\/2026/.test(await p.textContent(".pf-kv")), "drill-down no projeto, com datas do GLPI");
const db = await p.evaluate(() => JSON.parse(localStorage.getItem("mockdb"))); await p.close();
const q = await open(null, db); await q.evaluate(() => window.CMPortfolio.importDialog()); await new Promise((r) => setTimeout(r, 400)); const odd = CSV.replace("BACKLOG", "EM HOMOLOGACAO").replace("Estado", "Fase");
await q.setInputFiles("#pfImp input[type=file]", { name: "y.csv", mimeType: "text/csv", buffer: Buffer.from(odd) }); await q.waitForSelector("#pfGo:enabled"); await q.click("#pfGo"); check(await q.isDisabled("#pfGo") && await q.locator("tr.miss").count() === 1, "coluna de status com outro nome: pede para escolher");
await q.selectOption('[data-col="state"]', "Fase"); await q.click("#pfGo"); check(await q.isDisabled("#pfGo"), "status desconhecido: pede para escolher"); await q.selectOption('[data-st][aria-label="EM HOMOLOGACAO"]', "doing"); await q.click("#pfGo"); check(/1 mudam de status/.test(await q.textContent(".pf-prev")), "reimportação mostra quantos mudam de status"); await q.click("#pfGo"); await q.waitForTimeout(500);
const d2 = await q.evaluate(() => JSON.parse(localStorage.getItem("mockdb")).planning.p1.data); check(Object.values(d2.items).find((i) => i.pf && i.pf.id === "6").status === "doing" && d2.settings.portfolio.cols.state === "Fase", "escolhas aplicadas e guardadas para a próxima importação"); await q.close();
{ const c = await open(null, db), r = await c.evaluate(() => { const P = window.CMPortfolio._parse, m = {}; return ["2026-07-15 16:58", "2025-07-15 16:58", ""].map((d) => { const x = P([{ Nome: "Z (9)", Estado: "ENCERRADO", "Data de criação": d, "Data real de fim": "2025-08-20 12:00" }], m).rows[0]; return window.CMPortfolio._inYear(x, 2026); }); }); check(JSON.stringify(r) === "[true,false,false]", "ano: vale a data de criação; sem ela, a de encerramento"); await c.close(); }
const n = await open(null, db); await n.click('[data-act="newpf"]'); await n.fill("#pfNew [name=t]", "Portfólio do Daniel"); await n.click("#pfNew .primary"); await n.waitForURL(/portfolio-do-daniel/); await n.waitForSelector(".pf .pl-empty"); await n.waitForSelector("#pfSw");
check(await n.locator("#pfSw option").count() === 2, "novo portfólio em branco, com seletor dos 2"); await n.evaluate(() => window.CMPortfolio.importDialog()); await new Promise((r) => setTimeout(r, 400));
await n.setInputFiles("#pfImp input[type=file]", { name: "z.csv", mimeType: "text/csv", buffer: Buffer.from(CSV.replace("PROCESSANDO", "BLOQUEADO")) }); await n.waitForSelector("#pfGo:enabled"); for (let i = 0; i < 4; i++) { await n.click("#pfGo"); await n.waitForTimeout(150); } await n.waitForSelector(".pf-tiles");
await n.click('[data-act="compare"]'); await n.waitForSelector(".pf-cmpt"); const ct = await n.$$eval(".pf-cmpt tbody tr", (r) => r.map((x) => [...x.cells].map((c) => c.textContent).join("|"))); check(ct[0] === "Total|5|5|0" && ct.includes("Bloqueado|1|0|-1") && ct.includes("Em andamento|0|1|+1"), "comparação: " + ct.slice(0, 4).join(" ; ")); await n.screenshot({ path: SHOTS + "/cmp.png" });
await n.click("[data-close]"); await n.selectOption("#pfSw", "p1"); await n.waitForURL(/id=p1/); await n.waitForSelector(".pf-tiles"); check((await tiles(n)).Total === 5, "trocar de portfólio pelo seletor; o original não mudou"); await n.close();
const m = await open("iPhone 13", db); await m.waitForSelector("#pfYear"); await noH(m, "iPhone macro"); await m.evaluate(() => window.CMPortfolio.importDialog()); await new Promise((r) => setTimeout(r, 400)); await m.setInputFiles("#pfImp input[type=file]", { name: "x.csv", mimeType: "text/csv", buffer: Buffer.from(CSV) }); await m.waitForSelector("#pfGo:enabled"); await m.click("#pfGo"); await m.waitForSelector("[data-col]"); await noH(m, "iPhone revisão de colunas"); check(await m.evaluate(() => { const c = document.querySelector(".pf-impcard").getBoundingClientRect().right; return [...document.querySelectorAll(".pl-row-end button:not([hidden])")].every((b) => b.getBoundingClientRect().right <= c); }), "iPhone: botões dentro da tela"); await m.screenshot({ path: SHOTS + "/iphone-imp.png" }); await m.close();
if (process.env.CSV) { const r = await run("real", fs.readFileSync(process.env.CSV, "utf8")); await r.p.click('.pf-yt tr.grp >> nth=3'); await r.p.waitForTimeout(150); await noH(r.p, "ilha"); await r.p.screenshot({ path: SHOTS + "/real-ilha.png", fullPage: true }); await r.p.close(); }
await b.close(); check(!errors.length, "zero erro no console " + errors.slice(0, 3).join(" | ")); process.exit(bad ? 1 : 0);
