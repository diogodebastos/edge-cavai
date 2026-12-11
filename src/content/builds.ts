/* Everything on the Builds page. The page and the chat both read this list. */
export type Build = {
  title: string;
  /* One sentence on what it is, shown on the card. */
  blurb: string;
  url: string;
  blogSlug?: string;
  featured?: boolean;
  /* A screenshot of the live site, under public/images/builds/. */
  image?: string;
};

/* FisicAI always leads as the featured tile; newer projects go right after it. */
export const builds: Build[] = [
  {
    title: "FisicAI",
    image: "fisicai.webp",
    blurb: "An agent for high energy physics: it searches the literature, downloads published likelihoods and reruns the inference to reproduce LHC results.",
    url: "https://fisicai.diogobastos.workers.dev/",
    featured: true,
  },
  {
    title: "Lax",
    image: "lax.webp",
    blurb: "A pixel companion for Claude Code that lives on an old phone. You talk, it answers, and it grows with you.",
    url: "https://lax.diogodebastos.com/demo",
  },
  {
    title: "Edge Guard",
    image: "edge-guard.webp",
    blurb: "My domain's security in code: WAF rules, rate limiting, bots and caching, managed with Terraform.",
    url: "https://edge-guard.diogodebastos.com/",
    blogSlug: "blogpost-7",
  },
  {
    title: "Foundational Papers",
    image: "foundational-papers.webp",
    blurb: "Ten papers that built computing and AI, 1936 to 2020, with links to the originals.",
    url: "https://foundational-papers.diogobastos.workers.dev/",
  },
  {
    title: "Velvet Blum",
    image: "velvet-blum.webp",
    blurb: "A social network with no algorithm and no ads. Your network is your feed.",
    url: "https://velvet-blum.pages.dev/",
    blogSlug: "blogpost-6",
  },
  {
    title: "AI Bot Activity",
    image: "ai-bot-activity.webp",
    blurb: "A 3D globe of AI-crawler traffic by country, from the Cloudflare Radar API.",
    url: "https://cf-ai-bot-globe.pages.dev/",
  },
  {
    title: "LLM Circuits",
    image: "llm-circuits.webp",
    blurb: "A playground that wires language models like circuit components, in series and in parallel.",
    url: "https://llm-circuits.diogobastos.workers.dev/",
    blogSlug: "blogpost-4",
  },
  {
    title: "PKMN RomHack",
    image: "pkmn-romhack.webp",
    blurb: "The Pok\u00e9mon Emerald I wanted to play as a kid: you are the only trainer in Hoenn who can level up.",
    url: "https://pokemon-emerald-legacy-solo-leveling-colosseum.pages.dev/",
    blogSlug: "blogpost-3",
  },
  {
    title: "Claude Takes Control",
    image: "claude-takes-control.webp",
    blurb: "A control panel for Claude running a social media account, on Workers and D1.",
    url: "https://cf-cl-lin-2.diogobastos.workers.dev/",
    blogSlug: "blogpost-2",
  },
  {
    title: "Super Position Terrain",
    image: "super-position-terrain.webp",
    blurb: "A terrain generator built on wave function collapse: click a cell and watch the constraints spread.",
    url: "https://super-position-grid.diogobastos.workers.dev/",
  },
  {
    title: "EuroSweeper",
    image: "eurosweeper.webp",
    blurb: "A minesweeper game with a geographical twist.",
    url: "https://eurosweeper.diogobastos.workers.dev/",
  },
  {
    title: "Glow Pong",
    image: "glow-pong.webp",
    blurb: "A classic arcade game with a modern twist.",
    url: "https://glow-pong.diogobastos.workers.dev/",
  },
];
