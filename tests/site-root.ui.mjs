/* Site at the domain root (https://cmcollaborator.com) – smoke test with Playwright + Firebase mock.
 * Serves dist/ at "/" (bash scripts/build-dist.sh dist && python3 -m http.server 8766 -d dist) and checks, on desktop 1366 and iPhone 13:
 * zero console errors, no horizontal scroll, no request to /cm-collaborator/…, service worker registered with scope "/".
 * Run: BASE=http://localhost:8766 node tests/site-root.ui.mjs   (PW = path to playwright if not global) */
import fs from "node:fs";
const PW = process.env.PW || "playwright";
const { chromium, devices } = await import(PW.endsWith(".mjs") ? PW : PW + "/index.mjs").catch(() => import("playwright"));
const BASE = process.env.BASE || "http://localhost:8766";
const MOCK = fs.readFileSync(new URL("./mock-firebase.js", import.meta.url), "utf8");
// auth.js loads the reviewed Firebase SDK bundle (assets/js/mfa/sdk.mjs); in the test it is replaced by the same mock as an ES module
const SDK_STUB = MOCK + `
const fb = window.firebase; fb.SDK_VERSION = "13.4.0";
fb.apps.length = 0; fb.apps.push({ name: "[DEFAULT]", auth: function () { return fb.auth(); } });
(function () { // query methods the mock lacks (orderByKey, limitToLast…): return the same ref
  const db = fb.database(), raw = db.ref.bind(db), Q = ["orderByKey", "orderByChild", "orderByValue", "limitToLast", "limitToFirst", "startAt", "endAt", "equalTo"];
  db.ref = function (p) { const r = raw(p); Q.forEach(function (m) { if (!r[m]) r[m] = function () { return r; }; }); return r; };
})();
export const firebase = fb;
export const sdk = { getAuth: function () { return {}; }, isSignInWithEmailLink: function () { return false; }, GoogleAuthProvider: function () {}, OAuthProvider: function () {},
  signInWithPopup: function () { return Promise.reject(new Error("mock")); }, signInWithEmailLink: function () { return Promise.reject(new Error("mock")); } };
export function getApp() { return {}; }
`;
const SHOTS = process.env.SHOTS || "/tmp/root-shots";
fs.mkdirSync(SHOTS, { recursive: true });

const ADMIN = "admin@cm.test";
const key = (e) => e.toLowerCase().replace(/\./g, ",");
const SEED = {
  admins: { [key(ADMIN)]: true },
  workspaces: { ws1: { info: { name: "Workspace de teste", owner: key(ADMIN), ownerEmail: ADMIN, area: "general" }, members: {}, boards: { b1: { title: "Quadro de teste", template: "blank" } }, plannings: { p1: { title: "Planejamento de teste", method: "scrum" } }, itsm: { c1: { title: "Central de teste" } } } },
  userWorkspaces: { [key(ADMIN)]: { ws1: { name: "Workspace de teste", owner: true } } },
  boards: { b1: { info: { title: "Quadro de teste", ws: "ws1", template: "blank", createdBy: ADMIN }, data: { meta: { template: "blank-v1", bg: "light" }, stickies: { s1: { id: "s1", type: "sticky", x: 100, y: 100, w: 190, h: 130, text: "Olá", color: "#F2D585", z: 1 } } } } },
  planning: { p1: { info: { title: "Planejamento de teste", ws: "ws1", method: "scrum", createdBy: ADMIN } } },
  itsm: { c1: { info: { title: "Central de teste", ws: "ws1", owner: key(ADMIN), createdBy: ADMIN } } },
  entitlements: { ws: { ws1: { itsm: { on: true, plan: "beta" }, game: { on: true, plan: "beta" } } } }
};
const PAGES = [
  ["início", "/"], ["beta", "/beta/?lang=pt"], ["preços", "/pricing/"], ["workspaces", "/workspaces/"], ["quadro", "/board/?id=b1"],
  ["planning", "/planning/?id=p1"], ["admin", "/admin/"], ["game", "/game/?new=1&ws=ws1"], ["itsm", "/itsm/?id=c1"]
];

let failures = 0;
function check(cond, msg) { if (cond) console.log("  ✓ " + msg); else { failures++; console.log("  ✗ " + msg); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
for (const dev of ["desktop", "iPhone 13"]) {
  console.log("== " + dev);
  const ctx = await browser.newContext(dev === "desktop" ? { viewport: { width: 1366, height: 860 }, locale: "pt-BR" } : { ...devices[dev], locale: "pt-BR" });
  await ctx.route(/gstatic\.com\/firebasejs\//, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: MOCK }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: "text/css", body: "" }));
  await ctx.route(/script\.google(usercontent)?\.com/, (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) }));
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/, (r) => r.fulfill({ contentType: "text/javascript", body: SDK_STUB }));
  await ctx.addInitScript(([u, seed]) => {
    if (!localStorage.getItem("mockdb")) localStorage.setItem("mockdb", JSON.stringify(seed));
    localStorage.setItem("mockuser", u);
    localStorage.setItem("cmcollab:lang", "pt");
  }, [ADMIN, SEED]);
  const p = await ctx.newPage();
  let errors = [], legacy = [];
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => { if (/\/cm-collaborator\//.test(new URL(r.url()).pathname)) legacy.push(r.url()); });
  for (const [label, path] of PAGES) {
    errors = []; legacy = [];
    const res = await p.goto(BASE + path, { waitUntil: "load" });
    await sleep(1800);
    const w = await p.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    await p.screenshot({ path: SHOTS + "/" + dev.replace(/\s/g, "") + "-" + label + ".png" });
    check(res && res.ok(), label + " – carrega (" + (res && res.status()) + ")");
    check(errors.length === 0, label + " – sem erro no console" + (errors.length ? ": " + errors.slice(0, 2).join(" | ").slice(0, 240) : ""));
    const login = await p.evaluate(() => /Faça login para continuar|É preciso entrar|Entrar com Google/i.test(document.body.innerText));
    if (!/^\/(beta|pricing)?\/?(\?|$)/.test(path)) check(!login, label + " – sessão iniciada (conteúdo da página, não a tela de login)");
    const shown = await p.evaluate(() => (document.body.innerText.match(/[^\n]*(?:is not a function|is not defined|Cannot read properties)[^\n]*/) || [""])[0]);
    check(!shown, label + " – nenhum erro exibido na página" + (shown ? ": " + shown.slice(0, 160) : ""));
    check(w[0] <= w[1] + 1, label + " – sem rolagem horizontal (" + w[0] + " ≤ " + w[1] + ")");
    check(legacy.length === 0, label + " – nenhum pedido a /cm-collaborator/" + (legacy.length ? ": " + legacy[0] : ""));
  }
  const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration("/"); return r ? new URL(r.scope).pathname : null; });
  check(sw === "/", "service worker registado no scope / (" + sw + ")");
  await ctx.close();
}
await browser.close();
console.log(failures ? "FALHAS: " + failures : "OK – todos os testes passaram");
process.exit(failures ? 1 : 0);
