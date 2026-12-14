/* AI availability regressions. Run: node --test tests/ai.test.js */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../assets/js/ai.js"), "utf8");
const MODELS = ["gemini-3.5-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
const RESULT = { title: "Synthetic retrospective", intro: "A test", frames: [], steps: [] };
function apiError(message, status) {
  return Object.assign(new Error(message), { customData: { status } });
}
function overload(label) {
  return apiError("[429] Gemini Developer API is overloaded. Please try again later. GEMINI_DEVELOPER_OVERLOADED " + (label || ""), 429);
}

function fixture(outcomes, options = {}) {
  const attempts = [], storage = new Map(), writes = [], apps = [];
  const out = { innerHTML: "", querySelector() { return null; } };
  const button = { disabled: false }, note = { textContent: "Requests today: 0/10" };
  const form = {
    goal: { value: "A synthetic team retrospective" }, audience: { value: "Agile team" },
    people: { value: "8" }, minutes: { value: "60" },
    querySelector(selector) { assert.equal(selector, ".btn.primary"); return button; }
  };
  const root = {
    innerHTML: "",
    querySelector(selector) {
      return { "#aiX": {}, "#aiForm": form, "#aiOut": out, ".ai-note": note }[selector] || null;
    },
    querySelectorAll() { return []; }
  };
  const modules = {
    "firebase-app.js": {
      getApps() { return apps; },
      initializeApp(config, name) { const app = { name }; apps.push(app); return app; }
    },
    "firebase-app-check.js": {
      ReCaptchaEnterpriseProvider: class {}, initializeAppCheck() {}
    },
    "firebase-ai.js": {
      GoogleAIBackend: class {}, getAI() { return {}; },
      getGenerativeModel(ai, config) {
        return {
          generateContent(prompt) {
            attempts.push({ model: config.model, prompt });
            const outcome = outcomes[config.model];
            if (outcome instanceof Error) return Promise.reject(outcome);
            assert.ok(outcome, "Unexpected model request: " + config.model);
            return Promise.resolve({ response: { text() { return JSON.stringify(outcome); } } });
          }
        };
      }
    }
  };
  const window = {
    MB_LANG: options.lang || "en",
    CMCOLLAB_AI: { models: MODELS.slice(), recaptchaKey: "synthetic-site-key" },
    CMCOLLAB_FIREBASE: { projectId: "synthetic-test-project" },
    CMBoardAPI: {
      isAdmin() { return false; }, canEdit() { return false; }, closeModal() {},
      snapshot() { return { title: "Synthetic board" }; },
      modal(html, callback) { callback({ querySelector() { return root; } }); }
    }
  };
  const context = vm.createContext({
    window, console: { warn() {} },
    document: { getElementById() { return { classList: { add() {} } }; } },
    localStorage: {
      getItem(key) { return storage.get(key) || null; },
      setItem(key, value) { writes.push({ key, value }); storage.set(key, value); }
    },
    __firebaseImport(url) {
      const name = url.split("/").pop();
      assert.ok(Object.hasOwn(modules, name), "Unexpected SDK import: " + url);
      return Promise.resolve(modules[name]);
    }
  });
  // Only replace the three CDN import boundaries; execute the production flow unchanged.
  let importCount = 0;
  const code = source.replace(/\bimport\(/g, () => { importCount++; return "__firebaseImport("; });
  assert.equal(importCount, 3);
  vm.runInContext(code, context, { filename: "assets/js/ai.js" });
  return {
    window, attempts, storage, writes, out, button,
    generate() { return window.CMAI.generate("build", "Synthetic prompt"); },
    async submit() {
      window.CMAI.open();
      await new Promise(setImmediate);
      assert.equal(typeof form.onsubmit, "function");
      form.onsubmit({ preventDefault() {}, target: form });
      await new Promise(setImmediate);
      assert.equal(button.disabled, false, "Form must be usable after the request settles");
    }
  };
}
function usageWrites(f) { return f.writes.filter(w => w.key.startsWith("cmcollab:ai:")); }
function requestedModels(f) { return f.attempts.map(a => a.model); }

test("explicit overload falls back, counts one success and remembers the working model", async () => {
  const f = fixture({ [MODELS[0]]: overload(), [MODELS[1]]: RESULT });
  assert.equal((await f.generate()).title, RESULT.title);
  assert.deepEqual(requestedModels(f), MODELS.slice(0, 2));
  assert.equal(f.storage.get("cmcollab:aimodel"), MODELS[1]);
  assert.deepEqual(usageWrites(f).map(w => w.value), ["1"]);
  await f.generate();
  assert.deepEqual(requestedModels(f), [MODELS[0], MODELS[1], MODELS[1]]);
  assert.deepEqual(usageWrites(f).map(w => w.value), ["1", "2"]);
  assert.deepEqual(Array.from(f.window.CMCOLLAB_AI.models), MODELS, "Configured model order stays unchanged");
});

test("all overloaded models preserve the final provider error and do not count usage", async () => {
  const failures = MODELS.map((m, i) => overload(String(i)));
  const f = fixture(Object.fromEntries(MODELS.map((m, i) => [m, failures[i]])));
  await assert.rejects(f.generate(), error => error === failures[2]);
  assert.deepEqual(requestedModels(f), MODELS);
  assert.deepEqual(f.writes, []);
});

test("real quotas, authentication and App Check never fall back", async t => {
  const failures = [
    apiError("[429] RESOURCE_EXHAUSTED: Quota exceeded", 429),
    apiError("[429] Rate limit exceeded", 429),
    apiError("[429] Quota exceeded while service overloaded", 429),
    apiError("[429] RESOURCE_EXHAUSTED while service overloaded", 429),
    apiError("[429] Rate limit exceeded while service overloaded", 429),
    apiError("Unknown model", 429),
    apiError("[401] Unauthorized", 401),
    apiError("[403] Permission denied", 403),
    apiError("Firebase App Check token is invalid", 401),
    apiError("AppCheck: ReCAPTCHA error (appCheck/recaptcha-error)"),
    apiError("Attestation failed"),
    apiError("GEMINI_DEVELOPER_OVERLOADED", 401),
    apiError("GEMINI_DEVELOPER_OVERLOADED", 403),
    apiError("[403] The service is overloaded"),
    apiError("App Check attestation failed while the service was overloaded")
  ];
  for (const failure of failures) {
    await t.test(failure.message + " (" + failure.customData.status + ")", async () => {
      const f = fixture({ [MODELS[0]]: failure, [MODELS[1]]: RESULT });
      await assert.rejects(f.generate(), error => error === failure);
      assert.deepEqual(requestedModels(f), [MODELS[0]]);
      assert.deepEqual(f.writes, []);
    });
  }
});

test("a quota on the next model stops an overload fallback", async () => {
  const quota = apiError("[429] Quota exceeded", 429);
  const f = fixture({ [MODELS[0]]: overload(), [MODELS[1]]: quota, [MODELS[2]]: RESULT });
  await assert.rejects(f.generate(), error => error === quota);
  assert.deepEqual(requestedModels(f), MODELS.slice(0, 2));
  assert.deepEqual(f.writes, []);
});

test("unavailable models retain the existing fallback behavior", async () => {
  const f = fixture({ [MODELS[0]]: apiError("[404] Model not found", 404), [MODELS[1]]: RESULT });
  assert.equal((await f.generate()).title, RESULT.title);
  assert.deepEqual(requestedModels(f), MODELS.slice(0, 2));
  assert.deepEqual(usageWrites(f).map(w => w.value), ["1"]);
});

test("board form fallback counts once and renders the successful preview", async () => {
  const f = fixture({ [MODELS[0]]: overload(), [MODELS[1]]: RESULT });
  await f.submit();
  assert.match(f.out.innerHTML, /Synthetic retrospective/);
  assert.deepEqual(requestedModels(f), MODELS.slice(0, 2));
  assert.deepEqual(usageWrites(f).map(w => w.value), ["1"]);
});

test("board form distinguishes overload from quota in English and Portuguese", async t => {
  for (const [lang, message] of [
    ["en", "The AI service is temporarily overloaded. Please try again in a moment."],
    ["pt", "O serviço de IA está temporariamente sobrecarregado. Tente novamente daqui a pouco."]
  ]) {
    await t.test(lang, async () => {
      const f = fixture(Object.fromEntries(MODELS.map(m => [m, overload()])), { lang });
      await f.submit();
      assert.ok(f.out.innerHTML.includes('<p class="ai-err">' + message + "</p>"));
      assert.doesNotMatch(f.out.innerHTML, /free AI quota|quota gratuita/);
      assert.deepEqual(usageWrites(f), []);
    });
  }
  const quota = fixture({ [MODELS[0]]: apiError("[429] Quota exceeded", 429) });
  await quota.submit();
  assert.match(quota.out.innerHTML, /The free AI quota was reached/);
  assert.deepEqual(requestedModels(quota), [MODELS[0]]);
  const mixed = fixture({ [MODELS[0]]: apiError("[429] Quota exceeded while service overloaded", 429), [MODELS[1]]: RESULT });
  await mixed.submit();
  assert.match(mixed.out.innerHTML, /<p class="ai-err">The free AI quota was reached/);
  assert.doesNotMatch(mixed.out.innerHTML, /<p class="ai-err">The AI service is temporarily overloaded/);
  assert.deepEqual(requestedModels(mixed), [MODELS[0]]);
  assert.deepEqual(mixed.writes, []);
});
