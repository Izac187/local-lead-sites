#!/usr/bin/env node
/**
 * Weekly lead-sites report (read-only).
 * For every site in scripts/report/sites.mjs: Search Console scorecard for the last
 * 28 days against the 28 before, lead counts, and ranked opportunities. Writes one
 * note to the Obsidian vault and sends one ntfy push. Changes no site and no repo file.
 *
 * Usage:
 *   node scripts/weekly-report.mjs             write the vault note and push
 *   node scripts/weekly-report.mjs --dry-run   print the note and push line only
 *   node scripts/weekly-report.mjs --json      print the analysed report as JSON only (read by content-pipeline.mjs)
 *
 * Reads (all on this Mac, none committed):
 *   Search Console login   ~/Documents/gsc_client_secrets.json + ~/.gsc-mcp/oauth-token.json
 *   Lead credentials       ~/.twilio-hanford.env and .env.local
 *                          (RESEND_REPORT_API_KEY = full-access Resend key, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
 *   Push topic             ~/.mission-control/ntfy-topic
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import {
  buried,
  cannibalized,
  decaying,
  parseSitemap,
  periods as makePeriods,
  scorecard,
  strikingDistance,
  unseenPages,
} from "./report/analyze.mjs";
import { accessToken, fetchSiteData } from "./report/gsc.mjs";
import { countFormLeads, countInPeriod, fetchCallDates, fetchSentEmails } from "./report/leads.mjs";
import { pushBody, renderReport } from "./report/render.mjs";
import { REPORT_SITES } from "./report/sites.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = os.homedir();
const DRY_RUN = process.argv.includes("--dry-run");
const JSON_ONLY = process.argv.includes("--json");
const VAULT = process.env.MC_VAULT ?? path.join(HOME, "Library/Mobile Documents/iCloud~md~obsidian/Documents/IAS Vault");
const ENV_FILES = [path.join(HOME, ".twilio-hanford.env"), path.join(ROOT, ".env.local")];

const envs = ENV_FILES.filter((f) => fs.existsSync(f)).map((f) => parseEnv(fs.readFileSync(f, "utf8")));
const sites = Object.entries(REPORT_SITES).map(([slug, site]) => ({ slug, ...site }));
const date = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
const periods = makePeriods(new Date(date));

// ── Leads (each source optional: absent or failing → "not measured") ────────
async function formLeads() {
  // The sites' RESEND_API_KEY is send-only and cannot list emails, so the report
  // needs its own full-access key.
  const keys = [...new Set(envs.map((e) => e.RESEND_REPORT_API_KEY).filter(Boolean))];
  if (keys.length === 0) return null;
  try {
    const emails = (await Promise.all(keys.map((k) => fetchSentEmails(k, periods.previous.start)))).flat();
    const names = sites.map((s) => s.name);
    return { current: countFormLeads(emails, names, periods.current), previous: countFormLeads(emails, names, periods.previous) };
  } catch (err) {
    console.error("Form lead count failed:", err.message);
    return null;
  }
}

async function callLeads(number) {
  const env = envs.find((e) => e.TWILIO_ACCOUNT_SID && e.TWILIO_AUTH_TOKEN);
  if (!number || !env) return null;
  try {
    const dates = await fetchCallDates(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN, number, periods.previous.start);
    return { current: countInPeriod(dates, periods.current), previous: countInPeriod(dates, periods.previous) };
  } catch (err) {
    console.error("Call count failed:", err.message);
    return null;
  }
}

// ── Watchdog state (optional): pages indexed and open problems per site ─────
const WATCHDOG_STATE = path.join(HOME, ".lead-sites/watchdog-state.json");
const watchdog = fs.existsSync(WATCHDOG_STATE) ? JSON.parse(fs.readFileSync(WATCHDOG_STATE, "utf8")) : null;

function health(site) {
  const counts = watchdog?.indexed?.[site.slug];
  if (!counts) return undefined;
  const problems = Object.entries(watchdog.checks ?? {})
    .filter(([id, c]) => c.open && id.startsWith(`${site.slug}:`))
    .map(([, c]) => `${c.label.replace(`${site.name}: `, "")}: ${c.detail}`);
  return { indexed: counts.indexed, total: counts.total, problems };
}

// ── One site ────────────────────────────────────────────────────────────────
async function siteReport(site, token, forms) {
  if (!site.property) return { slug: site.slug, name: site.name, status: "not-live" };
  try {
    const [data, sitemapXml, calls] = await Promise.all([
      fetchSiteData(await token, site.property, periods),
      fetch(site.sitemap).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`sitemap HTTP ${r.status}`)))),
      callLeads(site.twilioNumber),
    ]);
    return {
      slug: site.slug,
      name: site.name,
      status: "ok",
      health: health(site),
      scorecard: scorecard(data.totals.current, data.totals.previous),
      leads: {
        forms: forms && { current: forms.current[site.name], previous: forms.previous[site.name] },
        calls,
      },
      opportunities: {
        strikingDistance: strikingDistance(data.queryPages),
        buried: buried(data.queryPages),
        cannibalized: cannibalized(data.queryPages),
        decaying: decaying(data.pages.current, data.pages.previous),
        unseenPages: unseenPages(parseSitemap(sitemapXml), data.pages.current),
      },
    };
  } catch (err) {
    console.error(`${site.name} failed:`, err.message);
    return { slug: site.slug, name: site.name, status: "error", error: err.message };
  }
}

// ── Run ─────────────────────────────────────────────────────────────────────
const token = accessToken();
token.catch(() => {}); // each site reports the failure itself
const forms = await formLeads();
const report = { date, periods, sites: await Promise.all(sites.map((s) => siteReport(s, token, forms))) };
const note = renderReport(report);
const push = pushBody(report);

if (JSON_ONLY) {
  console.log(JSON.stringify(report));
} else if (DRY_RUN) {
  console.log(note);
  console.log("PUSH:", push);
} else {
  const file = `Reports/Lead Sites ${date}`;
  fs.writeFileSync(path.join(VAULT, `${file}.md`), note);
  console.log(`Wrote ${file}.md`);

  const topicFile = path.join(HOME, ".mission-control/ntfy-topic");
  if (fs.existsSync(topicFile)) {
    const res = await fetch(`https://ntfy.sh/${fs.readFileSync(topicFile, "utf8").trim()}`, {
      method: "POST",
      headers: {
        Title: "Lead sites report",
        Click: `obsidian://open?vault=${encodeURIComponent(path.basename(VAULT))}&file=${encodeURIComponent(file)}`,
      },
      body: push,
    });
    if (!res.ok) console.error("ntfy push failed: HTTP", res.status);
  }
}

if (report.sites.every((s) => s.status !== "ok")) process.exitCode = 1;
