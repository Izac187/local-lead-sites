#!/usr/bin/env node
/**
 * Health watchdog for the lead sites (read-only). Checks that each live site can be
 * found, loaded and contacted, and pushes once when something breaks and once when it
 * recovers. Silence means healthy.
 *
 * Usage:
 *   node scripts/watchdog.mjs             run the checks, update state, push on changes
 *   node scripts/watchdog.mjs --dry-run   print every result; write nothing, push nothing
 *   --deep          also run the once-a-day checks now (indexing, domain, deploy, jobs)
 *   --site <slug>   only that site
 *
 * Every run:   key pages, sitemap, robots, www and *.vercel.app redirects, lead form
 *              endpoint, phone webhook, /api/health.
 * Once a day:  indexing of every sitemap URL, Twilio number, domain expiry, latest
 *              production deployment, Search Console login, Monday jobs.
 *
 * Reads:  ~/.lead-sites/watchdog.env (WATCHDOG_TOKEN), ~/.twilio-hanford.env,
 *         the Search Console connector's login, ~/.mission-control/ntfy-topic
 * Writes: ~/.lead-sites/watchdog-state.json only.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { parseSitemap } from "./report/analyze.mjs";
import { accessToken } from "./report/gsc.mjs";
import { REPORT_SITES } from "./report/sites.mjs";
import * as check from "./watchdog/checks.mjs";
import * as probe from "./watchdog/probe.mjs";
import { transition } from "./watchdog/state.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = os.homedir();
const STATE_FILE = path.join(HOME, ".lead-sites/watchdog-state.json");
const DRY_RUN = process.argv.includes("--dry-run");
const ONLY = process.argv.includes("--site") ? process.argv[process.argv.indexOf("--site") + 1] : undefined;

const now = Date.now();
const today = new Date().toLocaleDateString("en-CA");
const readEnv = (file) => (fs.existsSync(file) ? parseEnv(fs.readFileSync(file, "utf8")) : {});
const env = { ...readEnv(path.join(HOME, ".twilio-hanford.env")), ...readEnv(path.join(HOME, ".lead-sites/watchdog.env")) };
const state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) : {};
const DEEP = process.argv.includes("--deep") || (state.lastDeep !== today && new Date().getHours() >= 6);

if (!(await probe.online())) {
  console.log(`${new Date().toISOString()} offline, skipped`);
  process.exit(0);
}

const results = [];
const add = (id, label, verdict, need) => results.push({ id, label, need, ok: verdict.ok, detail: verdict.detail });
const sitemapCounts = { ...state.sitemapCounts };
const known = { ...state.known };
const indexed = { ...state.indexed };

// ── Every run ───────────────────────────────────────────────────────────────
async function quick(slug, site) {
  const domain = new URL(site.sitemap).host;
  const base = `https://${domain}`;

  const [pages, sitemap, robots, www, vercel, lead, health] = await Promise.all([
    Promise.all(site.keyPages.map((p) => probe.request(base + p))),
    probe.request(site.sitemap),
    probe.request(`${base}/robots.txt`),
    probe.request(`https://www.${domain}/`),
    probe.request(`https://${site.vercelHost}/`),
    probe.request(`${base}/api/lead`, { method: "POST", body: "watchdog" }), // malformed on purpose: creates no lead
    probe.request(`${base}/api/health`, { headers: { "x-watchdog-token": env.WATCHDOG_TOKEN ?? "" } }),
  ]);

  site.keyPages.forEach((p, i) => add(`${slug}:page:${p}`, `${site.name}: page ${p}`, check.page(pages[i])));
  const sm = check.sitemap(sitemap, state.sitemapCounts?.[slug]);
  if (sm.ok) sitemapCounts[slug] = sm.count;
  add(`${slug}:sitemap`, `${site.name}: sitemap`, sm);
  add(`${slug}:robots`, `${site.name}: robots.txt`, check.robots(robots));
  add(`${slug}:redirect:www`, `${site.name}: www redirect`, check.redirect(www, domain));
  add(`${slug}:redirect:vercel`, `${site.name}: vercel.app redirect`, check.redirect(vercel, domain));
  add(`${slug}:lead`, `${site.name}: lead form`, check.lead(lead));
  add(`${slug}:health`, `${site.name}: lead delivery`, env.WATCHDOG_TOKEN ? check.health(health) : { ok: null, detail: "no WATCHDOG_TOKEN on this Mac" });
  if (site.twilioNumber) {
    add(`${slug}:voice`, `${site.name}: phone webhook`, check.voice(await probe.request(`${base}/api/voice`, { method: "POST", body: "watchdog=1", headers: { "Content-Type": "application/x-www-form-urlencoded" } })));
  }
  if (site.reportPage) add(`${slug}:report`, `${site.name}: report page`, check.locked(await probe.request(`${base}/report`)));
  return sitemap.status === 200 ? parseSitemap(sitemap.body) : [];
}

// ── Once a day ──────────────────────────────────────────────────────────────
async function deep(slug, site, urls, token) {
  const domain = new URL(site.sitemap).host;

  if (token && urls.length) {
    const pages = [];
    for (let i = 0; i < urls.length; i += 5) {
      const batch = urls.slice(i, i + 5);
      const verdicts = await Promise.all(batch.map((url) => probe.inspect(token, site.property, url)));
      batch.forEach((url, j) => pages.push({ url, indexed: verdicts[j] }));
    }
    const ix = check.indexing(pages, state.known?.[slug] ?? {}, now);
    known[slug] = ix.known;
    if (ix.total) indexed[slug] = { indexed: ix.indexed, total: ix.total, date: today };
    add(`${slug}:indexing`, `${site.name}: indexing (${ix.indexed} of ${ix.total})`, ix);
  }

  add(`${slug}:domain`, `${site.name}: domain`, check.domain(await probe.domainExpiry(domain), now), 1);

  if (site.twilioNumber && env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN) {
    const voiceUrl = await probe.twilioVoiceUrl(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN, site.twilioNumber);
    const verdict =
      voiceUrl === undefined
        ? { ok: null, detail: "" }
        : voiceUrl.startsWith(`https://${domain}/api/voice`)
          ? { ok: true, detail: "" }
          : { ok: false, detail: `number points at ${voiceUrl || "nothing"}, not this site` };
    add(`${slug}:twilio`, `${site.name}: phone number`, verdict, 1);
  }
}

async function deepGlobal() {
  const status = await probe.mainStatus(ROOT);
  add("deploy", "Production deployment", status ? check.deploy(status) : { ok: null, detail: "" }, 1);
  const mtime = (file) => (fs.existsSync(file) ? fs.statSync(file).mtimeMs : undefined);
  add("job:content", "Content pipeline job", check.job(mtime(path.join(HOME, ".lead-sites/content.log")), now), 1);
}

// ── Run ─────────────────────────────────────────────────────────────────────
const live = Object.entries(REPORT_SITES).filter(([slug, site]) => site.property && (!ONLY || slug === ONLY));

let token;
if (DEEP) {
  try {
    token = await accessToken();
    add("gsc-login", "Search Console login", { ok: true, detail: "" }, 1);
  } catch (err) {
    const expired = /login expired/.test(err.message);
    add("gsc-login", "Search Console login", expired ? { ok: false, detail: "expired: sign in again through the Search Console connector" } : { ok: null, detail: err.message }, 1);
  }
}

await Promise.all(
  live.map(async ([slug, site]) => {
    try {
      const urls = await quick(slug, site);
      if (DEEP) await deep(slug, site, urls, token);
    } catch (err) {
      console.error(`${site.name}: checks crashed: ${err.message}`);
    }
  }),
);
if (DEEP && !ONLY) await deepGlobal();

const { alerts, recoveries, reminders, next } = transition(state.checks ?? {}, results, now);

if (DRY_RUN) {
  for (const r of results) console.log(`${r.ok === null ? "SKIP" : r.ok ? "ok  " : "FAIL"}  ${r.label}${r.detail ? `: ${r.detail}` : ""}`);
  console.log(`\nWould push: ${alerts.length} alert(s), ${recoveries.length} recovery(ies), ${reminders.length} reminder(s)`);
  process.exit(0);
}

fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
fs.writeFileSync(
  STATE_FILE,
  JSON.stringify({ checks: next, lastDeep: DEEP && !ONLY ? today : state.lastDeep, sitemapCounts, known, indexed, lastRun: new Date(now).toISOString() }, null, 2),
);

const failing = results.filter((r) => r.ok === false).length;
console.log(`${new Date(now).toISOString()} ${DEEP ? "deep" : "quick"}: ${results.length} checks, ${failing} failing, ${alerts.length} alert(s), ${recoveries.length} recovered`);

const lines = [
  ...alerts.map((a) => `${a.label}: ${a.detail}`),
  ...reminders.map((a) => `Still open: ${a.label}: ${a.detail}`),
  ...recoveries.map((a) => `Recovered: ${a.label}`),
];
const topicFile = path.join(HOME, ".mission-control/ntfy-topic");
if (lines.length && fs.existsSync(topicFile)) {
  const problems = alerts.length + reminders.length;
  const res = await fetch(`https://ntfy.sh/${fs.readFileSync(topicFile, "utf8").trim()}`, {
    method: "POST",
    headers: { Title: problems ? `Lead sites: ${problems} problem${problems > 1 ? "s" : ""}` : "Lead sites: recovered", ...(alerts.length ? { Priority: "high" } : {}) },
    body: lines.join("\n"),
  });
  if (!res.ok) console.error("ntfy push failed: HTTP", res.status);
}
