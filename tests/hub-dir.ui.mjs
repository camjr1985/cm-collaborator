/* Hub – module directory (spaces and items by company inside each module) – UI test with Playwright + Firebase mock.
 * Run: BASE=http://localhost:8766 PW=… node tests/hub-dir.ui.mjs (serve dist/ at the root) */
import fs from "node:fs";
const PW = process.env.PW || "playwright"; const { chromium, devices } = await import(PW + "/index.mjs").catch(() => import("playwright"));
const BASE = process.env.BASE || "http://localhost:8766", SHOTS = process.env.SHOTS || "/tmp/hubdir"; fs.mkdirSync(SHOTS, { recursive: true });
const MOCK = fs.readFileSync(new URL("./mock-firebase.js", import.meta.url), "utf8"), STUB = MOCK + fs.readFileSync(new URL("./site-root.ui.mjs", import.meta.url), "utf8").split("const SDK_STUB = MOCK + `")[1].split("`;")[0];
const k = (e) => e.replace(/\./g, ","), AD = "admin@cm.test", DA = "dono@acme.test", ON = { on: true, plan: "beta" };
const W = (name, own, extra) => ({ info: { name, owner: k(own), ownerEmail: own, ...extra.info }, members: {}, ...extra.d });
const SEED = { admins: { [k(AD)]: true },
  orgs: { acme: { info: { name: "Acme", plan: "team" }, admins: { [k(DA)]: "owner" }, areas: { ti: { name: "TI", order: 1 } }, workspaces: { w1: { name: "PMO" }, w2: { name: "Vazio" }, w4: { name: "Outra equipe" } } }, beta: { info: { name: "Beta Corp", plan: "team" } } },
  userOrgs: { [k(DA)]: { acme: "owner" } }, userWorkspaces: { [k(DA)]: { w1: { name: "PMO", owner: true }, w2: { name: "Vazio", owner: true } } },
  workspaces: { w1: W("PMO", DA, { info: { org: "acme", orgName: "Acme", group: "TI" }, d: { plannings: { p1: { title: "Resultados 2026", method: "hybrid", created: 2 }, p2: { title: "Portfólio em branco", method: "hybrid", created: 3 } }, boards: { b1: { title: "Retrospectiva", template: "blank", created: 1 } }, itsm: { c1: { title: "Central TI", created: 1 } } } }), w2: W("Vazio", DA, { info: { org: "acme", orgName: "Acme" }, d: {} }), w4: { info: { name: "Outra equipe", owner: k("chefe@acme.test"), ownerEmail: "chefe@acme.test", org: "acme", orgName: "Acme" }, members: { [k("ana@acme.test")]: { email: "ana@acme.test", name: "Ana", role: "editor" } }, plannings: { p9: { title: "Plano da equipe", method: "scrum", created: 1 } } }, w3: W("Pessoal", AD, { info: {}, d: { games: { g1: { title: "Turma A", created: 1 } } } }) },
  planning: { p1: { info: { ws: "w1", title: "Resultados 2026", method: "hybrid" }, data: { settings: { prefix: "R", seq: 0 } } } }, boards: { b1: { info: { title: "Retrospectiva", ws: "w1", template: "blank" }, data: {} } }, itsm: { c1: { info: { title: "Central TI", ws: "w1", owner: k(DA) } } },
  entitlements: { ws: { w1: { itsm: ON, sst: ON } } } };
