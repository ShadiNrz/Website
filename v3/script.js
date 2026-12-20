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

// Keep the click point precise. The ornament moves independently in the margin.
(() => {
  const root = document.documentElement;
  const bird = document.querySelector('#simorgh');
  const neck = bird.querySelector('.neck');
  const wing = bird.querySelector('.plume');
  const dot = document.querySelector('#pointer-dot');
  const fine = matchMedia('(any-pointer:fine) and (forced-colors:none)');
  const motion = matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)');
  let rest, y, target, facing, frame, last = 0, idle;
  let px = innerWidth / 2, py = innerHeight / 2;
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

  function settle(now) {
    frame = 0;
    if (!fine.matches || !motion.matches) return;
    const dt = Math.min(50, now - last);
    last = now;
    const distance = target - y;
    y += distance * (1 - Math.exp(-dt / 245));
    const angle = clamp(Math.atan2(py - y, Math.max(160, px)) * 23, -20, 14);
    facing += (angle - facing) * (1 - Math.exp(-dt / 160));
    bird.style.transform = 'translate(-50%,calc(' + y.toFixed(2) + 'px - 50%))';
    neck.style.transform = 'rotate(' + facing.toFixed(2) + 'deg)';
    if (Math.abs(distance) > .2 || Math.abs(facing - angle) > .1) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(settle);
  }
  function relax() {
    clearTimeout(idle);
    target = rest;
    px = innerWidth / 2;
    py = rest - 90;
    request();
  }
  function reset() {
    root.classList.remove('dot-active');
    clearTimeout(idle);
    cancelAnimationFrame(frame);
    frame = 0;
    facing = 0;
    rest = y = target = Math.min(innerHeight * .74,innerHeight - 55);
    neck.style.removeProperty('transform');
    bird.style.removeProperty('transform');
  }
  function point(event) {
    if (!fine.matches || event.pointerType !== 'mouse' || viewer.open) {
      root.classList.remove('dot-active');
      return;
    }
    px = event.clientX;
    py = event.clientY;
    dot.style.transform = 'translate3d(' + (px - 5.5) + 'px,' + (py - 5.5) + 'px,0)';
    dot.classList.toggle('over', !!event.target.closest('a,button,summary'));
    root.classList.add('dot-active');
    if (!motion.matches) return;
    // Small distant movements, a closer greeting as the mouse approaches the bird.
    const proximity = clamp(1 - px / (innerWidth * .52),0,1);
    target = clamp(rest + (py - rest) * (.12 + proximity * .83), 136, innerHeight - 58);
    clearTimeout(idle);
    idle = setTimeout(relax, 2600);
    request();
  }
  function leave() {
    root.classList.remove('dot-active');
    relax();
  }
  document.addEventListener('pointermove', point, {passive:true});
  document.addEventListener('pointerdown', event => {
    point(event);
    if (!motion.matches || !root.classList.contains('dot-active')) return;
    dot.animate([{scale:1},{scale:.75},{scale:1}],{duration:180});
    if (px < 150 && Math.abs(py-y) < 110) {
      wing.animate([{rotate:'0deg'},{rotate:'25deg'},{rotate:'0deg'}],
        {duration:450,easing:'ease-in-out'});
    }
  }, {passive:true});
  root.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  window.addEventListener('resize', reset);
  document.addEventListener('pointercancel', leave);
  viewer.addEventListener('close', leave);
  fine.addEventListener('change', reset);
  motion.addEventListener('change', reset);
  reset();
})();
