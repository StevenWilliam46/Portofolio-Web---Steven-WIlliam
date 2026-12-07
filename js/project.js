/* Project documentation pages: nav, table of contents, screenshot tabs, zoom */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* scroll progress */
  const xp = $("#xpBar");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    xp.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  const burger = $("#burger");
  const links = $("#navLinks");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!open));
    links.classList.toggle("is-open", !open);
  });
  $$("a", links).forEach((a) => a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    links.classList.remove("is-open");
  }));

  /* active section in TOC + nav */
  const tocLinks = new Map($$(".toc a, [data-nav]").map((a) => [a, a.getAttribute("href").slice(1)]));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      tocLinks.forEach((id, a) => a.classList.toggle("is-active", id === e.target.id));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  $$(".doc-sec").forEach((s) => obs.observe(s));

  /* screenshot tabs */
  $$(".shot-tabs .tab").forEach((tab) => tab.addEventListener("click", () => {
    $$(".shot-tabs .tab").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
    $$(".shots").forEach((g) => (g.hidden = g.dataset.group !== tab.dataset.shots));
  }));

  /* zoom */
  const zoom = $("#zoom");
  const zoomImg = $("#zoomImg");
  document.addEventListener("click", (e) => {
    const z = e.target.closest("[data-zoom]");
    if (z) {
      const img = $("img", z);
      zoomImg.src = img.src;
      zoomImg.alt = img.alt;
      zoom.showModal();
      return;
    }
    if (e.target === zoom || e.target.closest("[data-close]")) zoom.close();
  });

  $("#year").textContent = new Date().getFullYear();
})();
