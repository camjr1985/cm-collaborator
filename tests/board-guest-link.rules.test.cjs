/* Board participation by link (7 days, no sign-up): database rules, tested offline with tests/rtdb-rules-sim.cjs.
 * Run: node --test tests/board-guest-link.rules.test.cjs */
"use strict";
const test = require("node:test"), assert = require("node:assert");
const path = require("path");
const { Rules } = require("./rtdb-rules-sim.cjs");
const R = new Rules(require(path.join(__dirname, "..", "database.rules.json")));

const H = 3600e3, WEEK = 168 * H, T0 = Date.UTC(2026, 11, 12, 15, 0, 0);
const TOKEN1 = "A".repeat(20) + "b".repeat(20) + "_-9", TOKEN2 = "Z".repeat(40) + "x-1";
const owner = { uid: "u-owner", token: { email: "owner@example.com", email_verified: true } };
const admin = { uid: "u-admin", token: { email: "admin@example.com", email_verified: true } };
const editor = { uid: "u-editor", token: { email: "editor@example.com", email_verified: true } };
const g1 = { uid: "anon-1", token: { firebase: { sign_in_provider: "anonymous" } } };
const g2 = { uid: "anon-2", token: { firebase: { sign_in_provider: "anonymous" } } };
const TS = { ".sv": "timestamp" };

function seed() {
  const board = function (ws, title) { return { info: { title: title, ws: ws, template: "blank" }, data: { meta: { template: "blank-v1" }, stickies: { s1: { type: "sticky", text: "original" } } } }; };
  return {
    admins: { "admin@example,com": true },
    workspaces: {
      gp50: { info: { name: "GP 5.0 — Projeto Atlas", owner: "owner@example,com" }, members: { "editor@example,com": { role: "editor" } } },
      other: { info: { name: "Mentoring", owner: "owner@example,com" } }
    },
    boards: {
      "projeto-atlas-equipe-1-5x1s": board("gp50", "Projeto Atlas — Equipe 1"),
      "projeto-atlas-equipe-2-0fzt": board("gp50", "Projeto Atlas — Equipe 2"),
      "projeto-atlas-equipe-3-aaaa": board("gp50", "Projeto Atlas — Equipe 3"),
      "mentoring-bbbb": board("other", "Mentoring")
    },
    planning: { "plan-1": { info: { title: "Atlas", ws: "gp50" } } },
    orgs: { o1: { info: { name: "Digital Agile Technology" } } }
  };
}
const B1 = "projeto-atlas-equipe-1-5x1s", B2 = "projeto-atlas-equipe-2-0fzt", B3 = "projeto-atlas-equipe-3-aaaa", BM = "mentoring-bbbb";

function write(st, auth, updates, now) { const r = R.canWrite(st.db, updates, auth, now); if (r.ok) st.db = r.db; return r; }
function activate(st, who, board, token, now) { const u = {}; u["boardLinks/" + board] = { token: token, created: TS, by: "owner@example.com" }; u["boardGuests/" + board] = null; return write(st, who, u, now); }
function join(st, who, board, token, name, now) { const u = {}; u["boardGuests/" + board + "/" + who.uid] = { token: token, name: name, joined: TS }; return write(st, who, u, now); }
function sticky(st, who, board, id, text, now) { const u = {}; u["boards/" + board + "/data/stickies/" + id] = { type: "sticky", text: text }; return write(st, who, u, now); }
const can = function (st, who, p, now) { return R.canRead(st.db, p, who, now); };

test("only the workspace owner or an administrator activates, renews and revokes", function () {
  const st = { db: seed() };
  assert.equal(activate(st, editor, B1, TOKEN1, T0).ok, false, "workspace editor");
  assert.equal(activate(st, g1, B1, TOKEN1, T0).ok, false, "anonymous visitor");
  assert.equal(activate(st, owner, BM, TOKEN1, T0).ok, true, "owner of another workspace board");
  assert.equal(activate(st, admin, B2, TOKEN2, T0).ok, true, "platform administrator");
  assert.equal(activate(st, owner, B1, TOKEN1, T0).ok, true, "workspace owner");
  assert.equal(st.db.boardLinks[B1].created, T0, "created is the server time");
  assert.equal(activate(st, owner, B1, "short", T0).ok, false, "token format");
  assert.equal(write(st, owner, { ["boardLinks/" + B1 + "/created"]: T0 - 1000 }, T0).ok, false, "created cannot be back-dated");
  assert.equal(write(st, owner, { ["boardLinks/missing-board"]: { token: TOKEN1, created: TS, by: "x" } }, T0).ok, false, "board must exist");
  assert.equal(can(st, editor, "boardLinks/" + B1, T0), false, "editor cannot read the token");
  assert.equal(can(st, g1, "boardLinks/" + B1, T0), false, "visitor cannot read the token");
});

