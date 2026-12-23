"use strict";
// Keeps the manual Studio edits in place as the window changes size.
(() => {
  const $ = (s) => document.querySelector(s);
  const dots = [["interests", 963, -4], ["research", 1120, 74], ["publications", 963, -4]];
  const shifted = [["#interests .eyebrow", 27], ["#about-heading", 15], [".edit-tag", 98]];
  const heading = $("#research-heading"), papers = $("#publications");

  function fitPapers() {
    // The section keeps the height set in Studio; narrow screens scale to fit it.
    const height = 1184;
    papers.style.zoom = "";
    papers.style.minHeight = "0";
    let amount = 1;
    for (let i = 0; i < 4; i++) {
      const actual = papers.getBoundingClientRect().height;
      if (actual <= height + 1 || amount <= 0.68) break;
      amount = Math.max(0.68, (amount * height) / actual);
      papers.style.zoom = amount;
    }
    papers.style.minHeight = height / amount + "px";
  }

  function alignMarker() {
    const dot = $("#dot-research");
    heading.classList.remove("has-marker");
    dot.style.translate = "";
    const box = heading.getBoundingClientRect(), r = dot.getBoundingClientRect();
    if (r.bottom < box.top - 8 || r.top > box.bottom + 8 || r.right < box.left - 30 || r.left > box.right + 15) return;
    heading.classList.add("has-marker");
    const size = parseFloat(getComputedStyle(heading).fontSize) * 0.4;
    dot.style.width = dot.style.height = size + "px";
    dot.style.translate = box.left - r.left + "px " + (box.top + (box.height - size) / 2 - r.top) + "px";
  }

  function layout() {
    papers.style.zoom = "";
    for (const [id, basis, x] of dots) {
      const dot = $("#dot-" + id), scale = Math.min(1, $("#" + id).clientWidth / basis);
      dot.style.width = dot.style.height = 18 * scale + "px";
      dot.style.left = x * scale + "px";
    }
    for (const [selector] of shifted) $(selector).style.removeProperty("--shift");
    fitPapers();
    if (innerWidth <= 800) {
      for (const [selector, x] of shifted) {
        const el = $(selector), over = el.getBoundingClientRect().right - innerWidth;
        if (over > 0) el.style.setProperty("--shift", x - over + "px");
      }
    }
    alignMarker();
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
