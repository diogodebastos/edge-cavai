#!/usr/bin/env node
/* Draws public/og.png, the picture a pasted link shows (1200x630): the name
 * in the site's headline font over the five-colour band of the favicon.
 * Run by hand when the card should change; the PNG is committed.
 *   node src/lib/generate-og.mjs
 */
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";

const ROOT = process.cwd();
const CHROME = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && fs.existsSync(p));
if (!CHROME) {
  console.error("No Chrome found. Set CHROME_PATH.");
  process.exit(1);
}

const font = fs.readFileSync(path.join(ROOT, "public/fonts/eb-garamond-latin-400.woff2")).toString("base64");
const colours = ["#2b5cd6", "#d61c54", "#80c410", "#ff8012", "#6f3fb0"];
const html = `<!DOCTYPE html><meta charset="utf-8"><style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${font})}
html,body{margin:0;width:1200px;height:630px;background:#fff;overflow:hidden}
h1{margin:0;padding:150px 0 0 90px;font:400 150px/1.05 G,serif;letter-spacing:-.045em;color:#1d1d1f}
p{margin:26px 0 0 96px;font:400 40px/1.2 G,serif;color:#6e6e73}
div{position:absolute;left:0;bottom:0;display:flex;width:1200px;height:90px}
i{flex:1}
</style><h1>Diogo de Bastos</h1><p>A physicist who plays with intelligent machines, in Lisbon.</p>
<div>${colours.map((c) => `<i style="background:${c}"></i>`).join("")}</div>`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
const page = path.join(dir, "og.html");
const out = path.join(ROOT, "public", "og.png");
fs.writeFileSync(page, html);
const r = spawnSync(CHROME, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
  `--user-data-dir=${path.join(dir, "profile")}`, "--window-size=1200,630",
  "--virtual-time-budget=2000", `--screenshot=${out}`, `file://${page}`,
], { timeout: 60000 });
fs.rmSync(dir, { recursive: true, force: true });
if (!fs.existsSync(out)) {
  console.error("Chrome wrote no image.", String(r.stderr || "").slice(-400));
  process.exit(1);
}
console.log("Wrote public/og.png", Math.round(fs.statSync(out).size / 1024), "KB");
