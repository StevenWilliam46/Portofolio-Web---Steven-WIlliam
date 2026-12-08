/* =====================================================================
   Standalone project pages (games.html · apps.html)
   nav · reveal · game cards + modal + GDDs · project filters
   ===================================================================== */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- Nav: scroll state, XP bar, burger ---------------- */
  const nav = $("#nav");
  const xp = $("#xpBar");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", scrollY > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    xp.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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

  /* ---------------- Filter chips (shared) ---------------- */
  function bindFilter(group, items, key) {
    if (!group) return;
    group.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      $$(".chip", group).forEach((c) => {
        c.classList.toggle("is-active", c === b);
        c.setAttribute("aria-pressed", String(c === b));
      });
      const f = b.dataset.filter;
      let shown = 0;
      items().forEach((el) => {
        const hide = f !== "all" && el.dataset[key] !== f;
        el.classList.toggle("is-hidden", hide);
        if (!hide) shown++;
      });
      const count = $("[data-count-label]");
      if (count) count.textContent = shown;
    });
  }

  /* ---------------- Games page ---------------- */
  const gamesEl = $("#games");
  if (gamesEl && typeof GAMES !== "undefined") {
    const ENGINE_ICON = {
      Unity: "https://cdn.simpleicons.org/unity/ffffff",
      Godot: "https://cdn.simpleicons.org/godotengine/478CBF",
      Roblox: "https://cdn.simpleicons.org/robloxstudio/00A2FF",
    };
    const ENGINE_LABEL = { Unity: "Unity (C#)", Godot: "Godot Engine", Roblox: "Roblox (Luau)" };
    const linkBtn = (url, label, cls = "btn--ghost") =>
      url
        ? `<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`
        : `<span class="btn ${cls}" aria-disabled="true" title="Coming soon">${label} · soon</span>`;
    const isPhoto = (g) => /\.(png|jpe?g|webp)$/i.test(g.image);

    gamesEl.innerHTML = GAMES.map((g, i) => `
      <article class="game game--full reveal" data-engine="${g.engine}" id="${g.id}" style="transition-delay:${(i % 2) * 90}ms">
        <div class="game__media" data-open="${g.id}" role="button" tabindex="0" aria-label="Open details for ${esc(g.title)}">
          <img src="${g.image}" alt="${esc(g.title)} gameplay" loading="lazy" class="${isPhoto(g) ? "is-photo" : ""}">
          <span class="game__engine"><img src="${ENGINE_ICON[g.engine]}" alt="">${g.engine}</span>
          ${g.status ? `<span class="game__status">🚧 ${esc(g.status)}</span>` : ""}
          <span class="game__play-hint"><span>INSPECT ▶</span></span>
        </div>
        <div class="game__body">
          <h2 class="game__title">${g.icon} ${esc(g.title)}</h2>
          <p class="game__tagline">${esc(g.tagline)}</p>
          <div class="game__badges">
            ${g.roles.map((r, j) => `<span class="tag ${j === 0 ? "tag--cyan" : "tag--green"}">${esc(r)}</span>`).join("")}
            ${g.award ? `<span class="tag tag--amber">🏆 ${esc(g.award)}</span>` : ""}
            <span class="tag">${esc(g.genre)}</span>
          </div>
          <p class="game__desc">${esc(g.description)}</p>
          <ul class="game__features">${g.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <p class="game__work"><b>🔧 My work:</b> ${esc(g.myWork)}</p>
          <div class="game__tags">${g.tags.map((t) => `<code>${esc(t)}</code>`).join("")}</div>
          <div class="game__actions">
            <button class="btn" type="button" data-open="${g.id}">Details</button>
            ${linkBtn(g.play, "▶ " + (g.playLabel || "Play"), "btn--red")}
            ${linkBtn(g.trailer, "🎬 Trailer")}
            ${linkBtn(g.gdd, "📄 GDD")}
          </div>
        </div>
      </article>`).join("");

    bindFilter($("#filters"), () => $$(".game", gamesEl), "engine");

    /* modal */
    const modal = $("#gameModal");
    const modalBody = $("#modalBody");
    const openGame = (id) => {
      const g = GAMES.find((x) => x.id === id);
      if (!g) return;
      modalBody.innerHTML = `
        <div class="modal__media">
          <img src="${g.image}" alt="${esc(g.title)} gameplay" class="${isPhoto(g) ? "is-photo" : ""}">
          <button class="modal__close" type="button" aria-label="Close" data-close>✕</button>
        </div>
        <div class="modal__content">
          <div class="game__badges">
            <span class="tag tag--cyan">${g.engine}</span>
            ${g.roles.map((r) => `<span class="tag tag--green">${esc(r)}</span>`).join("")}
            ${g.award ? `<span class="tag tag--amber">🏆 ${esc(g.award)}</span>` : ""}
            ${g.status ? `<span class="tag tag--amber">🚧 ${esc(g.status)}</span>` : ""}
          </div>
          <h3 id="modalTitle">${g.icon} ${esc(g.title)}</h3>
          <p class="game__tagline">${esc(g.tagline)}</p>
          <div class="modal__grid">
            <div>
              <p class="modal__label">// synopsis</p>
              <p>${esc(g.description)}</p>
              <p class="modal__label">// my contribution</p>
              <p>🔧 ${esc(g.myWork)}</p>
            </div>
            <div>
              <p class="modal__label">// key features</p>
              <ul class="modal__features">${g.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
              <p class="modal__label">// stack</p>
              <div class="game__tags">${g.tags.map((t) => `<code>${esc(t)}</code>`).join("")}</div>
            </div>
          </div>
          <div class="modal__actions">
            ${linkBtn(g.play, "▶ " + (g.playLabel || "Play"), "btn--red")}
            ${linkBtn(g.trailer, "🎬 Trailer")}
            ${linkBtn(g.gdd, "📄 Open GDD")}
          </div>
        </div>`;
      modal.showModal();
    };
    document.addEventListener("click", (e) => {
      const o = e.target.closest("[data-open]");
      if (o) { e.preventDefault(); openGame(o.dataset.open); }
    });
    gamesEl.addEventListener("keydown", (e) => {
      const o = e.target.closest(".game__media[data-open]");
      if (o && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openGame(o.dataset.open); }
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-close]")) modal.close();
    });

    /* GDD list */
    const gdd = $("#gddList");
    if (gdd) {
      gdd.innerHTML = GAMES.map((g, i) => `
        <li class="gdd__row reveal">
          <span class="gdd__num">${String(i + 1).padStart(2, "0")}</span>
          <span class="gdd__title">${g.icon} ${esc(g.title)}</span>
          <span class="gdd__meta"><small>Genre / Engine</small>${esc(g.genre)} · ${ENGINE_LABEL[g.engine]}</span>
          <span class="gdd__meta"><small>Role</small>${esc(g.gddRole)}</span>
          <span class="gdd__link">${linkBtn(g.gdd, "📄 Open GDD", "btn--small " + (g.gdd ? "" : "btn--ghost"))}</span>
        </li>`).join("");
    }

    /* open a game straight from a link such as games.html#lone-wolf */
    const hashId = decodeURIComponent(location.hash.slice(1));
    if (GAMES.some((g) => g.id === hashId)) setTimeout(() => openGame(hashId), 400);
  }

  /* ---------------- Web & Mobile page ---------------- */
  bindFilter($("#appFilters"), () => $$("[data-kind]"), "kind");

  /* ---------------- Reveal ---------------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-visible");
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
  $$(".reveal").forEach((el) => revealObs.observe(el));

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
