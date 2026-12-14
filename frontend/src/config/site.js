/* ------------------------------------------------------------------
   EDIT EVERYTHING HERE  ✏️
   All text + images of the loader / hero come from this file.
   Put your own images / videos in  frontend/public/screens/
   and reference them as  '/screens/your-file.jpg'
------------------------------------------------------------------- */

export const site = {
  // Big yellow arched title (keep it short: 6–14 characters looks best)
  name: "NIKITA HIRAP",

  // Small script word above the TV
  presentText: "Present",

  // Script line under the TV
  ctaText: "Scroll to About Me",

  // Top-left logo badge
  logo: "NH",

  // Footer corners of the hero
  version: "NIKITA HIRAP VER.01",
  year: "©2026",

  // true  = after loading, show an "ENTER WITH SOUND" button (guarantees the voice in every browser)
  // false = go straight into the site; voice starts by itself, or on the first click/tap (Chrome rule)
  enterGate: false,

  // Seconds each TV screen stays on (text slides add typing time automatically)
  slideDuration: 2.6,

  /* What plays inside the TV — in order, on loop.
     type: 'text'  -> typed text on a retro window   { lines, bg?, color?, label? }
     type: 'image' -> any image                       { src, alt?, fit? ('cover' | 'contain') }
     type: 'video' -> muted looping video             { src, poster? }
     Optional on any slide: duration (seconds)                                   */
  // Text-only intro: each slide types out, then the TV switches channel to the next.
  // Keep lines short (about 12 characters) — the TV text is big.
  screens: [
    { type: "text", label: "HELLO.TXT", bg: "#140810", color: "#ff8fc8", lines: ["Hi! I'm", "Nikita Hirap"] },
    { type: "text", label: "ROLE.TXT", bg: "#140810", color: "#ff8fc8", lines: ["Full-Stack", "Developer"] },
    { type: "text", label: "WORK.TXT", bg: "#140810", color: "#ff8fc8", lines: ["Building", "web apps", "@ NexIT"] },
    { type: "text", label: "STACK.TXT", bg: "#140810", color: "#ff8fc8", lines: ["React · Node", "Python · Mongo"] },
    { type: "text", label: "NOW.TXT", bg: "#140810", color: "#ff8fc8", lines: ["Local LLM", "AI agent"] },
    { type: "text", label: "NEXT.TXT", bg: "#140810", color: "#ff8fc8", lines: ["Scroll down", "to meet me ↓"] },

    // your images from public/screens/
    { type: "image", src: "/screens/screen-1.svg" },
    { type: "image", src: "/screens/screen-2.svg" },
    { type: "image", src: "/screens/screen-3.svg" },
  ],
  // Full-screen menu (MENU button)
  menu: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Work", href: "#program" },
    { label: "Contact", href: "#contact" },
  ],

  socials: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
    { label: "Instagram", href: "https://instagram.com/" },
  ],

  // "About Me" — first section after the hero TV zoom
  about: {
    kicker: "Now showing",
    title: "ABOUT ME",
    photo: "", // put your photo in public/screens/ and set e.g. '/screens/nikita.jpg'
    hello: "Hi, I'm Nikita Hirap",
    bio: [
      "A full-stack MERN developer from Mumbai who loves building fast, clean backends — APIs, databases and everything that keeps an app running.",
      "At NexIT I build web apps end to end, and I'm also working on NexIT's desktop AI agent that runs on a local LLM.",
    ],
    facts: [
      { label: "Based in", value: "Mumbai, India" },
      { label: "Role", value: "Full-Stack Developer @ NexIT" },
      { label: "Education", value: "B.Sc. Computer Science — MVLU College" },
      { label: "Focus", value: "Backends + local AI agents" },
    ],
    skills: [
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "JavaScript",
      "REST APIs",
      "Python",
      "LLMs",
    ],
    // "Episode guide" timeline
    timeline: [
      {
        when: "2022",
        title: "The pilot",
        text: "Started B.Sc. Computer Science at MVLU College, University of Mumbai.",
      },
      {
        when: "2025",
        title: "Graduation",
        text: "Finished my B.Sc. CS and went all-in on full-stack development.",
      },
      {
        when: "JUL 2026",
        title: "Joined NexIT",
        text: "Full-Stack Developer (MERN), shipping real products.",
      },
      {
        when: "NOW",
        title: "Local AI agent",
        text: "Building NexIT's desktop AI agent powered by a local LLM.",
      },
    ],
  },

  /* "WORK" page — full-screen project carousel (scroll / drag to browse).
     Each project:
       title    big centered title
       client   first chip   (e.g. "W/NEXIT")
       year     second chip
       image    left curved WebGL card  (put files in public/screens/)
       icon     right glass tile: a short text  { text: "B" }
                or an image                     { src: "/screens/logo.png" }
       href     "View project" link                                         */
  projects: [
    {
      title: "BundleUpOTT",
      client: "W/PERSONAL",
      year: "2026",
      text: "OTT subscription bundles with Razorpay payments.",
      tags: ["React", "Node", "MongoDB"],
      image: "/screens/screen-1.svg",
      icon: { text: "B" },
      href: "#",
    },
    {
      title: "Cool Gadgets Hub",
      client: "W/PERSONAL",
      year: "2026",
      text: "Gadget e-commerce store with order emails.",
      tags: ["MERN", "Nodemailer"],
      image: "/screens/screen-2.svg",
      icon: { text: "G" },
      href: "#",
    },
    {
      title: "Local AI Agent",
      client: "W/NEXIT",
      year: "2026",
      text: "Desktop AI agent running on a local LLM.",
      tags: ["LLM", "Electron", "Python"],
      image: "/screens/screen-3.svg",
      icon: { text: "AI" },
      href: "#",
    },
    {
      title: "LIGHTS.BIO",
      client: "W/LIGHTS.BIO",
      year: "2026",
      text: "Website for my plant brand.",
      tags: ["React", "Design"],
      image: "/screens/screen-2.svg",
      icon: { text: "L" },
      href: "https://www.lights.bio",
    },
    {
      title: "Portfolio",
      client: "W/PERSONAL",
      year: "2026",
      text: "This website.",
      tags: ["React", "GSAP", "WebGL"],
      image: "/screens/screen-1.svg",
      icon: { text: "NH" },
      href: "#home",
    },
  ],
};

// Every image / video the loader waits for before the intro starts
export const preloadAssets = [
  ...new Set([
    ...site.screens.filter((s) => s.src).map((s) => s.src),
    ...site.projects.map((p) => p.image).filter(Boolean),
  ]),
];
