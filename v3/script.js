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

// Keep the bird next to the mouse and out of the way of touch and keyboard users.
(() => {
  const bird = document.getElementById("simorgh");
  const enabled = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  let x, y, targetX, targetY, frame, idle, lastTime;
  let left = false, above = false;

  function hide() {
    clearTimeout(idle);
    cancelAnimationFrame(frame);
    frame = 0;
    bird.classList.remove("tracking");
  }

  function glide(now) {
    const step = 1 - Math.exp(-Math.max(0, now - lastTime) / 45);
    lastTime = now;
    x += (targetX - x) * step;
    y += (targetY - y) * step;
    const moving = Math.hypot(targetX - x, targetY - y) > 0.5;
    const tilt = moving ? Math.max(-9, Math.min(9, (targetX - x) / 5)) : 0;
    // The ornament faces left even when it moves to the other side of the pointer.
    bird.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) +
      'px,0) rotate(' + tilt + 'deg) scaleX(-1)';
    frame = moving ? requestAnimationFrame(glide) : 0;
  }

  document.addEventListener("pointermove", event => {
    if (!enabled.matches || event.pointerType !== "mouse" || event.buttons || viewer.open) {
      hide();
      return;
    }
    const size = bird.offsetWidth;
    const gap = 12;
    const spaceX = document.documentElement.clientWidth - event.clientX;
    const spaceY = innerHeight - event.clientY;
    // Avoid flipping back and forth when hovering near an edge.
    left = spaceX < size + gap + (left ? 26 : 4);
    above = spaceY < size + gap + (above ? 26 : 4);
    targetX = event.clientX + (left ? -size - gap : gap);
    targetY = event.clientY + (above ? -size - gap : gap);
    if (!bird.classList.contains("tracking")) {
      x = targetX;
      y = targetY;
      lastTime = performance.now();
      glide(lastTime);
      bird.classList.add("tracking");
    } else if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(glide);
    }
    clearTimeout(idle);
    idle = setTimeout(hide, 2800);
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", hide);
  document.addEventListener("keydown", hide);
  document.addEventListener("pointerdown", hide);
  window.addEventListener("blur", hide);
  window.addEventListener("resize", hide);
  enabled.addEventListener("change", hide);
})();
