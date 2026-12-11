import type { Context } from "hono";
import type { Env } from "../types";
import { layout, siteNav } from "../lib/html";
import { builds as projects, type Build as VibeProject } from "../content/builds";

function renderCard(p: VibeProject, num: number): string {
  /* Same card as the blog's: number, title, one sentence, footer. The title
     link is stretched over the whole card (site.css), so a click anywhere
     opens the project; "Read the story" stays its own link. */
  return `<div class="card vibe-card${p.featured ? " featured" : ""}">
      ${p.image ? (p.featured
        ? `<picture><source media="(min-width:701px)" srcset="/images/builds/${p.image.replace(".webp", "-wide.webp")}"><img class="card-shot" src="/images/builds/${p.image}?v=3" alt="" width="1000" height="626" decoding="async"></picture>`
        : `<img class="card-shot" src="/images/builds/${p.image}?v=3" alt="" width="1000" height="626" loading="lazy" decoding="async">`) : ""}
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
${siteNav("builds")}
<div class="grid-page">
  <section class="grid-page-header">
    <h1>Builds</h1>
    <p>Things done quick.</p>
  </section>

  <div class="card-grid">
    ${cards}
  </div>
</div>`;

  return c.html(
    layout(body, {
      title: "db-builds",
      description: "Things Diogo de Bastos has built: FisicAI, Lax and other experiments.",
      js: ["/js/theme.js?v=3"],
      inlineScript: `if (typeof initTheme === 'function') initTheme('theme-toggle');`,
    }),
  );
}
