import type { Context } from "hono";
import type { Env } from "../types";
import { layout, siteNav } from "../lib/html";

/* Who Diogo is, in his own voice. The formal record stays at /cv. */
const ABOUT_HTML = `
<p>I studied physics engineering in Coimbra. While I was there I ran a student junior enterprise and co-founded a small hardware startup that monitored cold chains.</p>
<p>Then I spent five years on a Ph.D. at the CMS experiment at CERN, searching LHC collisions for supersymmetric particles. Since you don't know me from the Nobel laureates Wikipedia page, that means we didn't find any.</p>
<p>After that I moved to industry. I built forecasting and trading models at an energy company, and today I build AI agents, and the platform under them, with a small team I lead.</p>
<p>I like to make things: an agentic harness for high-energy physics, a pixel companion that lives on an old phone and learns how to learn, the Pok&eacute;mon game I wanted to play as a kid. They are on <a href="/builds">Builds</a>, and I write about some of them on the <a href="/blog">Blog</a>.</p>
<p>Back in 2017 I helped organise <a href="https://lisbonai.diogodebastos.com">LISBON.AI</a>, a one-day conference for 150 engineers.</p>
<p>If you want the formal version, with dates and titles, here is <a href="/cv">my CV</a>. Or just <a href="/">ask</a>.</p>
<p class="about-links">
  <a href="/cv">CV</a>
  <a href="https://github.com/diogodebastos" target="_blank" rel="noopener">GitHub</a>
  <a href="https://www.linkedin.com/in/diogodebastos" target="_blank" rel="noopener">LinkedIn</a>
  <a href="https://scholar.google.com/citations?user=6f2lV5YAAAAJ&hl=en" target="_blank" rel="noopener">Google Scholar</a>
</p>`;

export function aboutHandler(c: Context<Env>) {
  const body = `
${siteNav("about")}
<div class="about-page">
  <header class="grid-page-header">
    <h1>About</h1>
    <p>I'm a physicist who plays with intelligent machines, in Lisbon.</p>
    <img class="about-portrait" src="/images/portrait.svg?v=2" alt="Pixel portrait of Diogo in the colours of this site" width="112" height="112">
  </header>
  <div class="detail-main">${ABOUT_HTML}</div>
</div>`;

  return c.html(
    layout(body, {
      title: "db-about",
      description: "Diogo de Bastos: a physicist who plays with intelligent machines, in Lisbon. Physics in Coimbra, a Ph.D. at CERN, now AI agents.",
      js: ["/js/theme.js?v=3"],
      inlineScript: `if (typeof initTheme === 'function') initTheme('theme-toggle');`,
    }),
  );
}
