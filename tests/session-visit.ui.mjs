/* Login per visit: a Firebase session restored from an earlier visit (no cm_visit cookie) is signed out and the
 * login screen appears; inside the visit the session stays (reload keeps the user signed in).
 * Run: BASE=http://localhost:8766 PW=<playwright> node tests/session-visit.ui.mjs (serve dist/ at the root) */
import fs from "node:fs";
const PW = process.env.PW || "playwright";
const { chromium } = await import(PW.endsWith(".mjs") ? PW : PW + "/index.mjs").catch(() => import("playwright"));
const BASE = process.env.BASE || "http://localhost:8766";
const MOCK = fs.readFileSync(new URL("./mock-firebase.js", import.meta.url), "utf8");
const site = fs.readFileSync(new URL("./site-root.ui.mjs", import.meta.url), "utf8");
const STUB = MOCK + site.split("const SDK_STUB = MOCK + `")[1].split("`;")[0];
const SEED = { admins: {}, workspaces: { w1: { info: { name: "Teste", owner: "u@cm,test" }, members: {} } }, userWorkspaces: { "u@cm,test": { w1: { name: "Teste", owner: true } } } };
const browser = await chromium.launch(); let fail = 0;
async function run(newVisit) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route(/gstatic\.com\/firebasejs\//, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: MOCK }));
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/, (r) => r.fulfill({ contentType: "text/javascript", body: STUB }));
  await ctx.addInitScript(([s, nv]) => { if (nv) window.__NEW_VISIT = true; if (!localStorage.getItem("mockdb")) { localStorage.setItem("mockdb", JSON.stringify(s)); localStorage.setItem("mockuser", "u@cm.test"); } localStorage.setItem("cmcollab:lang", "pt"); }, [SEED, newVisit]);
  const p = await ctx.newPage();
  await p.goto(BASE + "/workspaces/"); await p.waitForTimeout(2000);
  const login1 = await p.evaluate(() => /Continuar com Google|Entrar com Google|Faça login|É preciso entrar/i.test(document.body.innerText)); if (process.env.DBG) console.log(await p.evaluate(() => [document.cookie, localStorage.getItem("mockuser"), document.querySelector("main") ? document.querySelector("main").innerText.slice(0, 300) : ""]));
  await p.reload(); await p.waitForTimeout(1500);
  const login2 = await p.evaluate(() => /Continuar com Google|Entrar com Google|Faça login|É preciso entrar/i.test(document.body.innerText));
  await ctx.close(); return [login1, login2];
}
const same = await run(false); console.log("same visit → signed in, reload keeps it:", same);
if (same[0] || same[1]) fail++;
const reopened = await run(true); console.log("reopened browser → login asked:", reopened);
if (!reopened[0] || !reopened[1]) fail++;
await browser.close(); console.log(fail ? "FAIL" : "OK"); process.exit(fail ? 1 : 0);
