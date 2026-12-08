/* =====================================================================
   GOOSE AVENGER — portfolio assistant ("Goose")
   Runs fully in the browser: answers from data.js (PROFILE, GAMES, LOADOUT).
   Bilingual: replies in Indonesian when the visitor writes in Indonesian.
   ===================================================================== */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = () => window.Portfolio || {};
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- pixel goose avatar (16×16) ---------- */
  const GOOSE_PX = [
    "................",
    "................",
    "......WWWW......",
    ".....WWWWWW.....",
    "..CCCCCCECCC....",
    ".C..WWWWWWWOO...",
    "....WWWWWWWOOO..",
    ".....WWWWW......",
    "......WWWW......",
    "......WWWW......",
    ".....RRRRRR.....",
    "....SWWWWWWS....",
    "...SWWWWWWWWS...",
    "...SSWWWWWWSS...",
    "....SSSSSSSS....",
    "................",
  ];
  const PX_COLOR = { W: "#F4F7FB", C: "#00F7FF", E: "#070A12", O: "#F5A524", S: "#B8C4D6", R: "#FA5C5C" };
  const gooseSVG = (cls = "") => {
    let r = "";
    GOOSE_PX.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (PX_COLOR[ch]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PX_COLOR[ch]}"/>`;
      })
    );
    return `<svg class="${cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  };

  /* ---------- language ---------- */
  const ID_WORDS =
    /\b(apa|apakah|siapa|gimana|bagaimana|bisa|dong|kak|kontak|hubungi|keahlian|proyek|karya|kerja|magang|kuliah|kampus|dimana|tolong|halo|hai|makasih|terima|kasih|aja|saja|mau|ingin|lihat|tunjukkan|jelaskan|ceritakan|tentang|bikin|buat|yang|ini|itu|dan|atau|sedang|lagi|punya|berapa|mana|kapan|kenapa|mengapa|saya|aku|kamu|dia|nya|game\w*nya|pakai|pake|lowongan|tinggal|jurusan|rahasia|selamat|pagi|siang|sore|malam)\b/i;
  let lang = (navigator.language || "en").toLowerCase().startsWith("id") ? "id" : "en";
  const detect = (t) => {
    const idHits = (t.match(new RegExp(ID_WORDS.source, "gi")) || []).length;
    if (idHits >= 1) lang = "id";
    else if (/\b(the|what|who|how|can|is|are|does|show|tell|me|your|his|about|please|hello|hi)\b/i.test(t)) lang = "en";
    return lang;
  };
  const L = (en, id) => (lang === "id" ? id : en);

  /* ---------- helpers for replies ---------- */
  const go = (hash) => () => {
    if (innerWidth < 640) close();
    document.querySelector(hash)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };
  const ext = (label, href) => ({ label, href });
  const run = (label, fn) => ({ label, run: fn });
  const gameById = (id) => GAMES.find((g) => g.id === id);
  const gameLine = (g) =>
    `<li><b>${g.icon} ${esc(g.title)}</b> — ${esc(g.genre)} · ${esc(g.engine)}${g.status ? ` · <i>${esc(g.status)}</i>` : ""}</li>`;
  const skillNames = (cat) => LOADOUT[cat].map((s) => esc(s.name)).join(", ");
  const engineName = { Unity: "Unity (C#)", Godot: "Godot (GDScript)", Roblox: "Roblox Studio (Luau)" };

  const CHIPS = () =>
    lang === "id"
      ? ["Siapa Steven?", "Tunjukkan game-nya", "Skill apa saja?", "Bisa magang?", "Kontak"]
      : ["Who is Steven?", "Show me the games", "What are his skills?", "Is he open to work?", "Contact"];

  /* ---------- intents ---------- */
  const INTENTS = [
    {
      id: "game",
      test: (t) => {
        if (/odys|oddy|odyss|journey|troy|ithaca|homer/i.test(t)) return "odysseus";
        if (/camelot|last knight|knight|ksatria|kesatria/i.test(t)) return "last-knight";
        if (/lone ?wolf|wolf|akagane|serigala|warlord/i.test(t)) return "lone-wolf";
        if (/last ?mile|butcher|hantu|ghost|horror|horor|seram/i.test(t)) return "last-mile";
        return null;
      },
      weight: 5,
      reply: (id) => {
        const g = gameById(id);
        const work = g.roles.includes("Solo Developer")
          ? L("He built it <b>solo</b> — design, programming, and level building.", "Dibuat <b>solo</b> — desain, programming, dan level building.")
          : L(`His role: <b>${esc(g.roles[0])}</b> — ${esc(g.myWork)}`, `Perannya: <b>${esc(g.roles[0])}</b> — ${esc(g.myWork)}`);
        const actions = [run(L("Open details", "Lihat detail"), () => P().openGame?.(g.id))];
        if (g.gdd) actions.push(ext("📄 GDD ↗", g.gdd));
        if (g.play) actions.push(ext(L("▶ Play ↗", "▶ Main ↗"), g.play));
        return {
          html: `<p><b>${g.icon} ${esc(g.title)}</b> <span class="g-dim">· ${esc(g.engine)} · ${esc(g.genre)}</span></p>
                 <p><i>${esc(g.tagline)}</i></p>
                 <p>${esc(g.description)}</p>
                 <p>${work}</p>
                 ${g.award ? `<p>🏆 ${L("Featured at", "Tampil di")} <b>${esc(g.award)}</b>.</p>` : ""}`,
          actions,
        };
      },
    },
    {
      id: "engine",
      test: (t) => {
        if (/\bunity\b|c#|c sharp|csharp/i.test(t)) return "Unity";
        if (/godot|gdscript/i.test(t)) return "Godot";
        if (/roblox|luau/i.test(t)) return "Roblox";
        return null;
      },
      weight: 3,
      reply: (eng) => {
        const list = GAMES.filter((g) => g.engine === eng);
        return {
          html: `<p>${L(`With <b>${engineName[eng]}</b>, Steven has built:`, `Dengan <b>${engineName[eng]}</b>, Steven sudah membuat:`)}</p>
                 <ul>${list.map(gameLine).join("")}</ul>`,
          actions: list.map((g) => run(`${g.icon} ${g.title}`, () => P().openGame?.(g.id))),
        };
      },
    },
    {
      id: "goose",
      keys: /who are you|your name|what are you|kamu siapa|siapa kamu|nama kamu|kamu itu|goose|avenger|bebek|angsa/i,
      reply: () => ({
        html: L(
          `<p>HONK! I'm <b>Goose Avenger</b> — call me <b>Goose</b>. I'm Steven's portfolio assistant.</p>
           <p>I know his games, skills, studies and how to reach him. Ask away, in English or Bahasa Indonesia!</p>`,
          `<p>HONK! Aku <b>Goose Avenger</b> — panggil saja <b>Goose</b>. Aku asisten portofolio Steven.</p>
           <p>Aku tahu soal game, skill, kuliah, dan cara menghubungi Steven. Tanya saja, boleh pakai Bahasa Indonesia atau English!</p>`
        ),
      }),
    },
    {
      id: "greet",
      keys: /^(hi|hello|hey|yo|hola|halo|hai|helo|hallo|pagi|siang|sore|malam|selamat|honk|sup)\b/i,
      reply: () => ({
        html: L(
          `<p>Honk honk! 👋 Welcome to Steven's portfolio. What would you like to know?</p>`,
          `<p>Honk honk! 👋 Selamat datang di portofolio Steven. Mau tahu tentang apa?</p>`
        ),
        chips: true,
      }),
    },
    {
      id: "cv",
      keys: /\bcv\b|resume|résumé|curriculum|riwayat hidup/i,
      reply: () => ({
        html: L(
          `<p>Here's Steven's <b>CV</b> 📄 — a one-page summary of his skills, game projects, mobile &amp; web projects, education and certifications.</p>`,
          `<p>Ini <b>CV</b> Steven 📄 — ringkasan satu halaman tentang skill, proyek game, proyek mobile &amp; web, pendidikan dan sertifikasinya.</p>`
        ),
        actions: [
          ext(L("📄 View CV ↗", "📄 Lihat CV ↗"), PROFILE.cv),
          ext("✉ Email ↗", `mailto:${PROFILE.email}`),
        ],
      }),
    },
    {
      id: "hire",
      keys: /hire|intern|internship|job|work with|available|availability|open to|recruit|vacanc|position|role|magang|kerja|lowongan|rekrut|posisi|kerjasama|kolaborasi|collab/i,
      reply: () => ({
        html: L(
          `<p>Yes! 🎯 Steven is <b>actively looking for an internship or work</b> as a <b>Game Developer, Game Programmer, or Game Designer</b>.</p>
           <p>He's also open to <b>junior game programmer roles, game jams, and collaborations</b>. Based in Jakarta / Bandung, Indonesia.</p>`,
          `<p>Bisa! 🎯 Steven sedang <b>aktif mencari magang atau pekerjaan</b> sebagai <b>Game Developer, Game Programmer, atau Game Designer</b>.</p>
           <p>Dia juga terbuka untuk <b>posisi junior game programmer, game jam, dan kolaborasi</b>. Domisili Jakarta / Bandung, Indonesia.</p>`
        ),
        actions: [
          ext("✉ Email ↗", `mailto:${PROFILE.email}`),
          ext("LinkedIn ↗", PROFILE.links.linkedin),
          run(L("Go to contact", "Ke bagian kontak"), go("#contact")),
        ],
      }),
    },
    {
      id: "contact",
      keys: /contact|email|e-mail|mail|reach|linkedin|message|dm|kontak|hubungi|menghubungi|surel|nomor/i,
      reply: () => ({
        html: L(
          `<p>The fastest way to reach Steven:</p>
           <ul><li>✉ <b>${esc(PROFILE.email)}</b></li><li>💼 LinkedIn: Steven William</li></ul>`,
          `<p>Cara tercepat menghubungi Steven:</p>
           <ul><li>✉ <b>${esc(PROFILE.email)}</b></li><li>💼 LinkedIn: Steven William</li></ul>`
        ),
        actions: [
          run(L("📋 Copy email", "📋 Salin email"), async (btn) => {
            try { await navigator.clipboard.writeText(PROFILE.email); btn.textContent = L("Copied ✓", "Tersalin ✓"); }
            catch { btn.textContent = PROFILE.email; }
          }),
          ext("✉ Email ↗", `mailto:${PROFILE.email}`),
          ext("LinkedIn ↗", PROFILE.links.linkedin),
        ],
      }),
    },
    {
      id: "gdd",
      keys: /gdd|design doc|game design|document|dokumen|desain game/i,
      reply: () => {
        const withDoc = GAMES.filter((g) => g.gdd);
        return {
          html: L(
            `<p>Steven writes a <b>Game Design Document</b> for his projects. Public ones so far:</p>`,
            `<p>Steven menulis <b>Game Design Document</b> untuk proyeknya. Yang sudah bisa dibuka:</p>`
          ) + `<ul>${withDoc.map((g) => `<li>${g.icon} <b>${esc(g.title)}</b></li>`).join("")}</ul>`,
          actions: [...withDoc.map((g) => ext(`📄 ${g.title} ↗`, g.gdd)), run(L("See all GDDs", "Lihat semua GDD"), go("#gdd"))],
        };
      },
    },
    {
      id: "games",
      keys: /games?|project|portfolio|made|built|create|work(s)? |proyek|karya|bikin|buat|dibuat/i,
      reply: () => ({
        html: L(
          `<p>Steven has <b>${GAMES.length} featured games</b> across 3 engines:</p>`,
          `<p>Steven punya <b>${GAMES.length} game unggulan</b> di 3 engine:</p>`
        ) + `<ul>${GAMES.map(gameLine).join("")}</ul><p class="g-dim">${L("Tap one for details.", "Pilih salah satu untuk detail.")}</p>`,
        actions: [...GAMES.map((g) => run(`${g.icon} ${g.title}`, () => P().openGame?.(g.id))), run(L("Open Quest Log", "Buka Quest Log"), go("#quests")), ext(L("🎮 Game Projects page", "🎮 Halaman Game Projects"), "games.html")],
      }),
    },
    {
      id: "hsr",
      test: (t) => (/honkai|star ?retail|star ?rail|hsr|trailblazer|stellar jade|light cone|toko game|shop app|aplikasi (mobile|toko)|mobile (app|project)|flutter (app|project)/i.test(t) ? "hsr" : null),
      weight: 4,
      reply: () => ({
        html: L(
          `<p>📱 <b>Honkai Star Retail</b> — Steven's full-stack mobile app, built solo for the <i>Mobile Hybrid Solution</i> lab.</p>
           <p>It's a shop for <i>Honkai: Star Rail</i> items (Light Cones, Stellar Jade, Relics…). <b>Users</b> browse, add to cart, check out and track orders; <b>admins</b> get a sales dashboard, product CRUD and order processing.</p>
           <ul><li><b>Front end:</b> Flutter + Provider</li><li><b>Back end:</b> Node.js / Express REST API (17 endpoints)</li><li><b>Security:</b> JWT login, bcrypt passwords, admin-only routes</li><li><b>Tests:</b> 8 automated API tests</li></ul>`,
          `<p>📱 <b>Honkai Star Retail</b> — aplikasi mobile full-stack buatan Steven (solo) untuk lab <i>Mobile Hybrid Solution</i>.</p>
           <p>Isinya toko item <i>Honkai: Star Rail</i> (Light Cone, Stellar Jade, Relic…). <b>User</b> bisa lihat katalog, isi keranjang, checkout, dan lacak pesanan; <b>admin</b> punya dashboard penjualan, kelola produk, dan proses pesanan.</p>
           <ul><li><b>Front end:</b> Flutter + Provider</li><li><b>Back end:</b> Node.js / Express REST API (17 endpoint)</li><li><b>Keamanan:</b> login JWT, password bcrypt, route khusus admin</li><li><b>Tes:</b> 8 tes API otomatis</li></ul>`
        ),
        actions: [
          ext(L("📖 Full documentation", "📖 Dokumentasi lengkap"), "projects/honkai-star-retail.html"),
          run(L("See it on this page", "Lihat di halaman ini"), go("#hsr")),
          ext("GitHub ↗", "https://github.com/StevenWilliam46/Honkai-Star-Retail-Front-End"),
          ext(L("📅 Gantt chart ↗", "📅 Gantt chart ↗"), "https://docs.google.com/spreadsheets/d/10ytgIGlo-Fc9NKKyZazzGCdeAbrK_QrrHU8yj6_68ec/edit?usp=sharing"),
        ],
      }),
    },
    {
      id: "lb",
      test: (t) => (/little ?blessing|angpao|wishlist|baby|bayi|kado|web ?(project|app)|project web|proyek web|website (project|steven)|laravel project/i.test(t) ? "lb" : null),
      weight: 4,
      reply: () => ({
        html: L(
          `<p>🌐 <b>Little Blessings</b> — Steven's full-stack web project for celebrating a newborn.</p>
           <p>Guests send a <b>digital angpao</b>, pick gifts from a <b>marketplace-style wishlist</b> and leave <b>wishes</b>; the parents follow everything in an <b>admin dashboard</b>.</p>
           <ul><li><b>Front end:</b> plain HTML, CSS &amp; JavaScript</li><li><b>Back end:</b> two interchangeable REST APIs — <b>Laravel (PHP)</b> or <b>Express (Node.js)</b></li><li><b>Database:</b> MySQL or PostgreSQL</li><li><b>Highlight:</b> transactions + row locks so the last item can't be gifted twice</li></ul>`,
          `<p>🌐 <b>Little Blessings</b> — project web full-stack buatan Steven untuk merayakan kelahiran bayi.</p>
           <p>Tamu bisa kirim <b>angpao digital</b>, memilih kado dari <b>wishlist ala marketplace</b>, dan menulis <b>ucapan</b>; orang tua memantau semuanya di <b>dashboard admin</b>.</p>
           <ul><li><b>Front end:</b> HTML, CSS &amp; JavaScript murni</li><li><b>Back end:</b> dua REST API yang bisa dipilih — <b>Laravel (PHP)</b> atau <b>Express (Node.js)</b></li><li><b>Database:</b> MySQL atau PostgreSQL</li><li><b>Keunggulan:</b> transaksi + row lock supaya kado terakhir tidak bisa dibeli dua orang</li></ul>`
        ),
        actions: [
          ext(L("📖 Full documentation", "📖 Dokumentasi lengkap"), "projects/little-blessings.html"),
          run(L("See it on this page", "Lihat di halaman ini"), go("#little-blessings")),
          ext("GitHub ↗", "https://github.com/StevenWilliam46/Little-Blessing-Project-Web"),
          ext(L("📅 Gantt chart ↗", "📅 Gantt chart ↗"), "https://docs.google.com/spreadsheets/d/1_VJuOeT_Wf2EFJTi46nkjasS69ChC4q9i5nRfVa3bMQ/edit?usp=sharing"),
        ],
      }),
    },
    {
      id: "mobileweb",
      keys: /mobile|flutter|android|web|website|laravel|php|express|node|full ?stack|backend|front ?end|database|mysql|postgre|rest|api/i,
      reply: () => ({
        html: L(
          `<p>Outside games, Steven builds apps end to end:</p>
           <ul><li>📱 <b>Mobile:</b> ${skillNames("Mobile")} — trained in BINUS's <i>Mobile Hybrid Solution</i> course.</li>
           <li>🌐 <b>Web:</b> ${skillNames("Web")}.</li></ul>`,
          `<p>Di luar game, Steven juga membangun aplikasi dari depan sampai database:</p>
           <ul><li>📱 <b>Mobile:</b> ${skillNames("Mobile")} — dilatih lewat mata kuliah <i>Mobile Hybrid Solution</i> di BINUS.</li>
           <li>🌐 <b>Web:</b> ${skillNames("Web")}.</li></ul>`
        ),
        actions: [
          ext(L("📱 Honkai Star Retail docs", "📱 Dokumentasi Honkai Star Retail"), "projects/honkai-star-retail.html"),
          ext(L("🌐 Little Blessings docs", "🌐 Dokumentasi Little Blessings"), "projects/little-blessings.html"),
          ext(L("🧩 Web & Mobile Projects page", "🧩 Halaman Web & Mobile Projects"), "apps.html"),
          run(L("See Side Quests", "Lihat Side Quests"), go("#side")),
        ],
      }),
    },
    {
      id: "skills",
      keys: /skill|stack|tech|language|programming|engine|tool|loadout|know|keahlian|kemampuan|bahasa|menguasai|bisa apa/i,
      reply: () => ({
        html: L(
          `<p>Steven's equipped loadout ⚔️</p>`,
          `<p>Loadout Steven ⚔️</p>`
        ) + `<ul>
            <li>🎮 <b>Engines:</b> ${skillNames("Engines")}</li>
            <li>💻 <b>${L("Game languages", "Bahasa game")}:</b> ${skillNames("Languages")}</li>
            <li>📱 <b>Mobile:</b> ${skillNames("Mobile")}</li>
            <li>🌐 <b>Web:</b> ${skillNames("Web")}</li>
            <li>🧰 <b>Tools:</b> ${skillNames("Tools")}</li></ul>
          <p>${L("His main class is <b>Game Programmer</b> — core game logic with <b>C# OOP</b>, GDScript and Luau.",
                 "Class utamanya <b>Game Programmer</b> — logika inti game dengan <b>C# OOP</b>, GDScript, dan Luau.")}</p>`,
        actions: [run(L("Open Loadout", "Buka Loadout"), go("#loadout"))],
      }),
    },
    {
      id: "edu",
      keys: /binus|universit|college|campus|study|studies|student|semester|major|degree|education|kuliah|kampus|jurusan|mahasiswa|pendidikan/i,
      reply: () => ({
        html: L(
          `<p>🎓 Steven is a <b>5th-semester</b> student at <b>BINUS University</b>, majoring in <b>Computer Science</b> with the <b>Game Application and Technology</b> stream.</p>`,
          `<p>🎓 Steven mahasiswa <b>semester 5</b> di <b>BINUS University</b>, jurusan <b>Computer Science</b> dengan stream <b>Game Application and Technology</b>.</p>`
        ),
        actions: [run(L("View profile", "Lihat profil"), go("#profile"))],
      }),
    },
    {
      id: "where",
      keys: /where|location|based|live|city|country|lokasi|tinggal|domisili|dimana|di mana|kota/i,
      reply: () => ({
        html: L(`<p>📍 Steven is based in <b>Jakarta / Bandung, Indonesia</b>.</p>`, `<p>📍 Steven berdomisili di <b>Jakarta / Bandung, Indonesia</b>.</p>`),
      }),
    },
    {
      id: "stream",
      keys: /stream|youtube|tiktok|gta|roleplay|dead by daylight|dbd|live|konten|content/i,
      reply: () => ({
        html: L(
          `<p>🎙️ Before focusing on game dev, Steven was a live streamer:</p>
           <ul><li>🚓 <b>GTA V Roleplay</b> on YouTube Live (PRIME Roleplay Indonesia) — now inactive.</li>
           <li>🔪 <b>Dead by Daylight</b> on TikTok Live — which later inspired his horror game <i>Last Mile</i>.</li></ul>`,
          `<p>🎙️ Sebelum fokus ke game dev, Steven adalah live streamer:</p>
           <ul><li>🚓 <b>GTA V Roleplay</b> di YouTube Live (PRIME Roleplay Indonesia) — sekarang sudah tidak aktif.</li>
           <li>🔪 <b>Dead by Daylight</b> di TikTok Live — yang kemudian menginspirasi game horornya, <i>Last Mile</i>.</li></ul>`
        ),
        actions: [ext("YouTube ↗", PROFILE.links.youtube), run("👻 Last Mile", () => P().openGame?.("last-mile"))],
      }),
    },
    {
      id: "links",
      keys: /github|itch|social|sosmed|media sosial|link/i,
      reply: () => ({
        html: L(`<p>Here are Steven's links 🔗</p>`, `<p>Ini link-link Steven 🔗</p>`),
        actions: [
          ext("GitHub ↗", PROFILE.links.github),
          ext("itch.io ↗", PROFILE.links.itch),
          ext("LinkedIn ↗", PROFILE.links.linkedin),
          ext("YouTube ↗", PROFILE.links.youtube),
        ],
      }),
    },
    {
      id: "about",
      keys: /who is|about|steven|introduce|tell me|background|siapa|tentang|perkenalkan|cerita|profil/i,
      reply: () => ({
        html: L(
          `<p><b>Steven William</b> (aka <b>AceSaga99</b>) is a <b>Game Programmer</b> 🎮</p>
           <p>He's a 5th-semester Computer Science student at <b>BINUS University</b> (Game Application &amp; Technology). In team or solo projects, he always takes the <b>Game Programmer</b> role — building core game logic with <b>C# OOP</b>, <b>GDScript</b> and <b>Luau</b>, shipping in <b>Unity</b>, <b>Godot</b> and <b>Roblox Studio</b>.</p>`,
          `<p><b>Steven William</b> (alias <b>AceSaga99</b>) adalah seorang <b>Game Programmer</b> 🎮</p>
           <p>Mahasiswa Computer Science semester 5 di <b>BINUS University</b> (Game Application &amp; Technology). Di proyek tim maupun solo, dia selalu memegang peran <b>Game Programmer</b> — membangun logika inti game dengan <b>C# OOP</b>, <b>GDScript</b>, dan <b>Luau</b>, di <b>Unity</b>, <b>Godot</b>, dan <b>Roblox Studio</b>.</p>`
        ),
        chips: true,
      }),
    },
    {
      id: "secret",
      keys: /secret|easter|konami|cheat|hidden|rahasia|achievement|trophy|crt|retro/i,
      reply: () => ({
        html: L(
          `<p>🤫 Psst… there are <b>achievements</b> hidden around the site. And old-school gamers might try <b>↑ ↑ ↓ ↓ ← → ← → B A</b>.</p>`,
          `<p>🤫 Psst… ada <b>achievement</b> tersembunyi di situs ini. Gamer jadul boleh coba <b>↑ ↑ ↓ ↓ ← → ← → B A</b>.</p>`
        ),
        actions: [run(L("Toggle CRT mode now", "Nyalakan mode CRT"), () => P().toggleCRT?.())],
      }),
    },
    {
      id: "thanks",
      keys: /thank|thx|tq|makasih|terima kasih|trims|mantap|nice|cool|keren|great|awesome/i,
      reply: () => ({
        html: L(`<p>Honk! Anytime. Anything else you'd like to know?</p>`, `<p>Honk! Sama-sama. Ada lagi yang mau ditanyakan?</p>`),
        chips: true,
      }),
    },
    {
      id: "help",
      keys: /help|what can you|options|menu|bantu|bantuan|bisa apa kamu/i,
      reply: () => ({
        html: L(
          `<p>I can tell you about Steven's <b>games</b>, <b>skills</b>, <b>studies</b>, <b>GDDs</b>, <b>availability</b> and <b>contact</b>. Try one of these:</p>`,
          `<p>Aku bisa jelaskan <b>game</b>, <b>skill</b>, <b>kuliah</b>, <b>GDD</b>, <b>ketersediaan kerja</b>, dan <b>kontak</b> Steven. Coba salah satu:</p>`
        ),
        chips: true,
      }),
    },
  ];

  function answer(text) {
    detect(text);
    let best = null;
    let bestScore = 0;
    INTENTS.forEach((it, i) => {
      let score = 0;
      let arg = null;
      if (it.test) {
        arg = it.test(text);
        if (arg) score = it.weight;
      } else {
        const m = text.match(new RegExp(it.keys.source, "gi"));
        if (m) score = m.length + (it.id === "greet" ? 0.5 : 1);
      }
      score -= i * 0.001; // stable tie-break: earlier intents win
      if (score > bestScore) { bestScore = score; best = { it, arg }; }
    });
    if (!best) {
      return {
        html: L(
          `<p>Honk? 🤔 I'm not sure about that one. I know about Steven's games, skills, studies and contact — or you can ask him directly!</p>`,
          `<p>Honk? 🤔 Aku belum tahu jawabannya. Aku paham soal game, skill, kuliah, dan kontak Steven — atau tanya langsung ke Steven ya!</p>`
        ),
        actions: [ext("✉ Email Steven ↗", `mailto:${PROFILE.email}`)],
        chips: true,
      };
    }
    return best.it.reply(best.arg);
  }

  /* ---------- UI ---------- */
  const root = document.createElement("div");
  root.className = "goose";
  root.innerHTML = `
    <div class="goose__bubble" id="gooseBubble" hidden>
      <button class="goose__bubble-x" type="button" aria-label="Dismiss">✕</button>
      <span></span>
    </div>
    <button class="goose__fab" id="gooseFab" type="button" aria-expanded="false" aria-controls="goosePanel" aria-label="Chat with Goose Avenger">
      ${gooseSVG("goose__fab-img")}
      <span class="goose__fab-dot" aria-hidden="true"></span>
    </button>
    <section class="goose__panel" id="goosePanel" role="dialog" aria-label="Goose Avenger assistant" hidden>
      <header class="goose__head">
        <div class="goose__avatar">${gooseSVG()}</div>
        <div class="goose__id">
          <b>Goose Avenger</b>
          <span><i></i> Portfolio assistant · online</span>
        </div>
        <button class="goose__icon-btn" id="gooseReset" type="button" aria-label="New chat" title="New chat">↺</button>
        <button class="goose__icon-btn" id="gooseClose" type="button" aria-label="Close">✕</button>
      </header>
      <div class="goose__log" id="gooseLog" aria-live="polite"></div>
      <div class="goose__chips" id="gooseChips"></div>
      <form class="goose__form" id="gooseForm" autocomplete="off">
        <input id="gooseInput" type="text" maxlength="300" placeholder="Ask Goose anything… / Tanya Goose…" aria-label="Message Goose" />
        <button type="submit" aria-label="Send">➤</button>
      </form>
    </section>`;
  document.body.appendChild(root);

  const fab = $("#gooseFab"), panel = $("#goosePanel"), log = $("#gooseLog");
  const chipsEl = $("#gooseChips"), form = $("#gooseForm"), input = $("#gooseInput");
  const bubble = $("#gooseBubble");
  let started = false, busy = false;

  function addMsg(who, html, actions = []) {
    const row = document.createElement("div");
    row.className = `gmsg gmsg--${who}`;
    row.innerHTML = (who === "bot" ? `<div class="gmsg__av">${gooseSVG()}</div>` : "") + `<div class="gmsg__body">${html}</div>`;
    if (actions.length) {
      const bar = document.createElement("div");
      bar.className = "gmsg__actions";
      actions.forEach((a) => {
        if (a.href) {
          const el = document.createElement("a");
          el.href = a.href; el.textContent = a.label;
          if (/^https?:|\.pdf$/i.test(a.href)) { el.target = "_blank"; el.rel = "noopener"; }
          bar.appendChild(el);
        } else {
          const el = document.createElement("button");
          el.type = "button"; el.textContent = a.label;
          el.addEventListener("click", () => a.run(el));
          bar.appendChild(el);
        }
      });
      row.querySelector(".gmsg__body").appendChild(bar);
    }
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function renderChips() {
    chipsEl.innerHTML = "";
    CHIPS().forEach((c) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c;
      b.addEventListener("click", () => send(c));
      chipsEl.appendChild(b);
    });
  }

  function botSay(res) {
    busy = true;
    const typing = document.createElement("div");
    typing.className = "gmsg gmsg--bot gmsg--typing";
    typing.innerHTML = `<div class="gmsg__av">${gooseSVG()}</div><div class="gmsg__body"><i></i><i></i><i></i></div>`;
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    const delay = reduceMotion ? 0 : Math.min(1200, 380 + res.html.length * 1.2);
    setTimeout(() => {
      typing.remove();
      addMsg("bot", res.html, res.actions || []);
      renderChips();
      busy = false;
    }, delay);
  }

  function send(text) {
    text = text.trim();
    if (!text || busy) return;
    addMsg("user", `<p>${esc(text)}</p>`);
    input.value = "";
    botSay(answer(text));
  }

  function greet() {
    botSay({
      html: L(
        `<p>HONK! I'm <b>Goose Avenger</b> — just call me <b>Goose</b>.</p><p>I'm Steven's assistant. Ask me about his games, skills, or how to hire him. English or Bahasa Indonesia both work!</p>`,
        `<p>HONK! Aku <b>Goose Avenger</b> — panggil saja <b>Goose</b>.</p><p>Aku asisten Steven. Tanya soal game, skill, atau cara merekrut Steven. Boleh pakai Bahasa Indonesia atau English!</p>`
      ),
    });
  }

  function open() {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("is-open"));
    fab.setAttribute("aria-expanded", "true");
    fab.classList.add("is-open");
    hideBubble();
    document.body.classList.add("goose-open");
    if (!started) { started = true; greet(); P().unlock?.("goose"); }
    setTimeout(() => input.focus({ preventScroll: true }), 150);
  }
  function close() {
    panel.classList.remove("is-open");
    fab.setAttribute("aria-expanded", "false");
    fab.classList.remove("is-open");
    document.body.classList.remove("goose-open");
    setTimeout(() => { if (!panel.classList.contains("is-open")) panel.hidden = true; }, 250);
  }

  fab.addEventListener("click", () => (panel.hidden ? open() : close()));
  $("#gooseClose").addEventListener("click", () => { close(); fab.focus(); });
  $("#gooseReset").addEventListener("click", () => { log.innerHTML = ""; greet(); });
  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); fab.focus(); } });

  /* greeting bubble, once per session */
  function hideBubble() { bubble.hidden = true; }
  bubble.querySelector(".goose__bubble-x").addEventListener("click", (e) => { e.stopPropagation(); hideBubble(); });
  bubble.addEventListener("click", open);
  if (!sessionStorage.getItem("gooseHi")) {
    setTimeout(() => {
      if (!panel.hidden || document.body.classList.contains("is-booting")) return;
      bubble.querySelector("span").innerHTML = L("Honk! 👋 Need a guide? <b>Ask Goose</b>", "Honk! 👋 Butuh pemandu? <b>Tanya Goose</b>");
      bubble.hidden = false;
      sessionStorage.setItem("gooseHi", "1");
      setTimeout(hideBubble, 9000);
    }, 7000);
  }
})();