test("a visitor with the link joins with a name only and edits only that board", function () {
  const st = { db: seed() };
  activate(st, owner, B1, TOKEN1, T0);
  assert.equal(can(st, g1, "boards/" + B1, T0), false, "no access before joining");
  assert.equal(join(st, g1, B1, TOKEN2, "Ana", T0).ok, false, "wrong token");
  assert.equal(join(st, g1, B1, TOKEN1, "", T0).ok, false, "name is required");
  assert.equal(join(st, g1, B1, TOKEN1, "Ana", T0).ok, true, "valid join");
  assert.equal(write(st, g1, { ["boardGuests/" + B1 + "/" + g1.uid + "/joined"]: T0 - 5 }, T0).ok, false, "joined is server time");
  assert.equal(join(st, g1, B1, TOKEN1, "Ana", T0).ok, true, "joining again is allowed");
  assert.equal(st.db.boardLinks[B1].created, T0, "joining again does not renew the deadline");
  assert.equal(can(st, g1, "boards/" + B1, T0 + H), true, "reads the board");
  assert.equal(can(st, g1, "boardLinks/" + B1 + "/created", T0 + H), true, "reads the activation time (for the countdown)");
  assert.equal(sticky(st, g1, B1, "n1", "post-it da Ana", T0 + H).ok, true, "creates a post-it");
  assert.equal(write(st, g1, { ["boards/" + B1 + "/data/stickies/s1"]: null }, T0 + H).ok, true, "edits/removes content (collaboration)");
  assert.equal(write(st, g1, { ["boards/" + B1 + "/presence/" + g1.uid]: { name: "Ana" } }, T0 + H).ok, true, "own presence");
  assert.equal(join(st, g2, B1, TOKEN1, "Bruno", T0 + H).ok, true, "second participant joins");
  assert.equal(can(st, g2, "boards/" + B1 + "/data/stickies/n1", T0 + H), true, "the other participant sees Ana's post-it");
  assert.equal(write(st, g1, { ["boards/" + B1 + "/presence/" + g2.uid]: { name: "x" } }, T0 + H).ok, false, "someone else's presence");
});

test("the link gives no access to the board itself, its participants or anything else", function () {
  const st = { db: seed() };
  activate(st, owner, B1, TOKEN1, T0);
  join(st, g1, B1, TOKEN1, "Ana", T0);
  const t = T0 + H;
  assert.equal(write(st, g1, { ["boards/" + B1]: null }, t).ok, false, "delete the board");
  assert.equal(write(st, g1, { ["boards/" + B1 + "/info/title"]: "x" }, t).ok, false, "rename / move the board");
  assert.equal(write(st, g1, { ["boards/" + B1 + "/data"]: null }, t).ok, false, "wipe the whole board at once");
  assert.equal(write(st, g1, { ["boardGuests/" + B1 + "/" + g2.uid]: { token: TOKEN1, name: "x", joined: TS } }, t).ok, false, "add another participant");
  assert.equal(write(st, g1, { ["boardGuests/" + B1 + "/" + g1.uid]: null }, t).ok, false, "remove participants");
  assert.equal(can(st, g1, "boardGuests/" + B1, t), false, "list participants");
  assert.equal(write(st, g1, { ["boardLinks/" + B1]: { token: TOKEN2, created: TS, by: "x" } }, t).ok, false, "change the link / permissions");
  assert.equal(write(st, g1, { ["boardLinks/" + B1]: null }, t).ok, false, "revoke");
  [B2, B3, BM].forEach(function (b) {
    assert.equal(can(st, g1, "boards/" + b, t), false, "read " + b);
    assert.equal(sticky(st, g1, b, "x", "x", t).ok, false, "write " + b);
    assert.equal(join(st, g1, b, TOKEN1, "Ana", t).ok, false, "reuse the token on " + b);
  });
  ["workspaces", "workspaces/gp50", "planning/plan-1", "orgs/o1", "admins", "boards", "boardLinks", "boardGuests", "userWorkspaces"].forEach(function (p) {
    assert.equal(can(st, g1, p, t), false, "read " + p);
  });
  assert.equal(write(st, g1, { "workspaces/gp50/members/anon": { role: "editor" } }, t).ok, false, "become a workspace member");
});

