import { Hono } from "hono";
import type { Env } from "./types";
import { chatHandler } from "./routes/chat";
import { cvHandler } from "./routes/cv";
import { blogListHandler, blogDetailHandler, blogFeedHandler } from "./routes/blog";
import { notFoundPage } from "./lib/html";
import { vibeHandler } from "./routes/vibe";
import { aboutHandler } from "./routes/about";

const app = new Hono<Env>();

/* diogodebastos.com is the canonical host; aliases get a permanent redirect.
   Only GET/HEAD move: a chat page still open on an old host keeps POSTing. */
const CANONICAL_HOST = "diogodebastos.com";
const REDIRECT_HOSTS = new Set([
  `www.${CANONICAL_HOST}`,
  "edge-cavai.diogobastos.workers.dev", // the site's original address
]);

app.use("*", async (c, next) => {
  const url = new URL(c.req.url);
  if (REDIRECT_HOSTS.has(url.hostname) && (c.req.method === "GET" || c.req.method === "HEAD")) {
    return c.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
  }
  await next();
});

app.post("/api/chat", chatHandler);
app.get("/cv", cvHandler);
app.get("/blog", blogListHandler);
app.get("/blog/rss.xml", blogFeedHandler);
app.get("/blog/:slug", blogDetailHandler);
app.get("/about", aboutHandler);
app.get("/builds", vibeHandler);
// The Builds page used to live here; old links keep working.
app.get("/vibe-coding", (c) => c.redirect("/builds", 301));

// Everything else falls through to static assets (public/)
app.get("*", async (c) => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  return res.status === 404 ? c.html(notFoundPage(), 404) : res;
});

export default app;
