import type { Context } from "hono";
import type { Env } from "../types";
import { layout, siteNav, detailPageShell, notFoundPage } from "../lib/html";

import posts from "../content/blog/index";

function getPostList() {
  return Object.entries(posts)
    .map(([slug, p]) => ({ slug, title: p.title, excerpt: p.excerpt, minutes: p.minutes, date: p.date }))
    .sort((a, b) => {
      const na = Number((a.slug.match(/\d+$/) || [0])[0]);
      const nb = Number((b.slug.match(/\d+$/) || [0])[0]);
      return nb - na;
    });
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/* "2026-10-22" -> "22 Oct 2026" */
function showDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

const FEED_LINK = `<link rel="alternate" type="application/rss+xml" title="Diogo de Bastos: blog" href="/blog/rss.xml">`;

export function blogFeedHandler(c: Context<Env>) {
  const base = "https://diogodebastos.com";
  const items = getPostList()
    .map(
      (p) => `<item>
  <title>${escapeHtml(p.title)}</title>
  <link>${base}/blog/${p.slug}</link>
  <guid>${base}/blog/${p.slug}</guid>
  <pubDate>${new Date(p.date + "T09:00:00Z").toUTCString()}</pubDate>
  <description>${escapeHtml(p.excerpt)}</description>
</item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Diogo de Bastos</title>
<link>${base}/blog</link>
<description>Write-ups of things I build.</description>
<language>en</language>
${items}
</channel></rss>`;
  return c.body(xml, 200, { "Content-Type": "application/rss+xml; charset=utf-8" });
}

export function blogListHandler(c: Context<Env>) {
  const list = getPostList();
  const cards = list.length
    ? list
        .map(
          (p, i) => {
            const num = Number((p.slug.match(/\d+$/) || [0])[0]);
            const featured = i === 0 ? ' featured' : '';
            return `<a href="/blog/${p.slug}" class="card blog-card${featured}">
      <div class="card-body">
        <span class="card-number">#${num}</span>
        <h2>${escapeHtml(p.title)}</h2>
        ${p.excerpt ? `<p class="card-excerpt">${escapeHtml(p.excerpt)}</p>` : ""}
      </div>
      <div class="card-footer">
        <p class="card-footer-label"><span>${showDate(p.date)}</span><span>${p.minutes} min read</span></p>
        <span class="card-footer-arrow" aria-hidden="true">&#x203A;</span>
      </div>
    </a>`;
          },
        )
        .join("\n    ")
    : "<p>No posts yet.</p>";

  const body = `
${siteNav("blog")}
<div class="grid-page">
    <header class="grid-page-header">
      <h1>Blog</h1>
      <p class="subtitle">Thoughts, experiments, and project write-ups.</p>
    </header>
    <div class="card-grid">
    ${cards}
    </div>
</div>`;

  return c.html(
    layout(body, {
      title: "db-blog",
      description: "Write-ups of things Diogo de Bastos builds.",
      head: FEED_LINK,
      js: ["/js/theme.js?v=3"],
      inlineScript: `if (typeof initTheme === 'function') initTheme('theme-toggle');`,
    }),
  );
}

export function blogDetailHandler(c: Context<Env>) {
  const slug = c.req.param("slug") ?? "";
  const post = posts[slug];

  if (!post) {
    return c.html(notFoundPage(), 404);
  }

  const body = detailPageShell({
    navPage: "blog",
    tocId: "blog-toc",
    contentId: "blog-content",
    contentHtml: post.html,
    sidebarActions: `<a href="/blog" class="detail-action-btn">&larr; All Posts</a>`,
    sidebarMeta: `${showDate(post.date)} &middot; ${post.minutes} min read`,
  });

  return c.html(
    layout(body, {
      title: "db-blog",
      shareTitle: post.title,
      description: post.excerpt || undefined,
      head: FEED_LINK,
      js: ["/js/toc.js", "/js/theme.js?v=3"],
      inlineScript: `
        if (typeof buildToc === 'function') buildToc('blog-content', 'blog-toc');
        if (typeof initTheme === 'function') initTheme('theme-toggle');
      `,
    }),
  );
}
