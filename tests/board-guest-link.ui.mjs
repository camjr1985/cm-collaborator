/* Board participation by link – interface test (Playwright + Firebase mock). Rules are tested in board-guest-link.rules.test.cjs;
 * here a small __DENY function mirrors them so the client flows can be checked end to end.
 * Run: bash scripts/build-dist.sh dist && python3 -m http.server 8766 -d dist
 *      BASE=http://localhost:8766 PW=/opt/npm-tools/node_modules/playwright node tests/board-guest-link.ui.mjs */
import fs from "node:fs";
const PW = process.env.PW || "playwright";
const { chromium, devices } = await import(PW.endsWith(".mjs") ? PW : PW + "/index.mjs").catch(() => import("playwright"));
const BASE = process.env.BASE || "http://localhost:8766";
const MOCK = fs.readFileSync(new URL("./mock-firebase.js", import.meta.url), "utf8");
const SDK_STUB = MOCK + `
const fb = window.firebase; fb.SDK_VERSION = "13.4.0";
fb.apps.length = 0; fb.apps.push({ name: "[DEFAULT]", auth: function () { return fb.auth(); } });
(function () {
  const db = fb.database(), raw = db.ref.bind(db), Q = ["orderByKey", "orderByChild", "orderByValue", "limitToLast", "limitToFirst", "startAt", "endAt", "equalTo"];
  db.ref = function (p) { const r = raw(p); Q.forEach(function (m) { if (!r[m]) r[m] = function () { return r; }; }); return r; };
  const a = fb.auth();
  a.setPersistence = function () { return Promise.resolve(); };
  a.signInAnonymously = function () {
    const u = { uid: "anon-" + Math.random().toString(36).slice(2, 8), isAnonymous: true, email: null, emailVerified: false, getIdToken: function () { return Promise.resolve("t"); } };
    a.currentUser = u; window.__anon = u.uid; return Promise.resolve({ user: u });
  };
})();
export const firebase = fb;
export const sdk = { getAuth: function () { return {}; }, isSignInWithEmailLink: function () { return false; }, GoogleAuthProvider: function () {}, OAuthProvider: function () {},
  signInWithPopup: function () { return Promise.reject(new Error("mock")); }, signInWithEmailLink: function () { return Promise.reject(new Error("mock")); } };
export function getApp() { return {}; }
`;
/* Mirror of the guest rules (see database.rules.json): an anonymous visitor reads/writes only the board whose link is active. */
const DENY = `window.__DENY = function (p, op, email) {
  if (email) return false;
  const g = window.__mockdb.get, WEEK = 168 * 3600e3, uid = window.__anon, m = /^(boards|boardLinks|boardGuests)\\/([^/]+)(?:\\/(.*))?$/.exec(p);
  if (p === ".info/serverTimeOffset") return false;
  if (!m || !uid) return true;
  const b = m[2], link = g("boardLinks/" + b), active = !!(link && link.token && link.created + WEEK > Date.now());
  const mine = g("boardGuests/" + b + "/" + uid), ok = active && mine && mine.token === link.token;
  if (m[1] === "boardGuests") return !(op === "write" && m[3] === uid && active);
  if (m[1] === "boardLinks") return !(op === "read" && m[3] === "created" && mine && link && mine.token === link.token);
  if (op === "write" && !/^(data|presence)(\\/|$)/.test(m[3] || "")) return true;
  return !ok;
};`;
const SHOTS = process.env.SHOTS || "/tmp/guest-shots";
fs.mkdirSync(SHOTS, { recursive: true });
const OWNER = "carlos@cm.test", key = (e) => e.toLowerCase().replace(/\./g, ",");
const B1 = "projeto-atlas-equipe-1-5x1s", B2 = "projeto-atlas-equipe-2-0fzt";
const board = (title, txt) => ({ info: { title, ws: "gp50", template: "blank", createdBy: OWNER }, data: { meta: { template: "blank-v1", bg: "light" }, stickies: { s1: { id: "s1", type: "sticky", x: 100, y: 100, w: 190, h: 130, text: txt, color: "#F2D585", z: 1 } } } });
const SEED = {
  admins: {},
  workspaces: { gp50: { info: { name: "GP 5.0 — Projeto Atlas", owner: key(OWNER), ownerEmail: OWNER, area: "education" }, members: {}, boards: { [B1]: { title: "Projeto Atlas — Equipe 1" }, [B2]: { title: "Projeto Atlas — Equipe 2" } } } },
  userWorkspaces: { [key(OWNER)]: { gp50: { name: "GP 5.0 — Projeto Atlas", owner: true } } },
  boards: { [B1]: board("Projeto Atlas — Equipe 1", "Conteúdo existente E1"), [B2]: board("Projeto Atlas — Equipe 2", "Conteúdo existente E2") }
};

