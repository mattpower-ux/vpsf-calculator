export const CALCULATOR_VIEW_MODE_KEY = "vpsf.calculator.viewMode";
const TRUSTED_EMBED_ORIGINS = new Set([
  "https://valuepersquarefoot.com",
  "https://www.valuepersquarefoot.com"
]);

export function normalizeCalculatorViewMode(value) {
  return value === "desktop" ? "desktop" : "mobile";
}

export function readCalculatorViewMode(storage = globalThis?.localStorage) {
  try {
    return normalizeCalculatorViewMode(storage?.getItem(CALCULATOR_VIEW_MODE_KEY));
  } catch {
    return "mobile";
  }
}

export function writeCalculatorViewMode(storage = globalThis?.localStorage, mode) {
  try {
    storage?.setItem(CALCULATOR_VIEW_MODE_KEY, normalizeCalculatorViewMode(mode));
  } catch {
    // Presentation preferences are optional when storage is unavailable.
  }
}

export function calculatorViewModeFromSearch(search = "", storage = globalThis?.localStorage) {
  const requested = new URLSearchParams(search).get("view");
  return requested === "desktop" || requested === "mobile"
    ? requested
    : readCalculatorViewMode(storage);
}

export function requestCalculatorViewMode(browserWindow, mode) {
  const normalized = normalizeCalculatorViewMode(mode);
  writeCalculatorViewMode(browserWindow?.localStorage, normalized);
  if (browserWindow?.self === browserWindow?.top) return "switched";

  try {
    const parentOrigin = new URL(browserWindow?.document?.referrer || "").origin;
    if (!TRUSTED_EMBED_ORIGINS.has(parentOrigin)) return "switched";
    browserWindow.parent?.postMessage(
      { type: "vpsf:set-view-mode", mode: normalized },
      parentOrigin
    );
    return "messaged";
  } catch {
    return "switched";
  }
}

