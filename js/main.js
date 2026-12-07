/* =====================================================================
   Steven William — Portfolio interactions
   ===================================================================== */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ENGINE_ICON = {
    Unity: "https://cdn.simpleicons.org/unity/ffffff",
    Godot: "https://cdn.simpleicons.org/godotengine/478CBF",
    Roblox: "https://cdn.simpleicons.org/robloxstudio/00A2FF",
  };

  /* ---------------- Achievements ---------------- */
  const ACHIEVEMENTS = {
    start:   { icon: "🕹️", title: "Press Start",       desc: "Booted up the portfolio." },
    profile: { icon: "📜", title: "Read the Lore",      desc: "Checked out the player profile." },
    loadout: { icon: "🎒", title: "Inventory Check",    desc: "Inspected the equipped loadout." },
    quests:  { icon: "🗺️", title: "Quest Giver",        desc: "Opened the quest log." },
    inspect: { icon: "🔍", title: "Completionist",      desc: "Inspected a game in detail." },
    gdd:     { icon: "📐", title: "Design Doc Diver",   desc: "Found the game design documents." },
    side:    { icon: "🧩", title: "Side Quester",       desc: "Explored the side quests." },
    contact: { icon: "🪙", title: "Insert Coin",        desc: "Reached the contact screen." },
    konami:  { icon: "👾", title: "Old School",         desc: "Entered the secret code. CRT mode toggled!" },
    goose:   { icon: "💬", title: "Honk!",              desc: "Said hi to Goose Avenger." },
  };
  const unlocked = new Set();
  const achTotal = Object.keys(ACHIEVEMENTS).length;
  $("#achTotal").textContent = achTotal;

  function unlock(id) {
    const a = ACHIEVEMENTS[id];
    if (!a || unlocked.has(id)) return;
    unlocked.add(id);
    $("#achCount").textContent = unlocked.size;
    const btn = $("#trophyBtn");
    btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");

    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span class="toast__icon">${a.icon}</span>
      <div><small>Achievement unlocked · ${unlocked.size}/${achTotal}</small><b>${esc(a.title)}</b><p>${esc(a.desc)}</p></div>`;
    $("#toasts").appendChild(t);
    setTimeout(() => t.remove(), 4200);
  }

  $("#trophyBtn").addEventListener("click", () => {
    const missing = Object.keys(ACHIEVEMENTS).filter((k) => !unlocked.has(k));
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span class="toast__icon">🏆</span><div><small>Progress</small><b>${unlocked.size} / ${achTotal} unlocked</b>
      <p>${missing.length ? "Keep exploring — some are hidden 👀" : "100% complete. You're hired? 😄"}</p></div>`;
    $("#toasts").appendChild(t);
    setTimeout(() => t.remove(), 4200);
  });

  /* ---------------- Boot screen ---------------- */
  const boot = $("#boot");
  const startSite = () => {
    if (boot.classList.contains("is-done")) return;
    boot.classList.add("is-done");
    document.body.classList.remove("is-booting");
    sessionStorage.setItem("booted", "1");
    glitchTitle();
    setTimeout(() => unlock("start"), 700);
  };

  if (sessionStorage.getItem("booted") || reduceMotion || /nointro/.test(location.search)) {
    boot.classList.add("is-done");
    setTimeout(() => unlock("start"), 600);
  } else {
    document.body.classList.add("is-booting");
    const lines = [
      "&gt; loading player_profile ......... <span class='ok'>OK</span>",
      "&gt; mounting engines [unity|godot|roblox] <span class='ok'>OK</span>",
      "&gt; compiling quest_log.cs ......... <span class='ok'>OK</span>",
      "&gt; player 1 status: <span class='ok'>READY</span>",
    ];
    const log = $("#bootLog");
    const bar = $("#bootBar");
    let p = 0;
    const tick = setInterval(() => {
      p += 4 + Math.random() * 9;
      if (p >= 100) p = 100;
      bar.style.width = p + "%";
      const shown = Math.min(lines.length, Math.floor((p / 100) * lines.length + 0.3));
      log.innerHTML = lines.slice(0, shown).join("<br>");
      if (p === 100) {
        clearInterval(tick);
        boot.classList.add("is-ready");
        $("#bootStart").focus({ preventScroll: true });
        setTimeout(startSite, 4500);
      }
    }, 70);
    boot.addEventListener("click", () => boot.classList.contains("is-ready") && startSite());
    window.addEventListener("keydown", function onKey() {
      if (boot.classList.contains("is-ready")) { startSite(); window.removeEventListener("keydown", onKey); }
    });
  }

  /* ---------------- Background: drifting pixel stars ---------------- */
  const canvas = $("#bg");
  const ctx = canvas.getContext("2d");
  let W, H, stars = [], mouse = { x: 0, y: 0 };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * dpr;
    H = canvas.height = innerHeight * dpr;
    const n = Math.round((innerWidth * innerHeight) / 9000);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      z: Math.random() * 0.8 + 0.2,
      s: (Math.random() < 0.12 ? 3 : 2) * dpr,
      tw: Math.random() * Math.PI * 2,
      c: Math.random() < 0.18 ? "0,247,255" : Math.random() < 0.08 ? "245,181,68" : "200,220,255",
    }));
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const scrollY = window.scrollY;
    for (const st of stars) {
      st.y -= st.z * 0.15;
      if (st.y < -10) { st.y = H + 10; st.x = Math.random() * W; }
      const px = st.x + mouse.x * st.z * 18;
      const py = ((st.y - scrollY * st.z * 0.25) % H + H) % H + mouse.y * st.z * 18;
      const a = (0.35 + 0.65 * Math.abs(Math.sin(t / 1400 + st.tw))) * st.z;
      ctx.fillStyle = `rgba(${st.c},${a.toFixed(3)})`;
      ctx.fillRect(px | 0, py | 0, st.s, st.s);
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  requestAnimationFrame(draw);

  /* ---------------- Nav: scroll state, XP bar, active link, burger ---------------- */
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

  const navMap = new Map($$("[data-nav]").map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      navMap.forEach((a, key) => a.classList.toggle("is-active", key === id));
      const ach = e.target.dataset.ach;
      if (ach && !document.body.classList.contains("is-booting")) unlock(ach);
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("section[id]").forEach((s) => sectionObs.observe(s));

  /* ---------------- Hero: typing + glitch + card tilt ---------------- */
  const roles = [
    "Game Programmer & Developer",
    "Unity (C#) · Godot (GDScript) · Roblox (Luau)",
    "Gameplay systems & OOP game logic",
    "Game Designer at heart",
  ];
  const typed = $("#typed");
  if (!reduceMotion) {
    let ri = 0, ci = roles[0].length, del = true;
    const loop = () => {
      const word = roles[ri];
      ci += del ? -1 : 1;
      typed.textContent = word.slice(0, ci);
      let delay = del ? 28 : 55;
      if (!del && ci === word.length) { del = true; delay = 2200; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; delay = 350; }
      setTimeout(loop, delay);
    };
    setTimeout(loop, 3200);
  }

  const title = $(".hero__title");
  function glitchTitle() {
    if (reduceMotion) return;
    title.classList.remove("glitch"); void title.offsetWidth; title.classList.add("glitch");
  }
  title.addEventListener("mouseenter", glitchTitle);
  setInterval(() => !document.hidden && glitchTitle(), 9000);

  const card = $("#pcard");
  if (!reduceMotion && matchMedia("(hover: hover)").matches) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
      card.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------------- Loadout tabs ---------------- */
  const tabsEl = $("#loadoutTabs");
  const inv = $("#inventory");
  const info = $("#invInfo");
  const cats = Object.keys(LOADOUT);
  const CAT_LABEL = { Engines: "🎮 Engines", Languages: "💻 Languages", Mobile: "📱 Mobile", Web: "🌐 Web", Tools: "🧰 Tools" };
  const CAT_NOTE = {
    Engines: "Shipped projects in all three engines.",
    Languages: "Core game logic in C# with OOP principles, GDScript and Luau.",
    Mobile: "Flutter front end · JS services (JSON) · SQL databases.",
    Web: "Full stack: HTML/CSS/JS front end, Laravel / Express REST back end.",
    Tools: "Version control, API testing, UI design and 3D.",
  };

  tabsEl.innerHTML = cats.map((c, i) =>
    `<button class="tab" role="tab" type="button" aria-selected="${i === 0}" data-cat="${c}">${CAT_LABEL[c] || c}<small>${LOADOUT[c].length}</small></button>`
  ).join("");

  function renderInv(cat) {
    inv.innerHTML = LOADOUT[cat].map((it, i) => {
      const icon = it.icon
        ? `<img src="https://cdn.simpleicons.org/${it.icon}/${it.color}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;slot__abbr&quot;>${esc(it.name.slice(0, 2))}</span>'">`
        : `<span class="slot__abbr">${esc(it.abbr)}</span>`;
      return `<div class="slot" tabindex="0" style="--i:${i};--c:#${it.color}" data-name="${esc(it.name)}">${icon}<span class="slot__name">${esc(it.name)}</span></div>`;
    }).join("");
    info.innerHTML = `<span class="mono">&gt;</span> ${esc(CAT_NOTE[cat] || "")}`;
  }
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (!b) return;
    $$(".tab", tabsEl).forEach((t) => t.setAttribute("aria-selected", String(t === b)));
    renderInv(b.dataset.cat);
  });
  tabsEl.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const tabs = $$(".tab", tabsEl);
    const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    n.click(); n.focus();
  });
  const showItem = (e) => {
    const s = e.target.closest(".slot");
    if (s) info.innerHTML = `<span class="mono">&gt;</span> equipped: <b>${s.dataset.name}</b>`;
  };
  inv.addEventListener("mouseover", showItem);
  inv.addEventListener("focusin", showItem);
  renderInv(cats[0]);

  /* ---------------- Games ---------------- */
  const gamesEl = $("#games");
  const linkBtn = (url, label, cls = "btn--ghost") =>
    url
      ? `<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`
      : `<span class="btn ${cls}" aria-disabled="true" title="Coming soon">${label} · soon</span>`;
  const isPhoto = (g) => /\.(png|jpe?g|webp)$/i.test(g.image);

  gamesEl.innerHTML = GAMES.map((g, i) => `
    <article class="game reveal" data-engine="${g.engine}" style="transition-delay:${(i % 2) * 90}ms">
      <div class="game__media" data-open="${g.id}" role="button" tabindex="0" aria-label="Open details for ${esc(g.title)}">
        <img src="${g.image}" alt="${esc(g.title)} gameplay" loading="lazy" class="${isPhoto(g) ? "is-photo" : ""}">
        <span class="game__engine"><img src="${ENGINE_ICON[g.engine]}" alt="">${g.engine}</span>
        ${g.status ? `<span class="game__status">🚧 ${esc(g.status)}</span>` : ""}
        <span class="game__play-hint"><span>INSPECT ▶</span></span>
      </div>
      <div class="game__body">
        <h3 class="game__title">${g.icon} ${esc(g.title)}</h3>
        <p class="game__tagline">${esc(g.tagline)}</p>
        <div class="game__badges">
          ${g.roles.map((r, j) => `<span class="tag ${j === 0 ? "tag--cyan" : "tag--green"}">${esc(r)}</span>`).join("")}
          ${g.award ? `<span class="tag tag--amber">🏆 ${esc(g.award)}</span>` : ""}
          <span class="tag">${esc(g.genre)}</span>
        </div>
        <p class="game__desc">${esc(g.description)}</p>
        <div class="game__tags">${g.tags.map((t) => `<code>${esc(t)}</code>`).join("")}</div>
        <div class="game__actions">
          <button class="btn" type="button" data-open="${g.id}">Details</button>
          ${linkBtn(g.play, "▶ " + (g.playLabel || "Play"), "btn--red")}
          ${linkBtn(g.trailer, "🎬 Trailer")}
        </div>
      </div>
    </article>`).join("");

  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$(".chip", e.currentTarget).forEach((c) => c.classList.toggle("is-active", c === b));
    const f = b.dataset.filter;
    $$(".game", gamesEl).forEach((card) => {
      card.classList.toggle("is-hidden", f !== "all" && card.dataset.engine !== f);
    });
  });

  /* ---------------- Modal ---------------- */
  const modal = $("#gameModal");
  const modalBody = $("#modalBody");
  function openGame(id) {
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
    unlock("inspect");
  }
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]");
    if (o) { e.preventDefault(); openGame(o.dataset.open); return; }
    const og = e.target.closest("[data-open-game]");
    if (og) { e.preventDefault(); openGame(og.dataset.openGame); }
  });
  gamesEl.addEventListener("keydown", (e) => {
    const o = e.target.closest(".game__media[data-open]");
    if (o && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openGame(o.dataset.open); }
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) modal.close();
  });

  /* ---------------- GDD list ---------------- */
  const ENGINE_LABEL = { Unity: "Unity (C#)", Godot: "Godot Engine", Roblox: "Roblox (Luau)" };
  $("#gddList").innerHTML = GAMES.map((g, i) => `
    <li class="gdd__row reveal">
      <span class="gdd__num">${String(i + 1).padStart(2, "0")}</span>
      <span class="gdd__title">${g.icon} ${esc(g.title)}</span>
      <span class="gdd__meta"><small>Genre / Engine</small>${esc(g.genre)} · ${ENGINE_LABEL[g.engine]}</span>
      <span class="gdd__meta"><small>Role</small>${esc(g.gddRole)}</span>
      <span class="gdd__link">${linkBtn(g.gdd, "📄 Open GDD", "btn--small " + (g.gdd ? "" : "btn--ghost"))}</span>
    </li>`).join("");

  /* ---------------- GitHub chart fallback ---------------- */
  $("#ghChart").addEventListener("error", () => { $("#activity").style.display = "none"; });

  /* ---------------- Reveal + counters ---------------- */
  const countUp = (el) => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-visible");
      $$("[data-count]", e.target).forEach(countUp);
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------------- Copy email ---------------- */
  $("#copyEmail").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      btn.textContent = "Copied ✓";
    } catch {
      btn.textContent = "Select ↑";
    }
    setTimeout(() => (btn.textContent = "Copy"), 1800);
  });

  /* ---------------- Konami code → CRT mode ---------------- */
  const code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let pos = 0;
  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : k === code[0] ? 1 : 0;
    if (pos === code.length) {
      pos = 0;
      document.body.classList.toggle("crt");
      unlock("konami");
    }
  });

  $("#year").textContent = new Date().getFullYear();

  /* expose helpers for the Goose assistant (js/goose.js) */
  window.Portfolio = {
    openGame,
    unlock,
    toggleCRT: () => document.body.classList.toggle("crt"),
  };
})();
