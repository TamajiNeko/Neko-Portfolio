export const PROJECTS = [
  {
    slug: "cfv-maker",
    name: "CFV Maker",
    tagline:
      "Non-commercial fan-made Cardfight!! Vanguard card creator & community visual tool built on HTML5 Canvas.",
    status: "active",
    role: "Creator & Full-Stack",
    timeline: "2025 — Present",
    url: "https://cfv-maker.vercel.app",
    repoUrl: "https://github.com/TamajiNeko/CFV-Maker-LTSC",
    users: "1,500+ visitors · 3,000+ views",
    reach: "30+ countries",
    stack: ["Next.js", "React", "Konva", "Tailwind CSS", "JSZip"],
    icon: "/cfv-maker-icon.webp",
    screenshot: "/project/cfv-maker/01.webp",
    gallery: [
      "/project/cfv-maker/02.webp",
      "/project/cfv-maker/03.webp",
    ],
    darkScreenshot: "/project/cfv-maker/01_d.webp",
    darkGallery: [
      "/project/cfv-maker/02_d.webp",
      "/project/cfv-maker/03_d.webp",
    ],
    overview:
      "CFV Maker is a non-commercial, fan-made community tool designed to make creating custom Cardfight!! Vanguard cards fast and intuitive directly in the browser. Built with an interactive 2D Canvas editor (Konva), users can customize card frames, typography, colors, and artwork, then export high-resolution cards or batch-download sets as ZIP archives.",
    highlights: [
      "Reached 1,500+ visitors with 3,000+ page views across 30+ countries worldwide.",
      "Interactive real-time 2D Canvas editor powered by Konva & React 19 with custom color picking and image layering.",
      "Client-side batch export pipeline using JSZip and FileSaver for instant card PNG & set downloads.",
      "Also published an earlier open-source desktop/app edition (CFV-Maker-LTSC) on GitHub (non-commercial fan project).",
    ],
  },
  {
    slug: "robot-cli",
    name: "Robot CLI",
    tagline:
      "ROS 2 Humble ↔ WSL2 serial bridge & custom CLI controller for a DIY 4-DOF robotic arm, built to run the control interface directly on Windows.",
    status: "active",
    role: "Creator & Robotics / CLI",
    timeline: "2026 — Present",
    stack: ["Python", "ROS 2 Humble", "MoveIt 2", "WSL2 / usbipd", "Arduino (C++)"],
    iconName: "terminal",
    screenshot: "/project/robot-cli/robotcli.webp",
    overview:
      "Robot CLI is a Windows-first control suite and ROS 2 WSL2 bridge built for operating a custom DIY 4-DOF robotic arm (Mark 2 / Arduino Uno R3) without needing a native Linux desktop. A unified Windows CLI launcher (robot_manager.py) automatically attaches USB microcontrollers to WSL2 via usbipd, boots a headless ROS 2 Humble serial bridge and MoveIt 2 planner, and opens an interactive XYZ inverse-kinematics terminal controller.",
    highlights: [
      "Unified Windows CLI launcher (robot_manager.py) with auto USB-to-WSL2 attachment via usbipd, braille spinner UI, and clean exit cleanup.",
      "Headless ROS 2 Humble ↔ Serial bridge (wsl_serial_bridge.py) forwarding /serial_rx, /serial_tx, and /joint_states at 115200 baud.",
      "Interactive MoveIt 2 terminal controller (move_to_xyz.py) supporting XYZ inverse kinematics, world pitch control, and named poses.",
      "Custom Arduino Uno R3 C++ servo firmware (uno_robot_controller.ino) driving 4-DOF Base, Shoulder, Elbow, and Wrist PWM servos with sub-degree microsecond precision.",
    ],
  },
];

export const NAV_LINKS = [
  { href: "/", label: "New chat" },
  { href: "/projects", label: "Side projects" },
  { href: "/experience", label: "Experience" },
  { href: "/gaming", label: "Gaming" },
  { href: "/anime", label: "Anime" },
  { href: "/contact", label: "Contact" },
];

export const PROMPT_SUGGESTIONS = [
  "Who is Neko?",
  "Strengths & skills?",
  "Experience",
  "Key project?",
  "Contact Neko",
];

export const EXPERIENCE_ITEMS = [
  {
    role: "Official Discord Moderator",
    company: "Arena Breakout: Infinite (740k+ Members)",
    period: "2024 — Present",
    location: "Remote",
    bullets: [
      "Moderated and supported a global 740,000+ member tactical extraction shooter community on Discord.",
      "Assisted as a server tester on a per-task basis for tournament builds, bug reporting, and community feedback.",
    ],
    tags: ["Community Moderation", "Server Testing (Per-Task)", "Bug Reporting", "Discord"],
  },
  {
    role: "B.Eng. Computer Engineering (Year 3)",
    company: "Pibulsongkram Rajabhat University",
    period: "2024 — Present",
    location: "Phitsanulok, Thailand",
    bullets: [
      "Focusing on full-stack web development, intuitive UI/UX design, and IoT hardware integration (Arduino / ESP32).",
      "Building fan-made community tools and web applications with emphasis on clean, accessible interfaces.",
    ],
    tags: ["Next.js", "React", "Tailwind CSS", "Arduino / ESP32", "Cloudflare"],
  },
];

export const STACK_GROUPS = [
  {
    title: "Frontend & UI/UX",
    items: ["React", "Next.js", "Tailwind CSS", "Web Design / UX", "Konva Canvas"],
  },
  {
    title: "Cloud, Hosting & DB",
    items: ["Vercel", "Cloudflare (Hosting / DB)", "Database Management", "SQL"],
  },
  {
    title: "IoT & Hardware",
    items: ["Arduino", "ESP32", "IoT Systems", "C / C++"],
  },
  {
    title: "Workflow & AI",
    items: ["Prompt Engineering", "Git / Version Control", "Debugging & Testing"],
  },
];

