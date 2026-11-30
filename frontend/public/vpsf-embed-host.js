(function installVpsfEmbedHostBridge() {
  "use strict";

  var CALCULATOR_ORIGIN = "https://vpsf-calculator.onrender.com";
  var FRAME_SELECTOR = 'iframe[title="VPSF Home Calculator"][src*="vpsf-calculator.onrender.com"]';
  var expandedState = null;

  function calculatorFrame() {
    return document.querySelector(FRAME_SELECTOR);
  }

  function expand(frame) {
    if (!expandedState) {
      expandedState = {
        frameStyle: frame.style.cssText,
        bodyOverflow: document.body.style.overflow,
        htmlOverflow: document.documentElement.style.overflow,
        scrollX: window.scrollX,
        scrollY: window.scrollY
      };
    }

    frame.style.cssText = [
      "display:block",
      "position:fixed",
      "inset:0",
      "left:0",
      "transform:none",
      "width:100vw",
      "max-width:none",
      "height:100dvh",
      "max-height:none",
      "border:0",
      "margin:0",
      "background:#fff",
      "z-index:2147483647"
    ].join(";");
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }

  function restore(frame) {
    if (!expandedState) return;
    frame.style.cssText = expandedState.frameStyle;
    document.body.style.overflow = expandedState.bodyOverflow;
    document.documentElement.style.overflow = expandedState.htmlOverflow;
    window.scrollTo(expandedState.scrollX, expandedState.scrollY);
    expandedState = null;
  }

  window.addEventListener("message", function onVpsfViewMode(event) {
    if (event.origin !== CALCULATOR_ORIGIN) return;
    if (!event.data || event.data.type !== "vpsf:set-view-mode") return;

    var frame = calculatorFrame();
    if (!frame || event.source !== frame.contentWindow) return;
    if (event.data.mode === "desktop") expand(frame);
    if (event.data.mode === "mobile") restore(frame);
  });

  var initialFrame = calculatorFrame();
  if (initialFrame) {
    var startsOnPhone = window.matchMedia("(max-width: 767px)").matches;
    var initialMode = startsOnPhone ? "mobile" : "desktop";
    var initialUrl = new URL(initialFrame.src);
    initialUrl.searchParams.set("view", initialMode);
    initialFrame.src = initialUrl.toString();
    if (initialMode === "desktop") expand(initialFrame);
  }
})();
