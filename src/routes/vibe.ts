import type { Context } from "hono";
import type { Env } from "../types";
import { layout, siteNav } from "../lib/html";

type VibeProject = {
  title: string;
  /* One sentence on what it is, shown on the card. */
  blurb: string;
  url: string;
  blogSlug?: string;
  featured?: boolean;
};

/* FisicAI always leads as the featured tile; newer projects go right after it. */
const projects: VibeProject[] = [
  {
    title: "FisicAI",
    blurb: "An agent for high energy physics: it searches the literature, downloads published likelihoods and reruns the inference to reproduce LHC results.",
    url: "https://fisicai.diogobastos.workers.dev/",
    featured: true,
  },
  {
    title: "Lax",
    blurb: "A pixel companion for Claude Code that lives on an old phone. You talk, it answers, and it grows with you.",
    url: "https://lax.diogodebastos.com/demo",
  },
  {
    title: "Edge Guard",
    blurb: "My domain's security in code: WAF rules, rate limiting, bots and caching, managed with Terraform.",
    url: "https://edge-guard.diogodebastos.com/",
    blogSlug: "blogpost-7",
  },
  {
    title: "Foundational Papers",
    blurb: "Ten papers that built computing and AI, 1936 to 2020, with links to the originals.",
    url: "https://foundational-papers.diogobastos.workers.dev/",
  },
  {
    title: "Velvet Blum",
    blurb: "A social network with no algorithm and no ads. Your network is your feed.",
    url: "https://velvet-blum.pages.dev/",
    blogSlug: "blogpost-6",
  },
  {
    title: "AI Bot Activity",
    blurb: "A 3D globe of AI-crawler traffic by country, from the Cloudflare Radar API.",
    url: "https://cf-ai-bot-globe.pages.dev/",
  },
  {
    title: "LLM Circuits",
    blurb: "A playground that wires language models like circuit components, in series and in parallel.",
    url: "https://llm-circuits.diogobastos.workers.dev/",
    blogSlug: "blogpost-4",
  },
  {
    title: "PKMN RomHack",
    blurb: "The Pok\u00e9mon Emerald I wanted to play as a kid: you are the only trainer in Hoenn who can level up.",
    url: "https://pokemon-emerald-legacy-solo-leveling-colosseum.pages.dev/",
    blogSlug: "blogpost-3",
  },
  {
    title: "Claude Takes Control",
    blurb: "A control panel for Claude running a social media account, on Workers and D1.",
    url: "https://cf-cl-lin-2.diogobastos.workers.dev/",
    blogSlug: "blogpost-2",
  },
  {
    title: "Super Position Terrain",
    blurb: "A terrain generator built on wave function collapse: click a cell and watch the constraints spread.",
    url: "https://super-position-grid.diogobastos.workers.dev/",
  },
  {
    title: "EuroSweeper",
    blurb: "A minesweeper game with a geographical twist.",
    url: "https://eurosweeper.diogobastos.workers.dev/",
  },
  {
    title: "Glow Pong",
    blurb: "A classic arcade game with a modern twist.",
    url: "https://glow-pong.diogobastos.workers.dev/",
  },
];

function renderCard(p: VibeProject, num: number): string {
  /* Same card as the blog's: number, title, one sentence, footer. The title
     link is stretched over the whole card (site.css), so a click anywhere
     opens the project; "Read the story" stays its own link. */
  return `<div class="card vibe-card${p.featured ? " featured" : ""}">
      <div class="card-body">
        <span class="card-number">#${num}</span>
        <h2><a href="${p.url}" target="_blank" rel="noopener">${p.title}</a></h2>
        <p class="card-excerpt">${p.blurb}</p>
      </div>
      <div class="card-footer">
        <p class="card-footer-label">
          <span>Live site</span>
          ${p.blogSlug ? `<a href="/blog/${p.blogSlug}" aria-label="Read the story behind ${p.title}">Read the story</a>` : ""}
        </p>
        <span class="card-footer-arrow" aria-hidden="true">&#x203A;</span>
      </div>
    </div>`;
}

export function vibeHandler(c: Context<Env>) {
  const total = projects.length;
  const cards = projects.map((p, i) => renderCard(p, total - i)).join("\n    ");

  const body = `
${siteNav("vibe")}
<div class="grid-page">
  <section class="grid-page-header">
    <h1>Builds &amp; experiments</h1>
    <p>Small things made fast.</p>
  </section>

  <div class="card-grid">
    ${cards}
  </div>
</div>`;

  return c.html(
    layout(body, {
      title: "db-vibes",
      js: ["/js/theme.js?v=2"],
      inlineScript: `if (typeof initTheme === 'function') initTheme('theme-toggle');`,
    }),
  );
}
