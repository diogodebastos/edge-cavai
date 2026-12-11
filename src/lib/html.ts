type LayoutOptions = {
  title?: string;
  /** One sentence for search results and link previews. */
  description?: string;
  /** The title a link preview shows; the tab title stays short. */
  shareTitle?: string;
  /** Extra tags for <head>. */
  head?: string;
  js?: string[];
  inlineScript?: string;
};

type DetailPageOptions = {
  /** Which nav pill to highlight */
  navPage: NavPage;
  /** Extra attributes on the siteNav wrapper */
  navAttrs?: string;
  /** HTML for the sidebar actions slot (e.g. back button, download button) */
  sidebarActions: string;
  /** Extra attributes on the sidebar element */
  sidebarAttrs?: string;
  /** ID for the TOC container */
  tocId: string;
  /** Optional sidebar meta line (e.g. "5 min read") */
  sidebarMeta?: string;
  /** ID for the main content container */
  contentId: string;
  /** The rendered content HTML */
  contentHtml: string;
};

export type NavPage = "chat" | "about" | "blog" | "builds";

export function siteNav(current: NavPage, wrapAttrs = ""): string {
  const item = (key: NavPage, href: string, label: string, extraClass = "") => {
    const isCurrent = key === current;
    const cls = ["nav-pill", extraClass, isCurrent ? "is-current" : ""]
      .filter(Boolean)
      .join(" ");
    const aria = isCurrent ? ' aria-current="page"' : "";
    return `<a href="${href}" class="${cls}"${aria}>${label}</a>`;
  };
  const extra = wrapAttrs ? ` ${wrapAttrs}` : "";
  return `<div class="site-header-wrap"${extra}><header class="site-header"><nav class="nav-pills" aria-label="Primary">
    ${item("chat", "/", "Chat")}
    ${item("about", "/about", "About")}
    ${item("blog", "/blog", "Blog")}
    ${item("builds", "/builds", "Builds")}
    <button class="theme-toggle-button" id="theme-toggle" aria-label="Switch theme" type="button">Theme</button>
  </nav></header></div>`;
}

export const SITE_DESCRIPTION = "Diogo de Bastos: a physicist who plays with intelligent machines, in Lisbon.";

/* Runs before first paint so a stored dark theme never flashes light. It
   also sets the colour-scheme tag: the browser reads that tag before any
   stylesheet arrives, and uses it for the blank frame it shows between two
   pages. Without it a browser in dark mode flashes dark on the light site. */
const THEME_BOOT = `try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark-theme');document.querySelector('meta[name=color-scheme]').content='dark'}}catch(e){}`;

export function layout(body: string, opts: LayoutOptions = {}): string {
  const title = opts.title ?? "db";
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const description = esc(opts.description ?? SITE_DESCRIPTION);
  const shareTitle = esc(opts.shareTitle ?? "Diogo de Bastos");
  const jsScripts = (opts.js ?? [])
    .map((src) => `<script src="${src}"></script>`)
    .join("\n    ");
  const inlineScript = opts.inlineScript
    ? `<script>${opts.inlineScript}</script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <style>html{background:#fff}html.dark-theme{background:#1b1c1e}</style>
    <script>${THEME_BOOT}</script>
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${shareTitle}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="https://diogodebastos.com/og.png">
    <meta property="og:type" content="website">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">${opts.head ? "\n    " + opts.head : ""}
    <link rel="preload" href="/fonts/eb-garamond-latin-400.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/site.css?v=37">
<!-- Cloudflare Web Analytics: no cookies, no personal data -->
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "ff9d85289fb44ed38c8a041a9c3e5051"}'></script>
</head>
<body>
    ${body}
    ${jsScripts}
    ${inlineScript}
</body>
</html>`;
}

export function detailPageShell(opts: DetailPageOptions): string {
  const sidebarExtra = opts.sidebarAttrs ? ` ${opts.sidebarAttrs}` : "";
  const meta = opts.sidebarMeta
    ? `<p class="detail-meta-aside">${opts.sidebarMeta}</p>`
    : "";

  return `
${siteNav(opts.navPage, opts.navAttrs)}
<div class="detail-layout">
    <aside class="detail-sidebar"${sidebarExtra}>
        <div class="detail-actions">
            ${opts.sidebarActions}
        </div>
        <nav class="detail-toc" id="${opts.tocId}" aria-label="Table of contents">
            <h2>Contents</h2>
            <ul class="toc-list"></ul>
        </nav>
        ${meta}
    </aside>
    <div class="detail-main" id="${opts.contentId}">
        ${opts.contentHtml}
    </div>
</div>`;
}

/* Shown for any address that is neither a page nor a file. */
export function notFoundPage(): string {
  const body = `
<canvas id="collision" class="collision" data-game aria-hidden="true"></canvas>
${siteNav("chat").replace(' is-current"', '"').replace(' aria-current="page"', "")}
<div class="grid-page not-found">
  <header class="grid-page-header">
    <h1>Not here.</h1>
    <p class="collision-count" id="collision-count" aria-live="polite">0 collisions. New supersymmetric particles found: 0.</p>
  </header>
</div>`;
  return layout(body, {
    title: "db-404",
    js: ["/js/theme.js?v=3", "/js/collision.js?v=15"],
    inlineScript: `if (typeof initTheme === 'function') initTheme('theme-toggle');`,
  });
}
