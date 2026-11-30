import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

async function loadHostBridge({ phone = false } = {}) {
  const source = await readFile(new URL("../public/vpsf-embed-host.js", import.meta.url), "utf8");
  const listeners = new Map();
  const frameWindow = {};
  const frame = {
    contentWindow: frameWindow,
    src: "https://vpsf-calculator.onrender.com/",
    style: { cssText: "width:640px;max-width:640px;height:850px" },
    dataset: {}
  };
  const document = {
    body: { style: { overflow: "auto" }, dataset: {} },
    documentElement: { style: { overflow: "scroll" } },
    querySelector(selector) {
      assert.match(selector, /vpsf-calculator\.onrender\.com/);
      return frame;
    }
  };
  const window = {
    addEventListener(type, handler) { listeners.set(type, handler); },
    scrollX: 12,
    scrollY: 34,
    scrollToCalls: [],
    matchMedia(query) {
      assert.equal(query, "(max-width: 767px)");
      return { matches: phone };
    },
    scrollTo(x, y) { this.scrollToCalls.push([x, y]); }
  };
  vm.runInNewContext(source, { window, document, URL });
  return { document, frame, frameWindow, window, dispatch: listeners.get("message") };
}

test("large screens start in expanded desktop mode on the host page", async () => {
  const host = await loadHostBridge();

  assert.equal(host.frame.src, "https://vpsf-calculator.onrender.com/?view=desktop");
  assert.match(host.frame.style.cssText, /position:fixed/);
  assert.equal(host.document.body.style.overflow, "hidden");
});

test("phone screens start in the contained mobile mode", async () => {
  const host = await loadHostBridge({ phone: true });

  assert.equal(host.frame.src, "https://vpsf-calculator.onrender.com/?view=mobile");
  assert.equal(host.frame.style.cssText, "width:640px;max-width:640px;height:850px");
  assert.equal(host.document.body.style.overflow, "auto");
});

test("trusted calculator messages expand and restore the existing iframe", async () => {
  const host = await loadHostBridge();

  host.dispatch({
    origin: "https://vpsf-calculator.onrender.com",
    source: host.frameWindow,
    data: { type: "vpsf:set-view-mode", mode: "desktop" }
  });

  assert.match(host.frame.style.cssText, /position:fixed/);
  assert.match(host.frame.style.cssText, /width:100vw/);
  assert.equal(host.document.body.style.overflow, "hidden");
  assert.equal(host.document.documentElement.style.overflow, "hidden");

  host.dispatch({
    origin: "https://vpsf-calculator.onrender.com",
    source: host.frameWindow,
    data: { type: "vpsf:set-view-mode", mode: "mobile" }
  });

  assert.equal(host.frame.style.cssText, "width:640px;max-width:640px;height:850px");
  assert.equal(host.document.body.style.overflow, "auto");
  assert.equal(host.document.documentElement.style.overflow, "scroll");
  assert.deepEqual(host.window.scrollToCalls, [[12, 34]]);
});

test("host ignores messages from another origin or window", async () => {
  const host = await loadHostBridge();
  const original = host.frame.style.cssText;

  host.dispatch({
    origin: "https://attacker.example",
    source: host.frameWindow,
    data: { type: "vpsf:set-view-mode", mode: "desktop" }
  });
  host.dispatch({
    origin: "https://vpsf-calculator.onrender.com",
    source: {},
    data: { type: "vpsf:set-view-mode", mode: "desktop" }
  });

  assert.equal(host.frame.style.cssText, original);
});
