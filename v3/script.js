"use strict";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#nav-links");
const navigationLinks = [...navigation.querySelectorAll('a[href^="#"]')];

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  navigation.classList.remove("open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("open", !isOpen);
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  ) {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav")) closeMenu();
});
window.matchMedia("(min-width: 801px)").addEventListener("change", closeMenu);

const sections = [...document.querySelectorAll("main > section[id]:not(#interests)")];
let scrollPending = false;
function updateNavigation() {
  let activeId = sections[0].id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 150) activeId = section.id;
  }
  if (
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 5
  ) {
    activeId = sections[sections.length - 1].id;
  }
  navigationLinks.forEach((link) => {
    const active = link.hash === `#${activeId}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  scrollPending = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(updateNavigation);
    }
  },
  { passive: true },
);
window.addEventListener("resize", updateNavigation);
updateNavigation();

const filters = [...document.querySelectorAll(".filter")];
const publications = [...document.querySelectorAll(".publication")];
filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    let visibleCount = 0;
    publications.forEach((publication) => {
      const visible =
        button.dataset.filter === "all" ||
        publication.dataset.year === button.dataset.filter;
      publication.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    document.querySelector("#publication-count").textContent =
      `${visibleCount} publications shown.`;
  });
});

document.querySelector("#year").textContent = String(new Date().getFullYear());

// Restart each short demo when it enters the viewport.
const previews = document.querySelectorAll("#reddit-preview, #spark-preview");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle("in-view", entry.intersectionRatio >= 0.2);
    }
  }, { threshold: 0.2 });
  previews.forEach(preview => observer.observe(preview));
} else {
  previews.forEach(preview => preview.classList.add("in-view"));
}


const viewer = document.getElementById("viewer");
const full = document.querySelector("#full-size");
for (const link of document.querySelectorAll('[aria-haspopup="dialog"]')) {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const art = link.querySelector("img");
    const enlarged = viewer.querySelector("img");
    enlarged.src = art.currentSrc || art.src;
    enlarged.alt = art.alt;
    full.href = link.href;
    document.getElementById("view-title").textContent = link.closest("article").querySelector("h4").textContent;
    viewer.showModal();
  });
}
document.querySelector("#dismiss").onclick = () => viewer.close();
viewer.addEventListener("click", e => {

  if (e.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) viewer.close();
});

// Anchor the beak without easing the pointer or mirroring it at the edges.
// The native SVG cursor remains available in dialogs and reduced-motion mode.
(() => {
  const bird = document.getElementById('simorgh');
  const root = document.documentElement;
  const enabled = matchMedia('(any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  let previousX, previousTime = 0;
  let settle;

  function release() {
    root.classList.remove('bird-active');
    previousTime = 0;
    clearTimeout(settle);
  }

  function position(event) {
    if (event.pointerType !== 'mouse' || viewer.open || !enabled.matches || !bird.naturalWidth) {
      release();
      return;
    }
    const { clientX, clientY, timeStamp } = event;
    const elapsed = timeStamp - previousTime;
    const velocity = previousTime && elapsed > 0 && elapsed < 100 ? (clientX - previousX) / elapsed : 0;
    previousX = clientX;
    previousTime = timeStamp;
    bird.style.translate = (clientX - 1) + 'px ' + (clientY - 10) + 'px';
    bird.style.rotate = Math.max(-9, Math.min(9, velocity * 4)) + 'deg';
    root.classList.add('bird-active');
    clearTimeout(settle);
    settle = setTimeout(() => { bird.style.rotate = '0deg'; }, 65);
  }

  document.addEventListener('pointermove', position, { passive: true });
  document.addEventListener('pointerdown', event => {
    position(event);
    if (root.classList.contains('bird-active')) {
      bird.animate([{scale:1}, {scale:.83,offset:.36}, {scale:1}], {duration:190, easing:'ease-out'});
    }
  }, { passive: true });
  root.addEventListener('pointerleave', release);
  document.addEventListener('pointercancel', release);
  document.addEventListener('visibilitychange', release);
  window.addEventListener('blur', release);
  window.addEventListener('resize', release);
  enabled.addEventListener('change', release);
})();
