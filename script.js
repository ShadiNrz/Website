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
window.matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);

const sections = [...document.querySelectorAll("main > section[id]")];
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

// Keep the current subreddit still while its link is being read.
function initCommunityGallery(gallery) {
  const strip = gallery.querySelector(".reddit-strip");
  const pages = Array.from(strip.children);
  const picks = [...gallery.querySelectorAll(".pick")];
  const toggle = gallery.querySelector(".cycle");
  const link = gallery.querySelector(".community-link");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let direction = 1;
  let playing = !motion.matches;
  let visible = false;
  let hovering = false;
  let timer;
  function show(next) {
    index = next;
    if (index === pages.length - 1) direction = -1;
    if (index === 0) direction = 1;
    strip.style.transform = "translateX(" + (-100 * index) + "%)";
    pages.forEach((page, i) => {
      page.tabIndex = i === index ? 0 : -1;
      page.setAttribute("aria-hidden", String(i !== index));
      picks[i].setAttribute("aria-pressed", String(i === index));
    });
    link.href = pages[index].href;
    link.textContent = picks[index].textContent + " ↗";
  }
  function schedule() {
    clearTimeout(timer);
    toggle.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    toggle.firstElementChild.textContent = playing ? "Ⅱ" : "▶";
    if (!playing || !visible || document.hidden || hovering ||
        strip.contains(document.activeElement) || document.activeElement === link) return;
    timer = setTimeout(() => {
      show(index + direction);
      schedule();
    }, 3600);
  }
  toggle.addEventListener("click", () => {
    playing = !playing;
    schedule();
  });
  picks.forEach((pick, i) => pick.addEventListener("click", () => {
    playing = false;
    show(i);
    schedule();
  }));
  strip.addEventListener("pointerenter", e => {
    hovering = e.pointerType === "mouse";
    schedule();
  });
  strip.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });
  gallery.addEventListener("focusin", schedule);
  gallery.addEventListener("focusout", () => queueMicrotask(schedule));
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", () => {
    if (motion.matches) playing = false;
    schedule();
  });
  gallery.querySelector(".reddit-controls").hidden = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.3 }).observe(gallery);
  schedule();
}
document.querySelectorAll(".reddit-gallery").forEach(initCommunityGallery);