test("the second team's link is independent", function () {
  const st = { db: seed() };
  activate(st, owner, B1, TOKEN1, T0);
  activate(st, owner, B2, TOKEN2, T0);
  join(st, g1, B1, TOKEN1, "Ana", T0); join(st, g2, B2, TOKEN2, "Bruno", T0);
  assert.equal(can(st, g1, "boards/" + B2, T0), false);
  assert.equal(can(st, g2, "boards/" + B1, T0), false);
  assert.equal(can(st, g2, "boards/" + B2, T0), true);
});

test("after 168 hours reading, writing and joining are blocked", function () {
  const st = { db: seed() };
  activate(st, owner, B1, TOKEN1, T0);
  join(st, g1, B1, TOKEN1, "Ana", T0);
  assert.equal(can(st, g1, "boards/" + B1, T0 + WEEK - 1), true, "last millisecond");
  assert.equal(sticky(st, g1, B1, "a", "a", T0 + WEEK - 1).ok, true);
  assert.equal(can(st, g1, "boards/" + B1, T0 + WEEK), false, "read at 168 h");
  assert.equal(sticky(st, g1, B1, "b", "b", T0 + WEEK).ok, false, "write at 168 h");
  assert.equal(write(st, g1, { ["boards/" + B1 + "/presence/" + g1.uid]: { name: "Ana" } }, T0 + WEEK).ok, false, "presence at 168 h");
  assert.equal(join(st, g2, B1, TOKEN1, "Bruno", T0 + WEEK).ok, false, "new join at 168 h");
  assert.equal(can(st, owner, "boards/" + B1, T0 + WEEK), true, "teacher keeps access");
  assert.equal(sticky(st, owner, B1, "c", "c", T0 + WEEK).ok, true, "teacher keeps editing");
});

test("revoking blocks at once; renewing needs a new link and invalidates the old one", function () {
  const st = { db: seed() };
  activate(st, owner, B1, TOKEN1, T0);
  join(st, g1, B1, TOKEN1, "Ana", T0);
  assert.equal(write(st, owner, { ["boardLinks/" + B1]: null, ["boardGuests/" + B1]: null }, T0 + H).ok, true, "owner revokes");
  assert.equal(can(st, g1, "boards/" + B1, T0 + H), false, "read after revoke");
  assert.equal(sticky(st, g1, B1, "x", "x", T0 + H).ok, false, "write after revoke");
  assert.equal(join(st, g1, B1, TOKEN1, "Ana", T0 + H).ok, false, "old link after revoke");
  assert.equal(activate(st, owner, B1, TOKEN2, T0 + 2 * H).ok, true, "explicit renewal");
  assert.equal(st.db.boardLinks[B1].created, T0 + 2 * H, "new 168 h from the renewal");
  assert.equal(join(st, g1, B1, TOKEN1, "Ana", T0 + 2 * H).ok, false, "old token is invalid");
  assert.equal(join(st, g1, B1, TOKEN2, "Ana", T0 + 2 * H).ok, true, "new token works");
  assert.equal(can(st, g1, "boards/" + B1, T0 + 2 * H + WEEK - 1), true);
  // renewal without revoking: a guest who joined with the previous token loses access
  join(st, g2, B1, TOKEN2, "Bruno", T0 + 3 * H);
  activate(st, owner, B1, TOKEN1, T0 + 4 * H);
  assert.equal(can(st, g2, "boards/" + B1, T0 + 4 * H), false, "previous link stops working on renewal");
});

test("the teacher and workspace members keep their usual access", function () {
  const st = { db: seed() };
  [owner, admin, editor].forEach(function (u) { assert.equal(can(st, u, "boards/" + B1, T0), true, u.uid + " reads"); });
  assert.equal(sticky(st, editor, B1, "e", "e", T0).ok, true, "editor writes");
  assert.equal(sticky(st, owner, B3, "e", "e", T0).ok, true, "owner writes Equipe 3");
  assert.equal(can(st, g1, "boards/" + B1, T0), false, "anonymous without link");
  assert.equal(write(st, owner, { ["boards/" + B1 + "/info/title"]: "Projeto Atlas — Equipe 1" }, T0).ok, true, "owner edits board info");
});
