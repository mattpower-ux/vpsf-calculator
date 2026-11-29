import assert from "node:assert/strict";
import test from "node:test";
import {
  CALCULATOR_VIEW_MODE_KEY,
  calculatorViewModeFromSearch,
  normalizeCalculatorViewMode,
  requestCalculatorViewMode,
  readCalculatorViewMode,
  writeCalculatorViewMode
} from "./calculatorViewMode.js";

function storageWith(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); },
    value(key) { return values.get(key); }
  };
}

test("calculator view mode defaults invalid or missing values to mobile", () => {
  assert.equal(normalizeCalculatorViewMode(undefined), "mobile");
  assert.equal(normalizeCalculatorViewMode("wide"), "mobile");
  assert.equal(readCalculatorViewMode(storageWith()), "mobile");
  assert.equal(readCalculatorViewMode(storageWith({ [CALCULATOR_VIEW_MODE_KEY]: "broken" })), "mobile");
});

test("calculator view mode restores and persists either supported presentation", () => {
  const storage = storageWith({ [CALCULATOR_VIEW_MODE_KEY]: "desktop" });
  assert.equal(readCalculatorViewMode(storage), "desktop");
  writeCalculatorViewMode(storage, "mobile");
  assert.equal(storage.value(CALCULATOR_VIEW_MODE_KEY), "mobile");
});

test("calculator view mode tolerates unavailable browser storage", () => {
  assert.equal(readCalculatorViewMode({ getItem() { throw new Error("blocked"); } }), "mobile");
  assert.doesNotThrow(() => writeCalculatorViewMode({ setItem() { throw new Error("blocked"); } }, "desktop"));
});

test("desktop URL parameter overrides a stored mobile preference", () => {
  const storage = storageWith({ [CALCULATOR_VIEW_MODE_KEY]: "mobile" });
  assert.equal(calculatorViewModeFromSearch("?view=desktop", storage), "desktop");
  assert.equal(calculatorViewModeFromSearch("?view=wide", storage), "mobile");
  assert.equal(calculatorViewModeFromSearch("", storage), "mobile");
});

test("embedded view requests ask the trusted host to expand and restore the calculator", () => {
  const storage = storageWith();
  const messages = [];
  const frame = {};
  const parent = {
    postMessage(message, origin) { messages.push([message, origin]); }
  };
  const browser = {
    self: frame,
    top: parent,
    parent,
    localStorage: storage,
    location: { href: "https://vpsf-calculator.onrender.com/?theme=brand" },
    document: { referrer: "https://valuepersquarefoot.com/" }
  };

  assert.equal(requestCalculatorViewMode(browser, "desktop"), "messaged");
  assert.equal(storage.value(CALCULATOR_VIEW_MODE_KEY), "desktop");
  assert.equal(requestCalculatorViewMode(browser, "mobile"), "messaged");
  assert.equal(storage.value(CALCULATOR_VIEW_MODE_KEY), "mobile");
  assert.deepEqual(messages, [[
    { type: "vpsf:set-view-mode", mode: "desktop" },
    "https://valuepersquarefoot.com"
  ], [
    { type: "vpsf:set-view-mode", mode: "mobile" },
    "https://valuepersquarefoot.com"
  ]]);
});

test("embedded requests do not message an untrusted parent origin", () => {
  const messages = [];
  const parent = { postMessage(...args) { messages.push(args); } };
  const browser = {
    self: {},
    top: parent,
    parent,
    localStorage: storageWith(),
    document: { referrer: "https://attacker.example/embed" }
  };

  assert.equal(requestCalculatorViewMode(browser, "desktop"), "switched");
  assert.deepEqual(messages, []);
});

test("standalone view requests stay in the current calculator", () => {
  const storage = storageWith();
  const browser = {
    localStorage: storage,
    location: { href: "https://vpsf-calculator.onrender.com/" }
  };
  browser.self = browser;
  browser.top = browser;

  assert.equal(requestCalculatorViewMode(browser, "desktop"), "switched");
  assert.equal(requestCalculatorViewMode(browser, "mobile"), "switched");
  assert.equal(storage.value(CALCULATOR_VIEW_MODE_KEY), "mobile");
});