export const GAMING_LIBRARY = [
  {
    title: "Honkai: Star Rail",
    genre: "Turn-Based RPG",
    hours: "Active",
    rank: "TB 70 · Currency Wars",
    cover: "/gaming/hsr.jpg",
    status: "Active",
    specs: [
      { label: "Trailblaze Level", value: "70" },
      { label: "Favorite Mode", value: "Currency Wars" },
    ],
  },
  {
    title: "Minecraft",
    genre: "Modded Sandbox",
    hours: "Casual",
    rank: "Java · Create & Farmer's Delight",
    cover: "/gaming/mc.jpg",
    status: "Rotation",
    specs: [
      { label: "Edition", value: "Java · Modded" },
      { label: "Focus", value: "Adventure · Building" },
    ],
  },
  {
    title: "Arena Breakout: Infinite",
    genre: "Extraction Shooter",
    hours: "700h+",
    rank: "Loot Casual · TV Station",
    cover: "/gaming/abi.jpg",
    status: "Rotation",
    specs: [
      { label: "Style", value: "Loot Casual" },
      { label: "Main Map", value: "TV Station" },
      { label: "Community", value: "Official Discord Mod" },
    ],
  },
  {
    title: "Delta Force",
    genre: "Tactical Warfare",
    hours: "500h+",
    rank: "Marshal · Uluru (Armor Master)",
    cover: "/gaming/delta-force.jpg",
    status: "Rotation",
    specs: [
      { label: "Peak Rank", value: "Marshal" },
      { label: "Main", value: "Uluru · Warfare" },
    ],
  },
  {
    title: "Petit Planet",
    genre: "Upcoming / Planned",
    hours: "Next Month",
    rank: "Day-1 Plan",
    cover: "/gaming/petit-planet.jpg",
    status: "Upcoming",
    specs: [
      { label: "Target", value: "Day-1 Plan" },
      { label: "Window", value: "Next Month" },
    ],
  },
];

export const ANIME_WATCHLIST = [
  {
    title: "Re:Zero − Starting Life in Another World",
    status: "Favorite",
    poster: "/anime/01.webp",
    review:
      "A protagonist with zero overpowered skills—just an ordinary person who could easily walk away, yet chooses to endure endless loops to protect the people he loves.",
    ostTitle: "Stay Alive ～Regain～",
    ostArtist: "エミリア（CV：高橋李依）",
    ostSrc: "/anime/audio/01.mp3",
    ostStart: 77.95,
  },
  {
    title: "The Apothecary Diaries",
    status: "Favorite",
    poster: "/anime/02.webp",
    review:
      "A captivating blend of mystery-solving and imperial court drama. Its slow-burn intrigue makes every tiny clue feel rewarding to piece together.",
    ostTitle: "想い咲く時",
    ostArtist: "aoiema",
    ostSrc: "/anime/audio/02.mp3",
    ostStart: 59.4,
  },
  {
    title: "Puella Magi Madoka Magica",
    status: "Favorite",
    poster: "/anime/03.webp",
    review:
      "A pioneer that shattered the bright magical-girl formula of its era. What starts as a linear story quietly leaves gaps that reshape how you see everything.",
    ostTitle: "Sis Puella Magica! (Extended Reimagined Version)",
    ostArtist: "Sideralis (Orig. Yuki Kajiura)",
    ostSrc: "/anime/audio/03.mp3",
    ostStart: 42.9,
  },
  {
    title: "Ranking of Kings",
    status: "Favorite",
    poster: "/anime/04.webp",
    review:
      "Watching a tiny prince train and carve out his own path is endlessly endearing. The twists turn apparent villains—like Hiling or Miranjo and Daida—into heartwarming moments.",
    ostTitle: "Oz.",
    ostArtist: "yama",
    ostSrc: "/anime/audio/04.mp3",
    ostStart: 32.65,
  },
  {
    title: "Violet Evergarden",
    status: "Favorite",
    poster: "/anime/05.webp",
    review:
      "Following Violet’s travels through joy and grief as she searches for the Major—slowly transforming from a heartless weapon into a girl who truly understands emotion.",
    ostTitle: "Sincerely",
    ostArtist: "TRUE",
    ostSrc: "/anime/audio/05.mp3",
    ostStart: 50.72,
  },
  {
    title: "Made in Abyss",
    status: "Favorite",
    poster: "/anime/06.webp",
    review:
      "The main journey is fun, but the flashbacks hit a much darker level—exploring clashing mindsets and impossible choices, from Bondrewd’s twisted love to Ganja’s Layer 6 ordeal.",
    ostTitle: "Endless Embrace",
    ostArtist: "MYTH & ROID",
    ostSrc: "/anime/audio/06.mp3",
    ostStart: 38.6,
  },
];

export const SOCIAL_LINKS = [
  {
    name: "Email",
    handle: "nichakan.spn@gmail.com",
    url: "mailto:nichakan.spn@gmail.com",
  },
  { name: "GitHub", handle: "@TamajiNeko", url: "https://github.com/TamajiNeko" },
  {
    name: "Instagram",
    handle: "@neko_0739",
    url: "https://www.instagram.com/neko_0739/",
  },
  {
    name: "Discord",
    handle: "@tamji_neko",
    url: "https://discord.com/users/727467991192698880",
  },
];
