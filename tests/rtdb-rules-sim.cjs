/* Minimal Realtime Database rules simulator for offline tests (no network, no emulator).
 * It models the parts of the rules language used in database.rules.json: cascading .read/.write,
 * .validate on every written node and its ancestors (skipped for deletions), $wildcards, root/data/newData,
 * auth, now, and the string helpers replace/matches/beginsWith/contains/endsWith. An expression that throws
 * (e.g. calling a method on a missing e-mail) evaluates to false, as in Firebase.
 * It is a test model, not the Firebase engine: production behaviour must still be checked after publishing. */
"use strict";

/* RTDB string semantics: replace() replaces every occurrence */
Object.defineProperty(String.prototype, "__rtdbReplace", { value: function (a, b) { return this.split(a).join(b); }, configurable: true });
Object.defineProperty(String.prototype, "matches", { value: function (re) { return re.test(String(this)); }, configurable: true });
Object.defineProperty(String.prototype, "beginsWith", { value: function (s) { return this.startsWith(s); }, configurable: true });
Object.defineProperty(String.prototype, "contains", { value: function (s) { return this.includes(s); }, configurable: true });

function clone(v) { return v === undefined ? null : JSON.parse(JSON.stringify(v)); }
function split(path) { return String(path || "").split("/").filter(Boolean); }
function getAt(obj, parts) { let o = obj; for (const p of parts) { if (o == null || typeof o !== "object") return null; o = o[p]; } return o === undefined ? null : o; }
function prune(v) {
  if (v === null || typeof v !== "object") return v;
  const out = {}; let any = false;
  Object.keys(v).forEach(function (k) { const c = prune(v[k]); if (c !== null && c !== undefined) { out[k] = c; any = true; } });
  return any ? out : null;
}
function setAt(obj, parts, val) {
  if (!parts.length) return prune(clone(val));
  const root = obj && typeof obj === "object" ? obj : {};
  let o = root;
  for (let i = 0; i < parts.length - 1; i++) { if (!o[parts[i]] || typeof o[parts[i]] !== "object") o[parts[i]] = {}; o = o[parts[i]]; }
  o[parts[parts.length - 1]] = clone(val);
  return prune(root);
}
function resolveTs(v, now) {
  if (v && typeof v === "object") {
    if (v[".sv"] === "timestamp") return now;
    const o = {}; Object.keys(v).forEach(function (k) { o[k] = resolveTs(v[k], now); }); return o;
  }
  return v;
}

class Snap {
  constructor(tree, parts) { this.tree = tree; this.parts = parts; }
  _v() { return getAt(this.tree, this.parts); }
  val() { const v = this._v(); return v === undefined ? null : v; }
  exists() { const v = this._v(); return v !== null && v !== undefined; }
  child(p) { return new Snap(this.tree, this.parts.concat(split(p))); }
  parent() { return new Snap(this.tree, this.parts.slice(0, -1)); }
  hasChild(p) { return this.child(p).exists(); }
  hasChildren(list) {
    const v = this._v();
    if (!v || typeof v !== "object") return false;
    return list ? list.every(function (k) { return v[k] !== undefined && v[k] !== null; }) : Object.keys(v).length > 0;
  }
  isString() { return typeof this._v() === "string"; }
  isNumber() { return typeof this._v() === "number"; }
  isBoolean() { return typeof this._v() === "boolean"; }
}

