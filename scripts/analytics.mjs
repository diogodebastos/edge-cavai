#!/usr/bin/env node
/* Who visits diogodebastos.com: Cloudflare Web Analytics (real browsers, bots left out) read through the GraphQL API.
 *
 *   npm run analytics                          last 7 days, the main site
 *   npm run analytics -- --days 30             another period
 *   npm run analytics -- --host all            every hostname on the account (subdomains, pages.dev projects)
 *   npm run analytics -- --host lax.diogodebastos.com
 *   npm run analytics -- --json                the raw rows
 *
 * It uses the login wrangler already holds on this machine (~/.wrangler/config/default.toml) and asks wrangler to
 * renew it when it has expired. The token is never printed. Read-only: nothing on the account is changed.
 * The beacon went live on 2026-12-11, so there is nothing before that day. */
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";

const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const days = Math.max(1, Number(arg("days", 7)) || 7), host = arg("host", "diogodebastos.com"), json = process.argv.includes("--json");
const account = fs.readFileSync(path.join(ROOT, "wrangler.toml"), "utf8").match(/account_id\s*=\s*"([^"]+)"/)?.[1];
const CONFIG = path.join(os.homedir(), ".wrangler/config/default.toml");
const token = () => (fs.existsSync(CONFIG) ? fs.readFileSync(CONFIG, "utf8").match(/oauth_token\s*=\s*"([^"]+)"/)?.[1] : null);

async function ask(query) {
  for (const attempt of [1, 2]) {
    const t = token();
    const r = t ? await (await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }) })).json() : { errors: [{ message: "no wrangler login" }] };
    if (!r.errors) return r.data.viewer.accounts[0];
    const auth = /authenticat|access token|no wrangler login/i.test(JSON.stringify(r.errors));
    if (auth && attempt === 1) { spawnSync("npx", ["wrangler", "whoami"], { cwd: ROOT, stdio: "ignore" }); continue; } // renews an expired login
    throw new Error(auth ? "Cloudflare refused the login. Run `npx wrangler login` and try again." : r.errors.map((e) => e.message).join("; "));
  }
}

const since = new Date(Date.now() - days * 864e5).toISOString(), until = new Date().toISOString();
const where = `datetime_geq:"${since}",datetime_leq:"${until}",bot:0${host === "all" ? "" : `,requestHost_in:["${host}","www.${host}"]`}`;
const group = (dims, limit = 15, order = "count_DESC") => `rumPageloadEventsAdaptiveGroups(limit:${limit},filter:{${where}},orderBy:[${order}]){count sum{visits} dimensions{${dims}}}`;
const data = await ask(`{viewer{accounts(filter:{accountTag:"${account}"}){
  byDay:${group("date", 100, "date_ASC")}
  pages:${group(host === "all" ? "requestHost requestPath" : "requestPath", 20)}
  referrers:${group("refererHost")}
  countries:${group("countryName")}
  browsers:${group("userAgentBrowser", 8)}
  devices:${group("deviceType", 4)}
}}}`).catch((e) => { console.error(`Analytics: ${e.message}`); process.exit(1); });

if (json) { console.log(JSON.stringify(data, null, 1)); process.exit(0); }
const total = (rows, f) => rows.reduce((n, r) => n + f(r), 0);
const table = (title, rows, label) => {
  console.log(`\n${title}`);
  if (!rows.length) return console.log("  nothing recorded");
  for (const r of rows) console.log(`  ${String(r.count).padStart(6)} views ${String(r.sum.visits).padStart(5)} visits  ${label(r.dimensions)}`);
};
console.log(`Web Analytics, ${host === "all" ? "every hostname" : host}, last ${days} day(s), bots left out`);
console.log(`Total: ${total(data.byDay, (r) => r.count)} page views, ${total(data.byDay, (r) => r.sum.visits)} visits`);
console.log("A visit is a page view that came from another site or directly; moving between your own pages adds views, not visits.");
table("By day", data.byDay, (d) => d.date);
table("Pages", data.pages, (d) => (d.requestHost ?? "") + d.requestPath);
table("Where visitors came from", data.referrers, (d) => d.refererHost || "(direct, or the app hid it)");
table("Countries", data.countries, (d) => d.countryName || "(unknown)");
table("Browsers", data.browsers, (d) => d.userAgentBrowser || "(unknown)");
table("Devices", data.devices, (d) => d.deviceType || "(unknown)");