let bad = 0; const errs = [], check = (c, m) => { console.log((c ? "  ✓ " : "  ✗ ") + m); if (!c) bad++; }, b = await chromium.launch();
async function open(user, dev, hash) {
  const ctx = await b.newContext(dev ? { ...devices[dev], locale: "pt-BR" } : { viewport: { width: 1366, height: 860 }, locale: "pt-BR" });
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.route(/gstatic\.com\/firebasejs\//, (r) => r.fulfill({ contentType: "text/javascript", body: /app-compat/.test(r.request().url()) ? MOCK : "" }));
  await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/, (r) => r.fulfill({ contentType: "text/javascript", body: STUB }));
  await ctx.addInitScript(([u, s]) => { if (!localStorage.getItem("mockdb")) localStorage.setItem("mockdb", JSON.stringify(s)); localStorage.setItem("mockuser", u); localStorage.setItem("cmcollab:lang", "pt"); }, [user, SEED]);
  const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/net::ERR|favicon/.test(m.text())) errs.push(m.text()); });
  await p.goto(BASE + "/workspaces/" + (hash || "")); await p.waitForSelector(".mdir"); await p.waitForTimeout(400); return p;
}
const noH = async (p, l) => check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), l + ": sem rolagem horizontal");
const names = (p) => p.$$eval(".mdir-ws li a", (a) => a.map((x) => x.textContent + "→" + x.getAttribute("href")));
const p = await open(AD, null, "");
check(await p.locator(".mdir-tabs a").count() === 5, "início mostra os 5 módulos"); await p.click('.mdir-tabs a[href="#planejamento"]'); await p.waitForSelector(".mdir-b");
check((await names(p)).join() === "Portfólio em branco→../planning/?id=p2,Resultados 2026→../planning/?id=p1,Plano da equipe→../planning/?id=p9", "Planejamento: nomes com link " + (await names(p)).join());
check(/Beta Corp/.test(await p.textContent(".mdir-cos")) && /Acme/.test(await p.textContent(".mdir-cos")), "lista de empresas (inclusive sem espaços)"); await noH(p, "desktop"); await p.screenshot({ path: SHOTS + "/plan.png" });
await p.click('.mdir-cos [data-co="acme"]'); await p.waitForTimeout(200); check(await p.locator(".mdir-ws").count() === 3, "empresa escolhida mostra também o espaço vazio");
for (const [h, n] of [["itsm", "Central TI"], ["colaboracao", "Retrospectiva"], ["saude", "Central de Saúde"]]) { await p.click('.mdir-tabs a[href="#' + h + ':acme"]'); await p.waitForTimeout(200); check((await names(p)).some((x) => x.startsWith(n)), h + ": " + n); }
await p.click('.mdir-tabs a[href="#planejamento:acme"]'); await p.waitForTimeout(200); await p.click('[data-add="w2"]'); await p.waitForSelector("#planForm"); check(await p.inputValue("#planForm [name=ws]") === "w2", "Novo planejamento já no espaço certo"); await p.click("#planX");
await p.click(".modsw-btn"); await p.waitForSelector('[data-app="itsm"]'); await p.click('[data-app="itsm"]'); await p.waitForTimeout(300); check(p.url().endsWith("#itsm") && /ITSM/.test(await p.textContent(".mdir-h h2")), "menu Módulos → ITSM abre a lista");
await p.click(".mdir-tabs [data-home]"); await p.waitForTimeout(200); check(await p.locator(".ws-sec").first().isVisible(), "Ver tudo volta à página completa"); await p.close();
const d = await open(DA, null, "#planejamento"); check((await d.textContent(".mdir-list")).includes("Plano da equipe") && (await names(d)).length === 2, "dono da empresa vê todos os espaços da empresa; o que ainda não abre aparece sem link"); await d.click("[data-space]"); check((await d.$$eval("#spF [name=o] option", (o) => o.map((x) => x.textContent))).join() === "Acme,Sem empresa (pessoal)", "dono só cria na própria empresa");
await d.fill("#spF [name=n]", "Novo Time"); await d.selectOption("#spF [name=o]", "acme"); await d.selectOption("#spF [name=a]", "ti"); await d.click("#spF .primary"); await d.waitForSelector("#spDlg", { state: "detached" }); await d.waitForTimeout(200);
const db = await d.evaluate(() => JSON.parse(localStorage.getItem("mockdb"))), nw = Object.keys(db.workspaces).find((x) => x.startsWith("novo-time")); check(nw && db.workspaces[nw].info.org === "acme" && db.workspaces[nw].info.group === "TI" && db.orgs.acme.workspaces[nw] && /Novo Time/.test(await d.textContent(".mdir-list")), "novo espaço criado na empresa e na área, e aparece na lista"); await d.close();
const c = await open(DA, null, "#empresa:acme"); const tx = await c.textContent(".mdir-b"); await c.screenshot({ path: SHOTS + "/empresa.png", fullPage: true });
check(["Resultados 2026", "Retrospectiva", "Central TI", "Plano da equipe", "Ana", "chefe@acme.test"].every((x) => tx.includes(x)), "visão global: itens de cada módulo e usuários"); await noH(c, "empresa");
await c.click('[data-join="w4"]'); await c.waitForFunction(() => !document.querySelector('[data-join="w4"]')); check(await c.locator('.mdir-sp a[href="../planning/?id=p9"]').count() === 1, "Liberar meu acesso abre o link do espaço");
for (const [item, h, name] of [["../planning/?id=p1", "#planejamento:acme", "Planejamento"], ["../itsm/?id=c1", "#itsm:acme", "ITSM"]]) {
  await c.goto(BASE + "/workspaces/#empresa:acme"); await c.waitForSelector('.mdir-sp a[href="' + item + '"]'); await c.click('.mdir-sp a[href="' + item + '"]'); await c.waitForSelector(".pl-back"); await c.waitForTimeout(500); await c.evaluate(() => { document.querySelectorAll(".pl-modal").forEach((x) => x.remove()); }); await c.click(".pl-back"); await c.waitForSelector(".mdir-b"); check(c.url().endsWith(h) && (await c.textContent(".mdir-h h2")).includes(name), "Voltar 1: item → módulo da empresa (" + h + ")");
  await c.click(".mdir-back"); await c.waitForSelector(".mdir-tiles"); check(c.url().endsWith("#empresa:acme"), "Voltar 2: módulo → visão global da empresa"); }
await c.click('#mdSpaces a:has-text("PMO")'); await c.waitForTimeout(250); check(c.url().endsWith("#espaco:w1") && (await c.textContent(".mdir-b")).includes("Retrospectiva") && !(await c.textContent(".mdir-b")).includes("Plano da equipe"), "clicar no espaço mostra só os módulos e itens dele"); await c.screenshot({ path: SHOTS + "/espaco.png" });
await c.click(".mdir-back"); await c.waitForTimeout(200); check(c.url().endsWith("#empresa:acme"), "Voltar: espaço → empresa");
await c.goto(BASE + "/board/?id=b1"); await c.waitForSelector(".crumbs a"); check((await c.getAttribute(".crumbs a", "href")).endsWith("workspaces/#colaboracao:acme"), "quadro volta para Colaboração da empresa"); await c.close();
const ip = await open(DA, "iPhone 13", "#empresa:acme"); await noH(ip, "iPhone empresa"); await ip.screenshot({ path: SHOTS + "/iphone-empresa.png" }); await ip.close();
const m = await open(DA, "iPhone 13", "#planejamento"); await noH(m, "iPhone"); await m.screenshot({ path: SHOTS + "/iphone.png" }); await m.close();
await b.close(); check(!errs.length, "zero erro no console " + errs.slice(0, 3).join(" | ")); process.exit(bad ? 1 : 0);
