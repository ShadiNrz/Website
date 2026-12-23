"use strict";
// Keeps the manual Studio edits in place as the window changes size.
(() => {
  const $ = (s) => document.querySelector(s);
  const dots = [["interests", 963, -4], ["publications", 963, -4]];
  const shifted = [["#interests .eyebrow", 27], ["#about-heading", 15]];

  function layout() {
    for (const [id, basis, x] of dots) {
      const dot = $("#dot-" + id), scale = Math.min(1, $("#" + id).clientWidth / basis);
      dot.style.width = dot.style.height = 18 * scale + "px";
      dot.style.left = x * scale + "px";
    }
    for (const [selector] of shifted) $(selector).style.removeProperty("--shift");
    if (innerWidth <= 800) {
      for (const [selector, x] of shifted) {
        const el = $(selector), over = el.getBoundingClientRect().right - innerWidth;
        if (over > 0) el.style.setProperty("--shift", x - over + "px");
      }
    }
    dispatchEvent(new Event("portfolio-layout"));
  }
  let queued;
  addEventListener("resize", () => {
    clearTimeout(queued);
    queued = setTimeout(layout, 80);
  });
  document.addEventListener("toggle", layout, true);
  addEventListener("load", layout);
  document.fonts?.ready.then(layout);
  layout();
})();