function compile(expr, vars) {
  if (expr === true || expr === false) return function () { return expr; };
  const src = String(expr).replace(/\.replace\(/g, ".__rtdbReplace(");
  // RTDB has no undefined: a missing auth field reads as null
  return new Function("auth", "root", "data", "newData", "now", ...vars, '"use strict"; return (' + src + ");");
}

class Rules {
  constructor(rules) { this.rules = rules.rules; this.cache = new Map(); }
  /* the rule nodes matched along a path: [{node, vars:{$x:value}, depth}] */
  walk(parts) {
    const out = []; let node = this.rules; const vars = {};
    out.push({ node: node, vars: Object.assign({}, vars), depth: 0 });
    for (let i = 0; i < parts.length; i++) {
      if (!node) break;
      let next = node[parts[i]];
      if (next === undefined) {
        const w = Object.keys(node).find(function (k) { return k[0] === "$"; });
        if (w) { next = node[w]; vars[w] = parts[i]; } else next = null;
      }
      node = next;
      out.push({ node: node, vars: Object.assign({}, vars), depth: i + 1 });
    }
    return out;
  }
  ev(expr, vars, ctx) {
    if (expr === undefined) return undefined;
    const names = Object.keys(vars), key = expr + "|" + names.join(",");
    let fn = this.cache.get(key);
    if (!fn) { fn = compile(expr, names); this.cache.set(key, fn); }
    try { return fn.apply(null, [ctx.auth, ctx.root, ctx.data, ctx.newData, ctx.now].concat(names.map(function (n) { return vars[n]; }))) === true; }
    catch (e) { return false; }
  }
  canRead(db, path, auth, now) {
    const parts = split(path), chain = this.walk(parts);
    for (const c of chain) {
      if (!c.node || c.node[".read"] === undefined) continue;
      const ctx = { auth: auth, root: new Snap(db, []), data: new Snap(db, parts.slice(0, c.depth)), newData: null, now: now };
      if (this.ev(c.node[".read"], c.vars, ctx)) return true;
    }
    return false;
  }
  /* update(): map of path → value (null deletes). Returns {ok, db}. */
  canWrite(db, updates, auth, now) {
    let next = clone(db) || {};
    const paths = Object.keys(updates);
    paths.forEach(function (p) { next = setAt(next, split(p), resolveTs(updates[p], now)) || {}; });
    for (const p of paths) {
      const parts = split(p), chain = this.walk(parts);
      let ok = false;
      for (const c of chain) {
        if (!c.node || c.node[".write"] === undefined) continue;
        const sub = parts.slice(0, c.depth);
        const ctx = { auth: auth, root: new Snap(db, []), data: new Snap(db, sub), newData: new Snap(next, sub), now: now };
        if (this.ev(c.node[".write"], c.vars, ctx)) { ok = true; break; }
      }
      if (!ok) return { ok: false, why: "write denied at " + p };
      // .validate: ancestors (existing in the new tree) and every new node under the path
      for (const c of chain) {
        if (!c.node || c.node[".validate"] === undefined) continue;
        const sub = parts.slice(0, c.depth), ns = new Snap(next, sub);
        if (!ns.exists()) continue;
        const ctx = { auth: auth, root: new Snap(db, []), data: new Snap(db, sub), newData: ns, now: now };
        if (!this.ev(c.node[".validate"], c.vars, ctx)) return { ok: false, why: "validate failed at /" + sub.join("/") };
      }
      const self = this, last = chain[chain.length - 1];
      const bad = (function deep(node, vars, sub) {
        const v = getAt(next, sub);
        if (v === null || v === undefined || typeof v !== "object" || !node) return null;
        for (const k of Object.keys(v)) {
          let rn = node[k], vv = vars;
          if (rn === undefined) { const w = Object.keys(node).find(function (x) { return x[0] === "$"; }); if (w) { rn = node[w]; vv = Object.assign({}, vars); vv[w] = k; } }
          if (!rn) continue;
          const s2 = sub.concat([k]);
          if (rn[".validate"] !== undefined) {
            const ctx = { auth: auth, root: new Snap(db, []), data: new Snap(db, s2), newData: new Snap(next, s2), now: now };
            if (!self.ev(rn[".validate"], vv, ctx)) return "/" + s2.join("/");
          }
          const r = deep(rn, vv, s2); if (r) return r;
        }
        return null;
      })(last.node, last.vars, parts);
      if (bad) return { ok: false, why: "validate failed at " + bad };
    }
    return { ok: true, db: next };
  }
}
module.exports = { Rules: Rules };