let failures = 0;
function check(cond, msg) { if (cond) console.log("  ✓ " + msg); else { failures++; console.log("  ✗ " + msg); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();

async function context(user, db, dev) {
  const ctx = await browser.newContext(dev === "iPhone 13" ? { ...devices[dev], locale: "pt-BR" } : { viewport: { width: 1366, height: 860 }, locale: "pt-BR" });
  await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/, (r) => r.fulfill({ contentType: "text/javascript", body: SDK_STUB }));
  await ctx.route(/gstatic\.com\/firebasejs\//, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: "text/css", body: "" }));
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.addInitScript(([u, seed, deny]) => {
    if (!sessionStorage.getItem("seeded")) { localStorage.setItem("mockdb", JSON.stringify(seed)); sessionStorage.setItem("seeded", "1"); }
    if (u) localStorage.setItem("mockuser", u); else localStorage.removeItem("mockuser");
    localStorage.setItem("cmcollab:lang", "pt");
    localStorage.setItem("cmcollab:onboarded3", "1");
    if (deny) (0, eval)(deny);
  }, [user, db, user ? "" : DENY]);
  const p = await ctx.newPage(), errors = [];
  p.on("console", (m) => { if (m.type() === "error" && !/permission_denied/i.test(m.text())) errors.push(m.text()); });
  p.on("pageerror", (e) => errors.push(e.message));
  return { ctx, p, errors };
}
const text = (p) => p.evaluate(() => document.body.innerText);

for (const dev of ["desktop", "iPhone 13"]) {
  console.log("== " + dev);
  /* 1. the teacher activates the link of Equipe 1 */
  const T = await context(OWNER, SEED, dev);
  await T.p.goto(BASE + "/board/?id=" + B1, { waitUntil: "load" }); await sleep(1500);
  check(/Conteúdo existente E1/.test(await text(T.p)), "professor abre o quadro com o conteúdo existente");
  await T.p.click("#btnShare"); await sleep(500);
  check(/Permitir participação por link durante 7 dias/.test(await text(T.p)), "opção “Permitir participação por link durante 7 dias”");
  check(await T.p.isDisabled("#glOn"), "“Ativar e gerar link” só depois de marcar a opção");
  await T.p.check("#glAllow"); await T.p.click("#glOn"); await sleep(800);
  const url = await T.p.inputValue("#glUrl");
  const ends = await T.p.textContent("#glEnds");
  check(/#k=[A-Za-z0-9_-]{43}$/.test(url) && url.includes("id=" + B1), "link com token imprevisível de 43 caracteres para o quadro certo");
  check(/\d/.test(ends || ""), "data/hora de expiração visível (" + ends + ")");
  check(await T.p.isVisible("#glOff"), "botão “Revogar acesso agora” visível");
  const db1 = await T.p.evaluate(() => JSON.parse(localStorage.getItem("mockdb")));
  const link = db1.boardLinks[B1];
  check(link && Math.abs(link.created - Date.now()) < 10000, "prazo contado a partir da ativação (" + new Date(link.created).toISOString() + ")");
  await T.p.screenshot({ path: SHOTS + "/" + dev.replace(/\s/g, "") + "-1-professor.png" });
  check(T.errors.length === 0, "professor – sem erro no console" + (T.errors.length ? ": " + T.errors.slice(0, 2).join(" | ") : ""));
  await T.ctx.close();

  /* 2. a student opens the link in a clean (anonymous) window */
  const S = await context(null, db1, dev);
  await S.p.goto(BASE + url.replace(/^https?:\/\/[^/]+/, ""), { waitUntil: "load" }); await sleep(1000);
  check(/Entrar na atividade/.test(await text(S.p)) && !/Fazer login|Entrar com Google/i.test(await text(S.p)), "aluno vê só o pedido de nome (sem cadastro nem login)");
  check(!/#k=/.test(S.p.url()), "token sai da barra de endereço depois de lido");
  await S.p.fill("#guestName", "Ana"); await S.p.click("#guestForm button"); await sleep(1800);
  const st = await text(S.p);
  check(/Conteúdo existente E1/.test(st), "aluno entra e vê o conteúdo do quadro Equipe 1");
  check(!(await S.p.$("#btnShare")) && !(await S.p.$("#btnSignOut")) && !/Administração|Meus quadros/.test(st), "aluno não vê compartilhar, administração nem a lista de quadros");
  const joined = await S.p.evaluate((b) => window.__mockdb.get("boardGuests/" + b + "/" + window.__anon), B1);
  check(joined && joined.name === "Ana" && joined.token === link.token, "participação registrada só com o nome");
  const wrote = await S.p.evaluate((b) => window.firebase.database().ref("boards/" + b + "/data/stickies/ana").set({ id: "ana", type: "sticky", x: 400, y: 100, w: 190, h: 130, text: "Post-it da Ana", color: "#9BDD5C", z: 2 }).then(() => "ok", (e) => e.message), B1);
  check(wrote === "ok", "aluno edita o quadro (cria post-it)");
  /* a second participant (another browser tab with the same link) sees Ana's post-it */
  const db2 = await S.p.evaluate(() => JSON.parse(localStorage.getItem("mockdb")));
  const S2 = await context(null, db2, dev);
  await S2.p.goto(BASE + url.replace(/^https?:\/\/[^/]+/, ""), { waitUntil: "load" }); await sleep(800);
  await S2.p.fill("#guestName", "Bruno"); await S2.p.click("#guestForm button"); await sleep(1800);
  check(/Post-it da Ana/.test(await text(S2.p)), "outro participante vê a alteração da Ana");
  check(S2.errors.length === 0, "segundo participante – sem erro no console");
  await S2.ctx.close();
  await S.p.screenshot({ path: SHOTS + "/" + dev.replace(/\s/g, "") + "-2-aluno.png" });
  const other = await S.p.evaluate((b) => window.firebase.database().ref("boards/" + b + "/data").once("value").then(() => "read", () => "denied"), B2);
  check(other === "denied", "o mesmo aluno não lê o quadro Equipe 2");
  const ws = await S.p.evaluate(() => window.firebase.database().ref("workspaces/gp50").once("value").then(() => "read", () => "denied"));
  check(ws === "denied", "nem o workspace");
  const w = await S.p.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  check(w[0] <= w[1] + 1, "sem rolagem horizontal");
  check(S.errors.length === 0, "aluno – sem erro no console" + (S.errors.length ? ": " + S.errors.slice(0, 2).join(" | ") : ""));

  /* 3. changing the id in the address gives no access */
  await S.p.goto(BASE + "/board/?id=" + B2, { waitUntil: "load" }); await sleep(1500);
  const t2 = await text(S.p);
  check(!/Conteúdo existente E2/.test(t2) && /terminou|privado|Entrar/.test(t2), "trocar o ID na URL não abre o quadro Equipe 2 (" + t2.replace(/\s+/g, " ").slice(0, 80) + ")");

  /* 4. reopening the link does not renew the deadline */
  await S.p.goto(BASE + "/board/?id=" + B1, { waitUntil: "load" }); await sleep(1500);
  const created2 = await S.p.evaluate((b) => window.__mockdb.get("boardLinks/" + b + "/created"), B1);
  check(created2 === link.created && /Conteúdo existente E1/.test(await text(S.p)), "abrir de novo entra direto e não renova o prazo");

  /* 5. revocation blocks the open session */
  await S.p.evaluate((b) => window.__mockdb.put("boardLinks/" + b, null), B1); await sleep(800);
  check(/O acesso desta atividade terminou\. Fale com o professor\./.test(await text(S.p)), "revogar bloqueia a sessão aberta com a mensagem pedida");
  await S.p.screenshot({ path: SHOTS + "/" + dev.replace(/\s/g, "") + "-3-encerrado.png" });

  /* 6. expiry while the page is open (link activated 168 h minus 4 s ago) */
  await S.p.evaluate(([b, tok]) => window.__mockdb.put("boardLinks/" + b, { token: tok, created: Date.now() - 168 * 3600e3 + 4000, by: "x" }), [B1, link.token]);
  await S.p.goto("about:blank");
  await S.p.goto(BASE + "/board/?id=" + B1 + "#k=" + link.token, { waitUntil: "load" }); await sleep(1500);
  check(/Conteúdo existente E1/.test(await text(S.p)), "antes de vencer, o aluno trabalha normalmente");
  await sleep(4500);
  check(/O acesso desta atividade terminou/.test(await text(S.p)), "ao vencer as 168 h, a sessão aberta é bloqueada");
  const after = await S.p.evaluate((b) => window.firebase.database().ref("boards/" + b + "/data/stickies/x").set({ text: "x" }).then(() => "ok", () => "denied"), B1);
  check(after === "denied", "gravação depois do vencimento é recusada");
  await S.ctx.close();
}
await browser.close();
console.log(failures ? "FALHAS: " + failures : "OK – todos os testes passaram");
process.exit(failures ? 1 : 0);
