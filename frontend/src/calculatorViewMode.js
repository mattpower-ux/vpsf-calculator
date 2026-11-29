export const CALCULATOR_VIEW_MODE_KEY = "vpsf.calculator.viewMode";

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
  if (normalized !== "desktop" || browserWindow?.self === browserWindow?.top) return "switched";

  const destination = new URL(browserWindow.location.href);
  destination.searchParams.set("view", "desktop");
  browserWindow.open(destination.toString(), "_blank", "noopener,noreferrer");
  return "opened";
}

