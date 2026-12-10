type LayoutOptions = {
  title?: string;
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

/* Runs before first paint so a stored dark theme never flashes light. */
const THEME_BOOT = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark-theme')}catch(e){}`;

export function layout(body: string, opts: LayoutOptions = {}): string {
  const title = opts.title ?? "db";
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
    <title>${title}</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="preload" href="/fonts/eb-garamond-latin-400.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/site.css?v=18">
    <script>${THEME_BOOT}</script>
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
