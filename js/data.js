/* =====================================================================
   PORTFOLIO DATA — edit this file to update content & links.
   Any link left as "" shows a disabled "Coming soon" button.
   ===================================================================== */

const PROFILE = {
  name: "Steven William",
  alias: "AceSaga99",
  email: "stevenwilliam6011@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/steven-william-168033440/",
    github: "https://github.com/StevenWilliam46",
    itch: "https://acesaga99.itch.io",
    youtube: "https://www.youtube.com/@acesaga9955",
  },
  githubUser: "StevenWilliam46",
};

const GAMES = [
  {
    id: "odysseus",
    title: "Oddyseus: Journey's End",
    icon: "⚔️",
    engine: "Unity",
    image: "assets/img/odysseus.png",
    tagline: "From Troy to Ithaca — every man and every ration counts.",
    roles: ["Game Programmer", "Team Project"],
    award: "BINUS Festival",
    status: "In development",
    genre: "Roguelite RPG",
    description:
      "A party-building, resource-management roguelite RPG inspired by Homer's Odyssey. Lead your crew from Troy to Ithaca across Campaign and roguelite Dungeon modes, managing Men and Food while battling divine threats in speed-based, turn-based combat with a 4-character role and myth-based affinity system.",
    myWork: "Core gameplay systems, character mechanics, and OOP-based game logic.",
    features: [
      "Campaign + roguelite Dungeon modes",
      "Men & Food resource management",
      "Speed-based turn-based combat",
      "4-character roles & myth affinities",
    ],
    tags: ["Unity", "C# OOP", "Roguelite", "Turn-Based"],
    play: "",
    trailer: "",
    gdd: "",
    gddRole: "Game Programmer",
  },
  {
    id: "last-knight",
    title: "The Last Knight of Camelot",
    icon: "🗡️",
    engine: "Godot",
    image: "assets/img/last-knight.gif",
    tagline: "One knight. One castle. Endless monsters at the gate.",
    roles: ["Solo Developer"],
    status: "",
    genre: "2D Top-Down RPG",
    description:
      "A 2D top-down RPG where a lone knight journeys to protect his castle from monster attacks. Features one world, a resource-based economy, healing pickups, and a single developer-assigned weapon.",
    myWork: "Everything — design, programming, and level building.",
    features: [
      "Resource-based economy",
      "Healing pickups & survival loop",
      "Hand-built single world",
      "Focused single-weapon combat",
    ],
    tags: ["Godot Engine", "GDScript", "Top-Down 2D", "RPG"],
    play: "",
    trailer: "",
    gdd: "https://docs.google.com/document/d/1rGrNHMCa2-Gxga-Cb3QtVqwE130dbatTuyC7lKR07ak/edit?usp=sharing",
    gddRole: "Game Designer & Developer",
  },
  {
    id: "lone-wolf",
    title: "Lone Wolf",
    icon: "🐺",
    engine: "Godot",
    image: "assets/img/lone-wolf.gif",
    tagline: "A lone wanderer, a quiet village, and an island arena that bites back.",
    roles: ["Solo Developer"],
    status: "",
    genre: "Action RPG · Serious Game",
    description:
      "A top-down pixel-art action RPG about sharp, readable combat. Parry skeletons, dodge slime fire, survive the waves, and break the posture of Akagane, the Crimson Warlord.",
    myWork: "Everything — design, programming, and level building.",
    features: [
      "Parry & posture-break combat",
      "Wave survival arena",
      "Boss fight: Akagane, the Crimson Warlord",
      "Pixel-art top-down world",
    ],
    tags: ["Godot Engine", "GDScript", "Action RPG", "Serious Game"],
    play: "",
    trailer: "",
    gdd: "https://docs.google.com/document/d/1yt4N3GxEexi7qziuv3MC_DR7ghOgB6GnRbLyYkFEmtw/edit?usp=sharing",
    gddRole: "Game Designer & Developer",
  },
  {
    id: "last-mile",
    title: "Last Mile",
    icon: "👻",
    engine: "Roblox",
    image: "assets/img/last-mile.gif",
    tagline: "Four tires. Four haunted places. One road home.",
    roles: ["Solo Developer"],
    status: "",
    genre: "Horror",
    description:
      "Stranded on a dark forest road, you find your tires stolen and a letter saying where they're hidden. Search a cave, a hospital, an abandoned house, and a forest cabin, each haunted by an Indonesian ghost, while The Butcher stalks you between them. Hide, stay quiet, and run when your heartbeat starts racing.",
    myWork: "Everything — design, programming, and level building.",
    features: [
      "4 haunted locations, 4 Indonesian ghosts",
      "The Butcher: roaming stalker AI",
      "Hide / stealth / heartbeat tension system",
      "🎧 Best with headphones",
    ],
    tags: ["Roblox Studio", "Luau", "Horror", "Gameplay Logic"],
    play: "",
    playLabel: "Play on Roblox",
    trailer: "",
    gdd: "",
    gddRole: "Game Designer & Developer",
  },
];

/* icon: Simple Icons slug (https://simpleicons.org) or null for a text badge */
const LOADOUT = {
  Engines: [
    { name: "Unity", icon: "unity", color: "FFFFFF" },
    { name: "Godot Engine", icon: "godotengine", color: "478CBF" },
    { name: "Roblox Studio", icon: "robloxstudio", color: "00A2FF" },
  ],
  Languages: [
    { name: "C# (OOP)", icon: null, abbr: "C#", color: "9B7BFF" },
    { name: "GDScript", icon: "godotengine", color: "6FA8DC" },
    { name: "Luau", icon: "lua", color: "4F7DFF" },
  ],
  Mobile: [
    { name: "Flutter", icon: "flutter", color: "45D1FD" },
    { name: "JavaScript", icon: "javascript", color: "F7DF1E" },
    { name: "MySQL", icon: "mysql", color: "4FA3D9" },
    { name: "PostgreSQL", icon: "postgresql", color: "6C9BE0" },
    { name: "Android Studio", icon: "androidstudio", color: "3DDC84" },
  ],
  Web: [
    { name: "HTML5", icon: "html5", color: "E34F26" },
    { name: "CSS3", icon: "css", color: "3C8DDE" },
    { name: "JavaScript", icon: "javascript", color: "F7DF1E" },
    { name: "PHP", icon: "php", color: "8C91D9" },
    { name: "Laravel", icon: "laravel", color: "FF2D20" },
    { name: "Node.js", icon: "nodedotjs", color: "5FA04E" },
    { name: "Express", icon: "express", color: "FFFFFF" },
    { name: "REST API", icon: null, abbr: "API", color: "22D3EE" },
    { name: "MySQL", icon: "mysql", color: "4FA3D9" },
    { name: "PostgreSQL", icon: "postgresql", color: "6C9BE0" },
  ],
  Tools: [
    { name: "Git", icon: "git", color: "F05032" },
    { name: "GitHub", icon: "github", color: "FFFFFF" },
    { name: "VS Code", icon: null, abbr: "VS", color: "3EA6FF" },
    { name: "Postman", icon: "postman", color: "FF6C37" },
    { name: "Figma", icon: "figma", color: "F24E1E" },
    { name: "Android Studio", icon: "androidstudio", color: "3DDC84" },
    { name: "Blender", icon: "blender", color: "F5792A" },
  ],
};
