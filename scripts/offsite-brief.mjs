#!/usr/bin/env node
/**
 * Off-site brief for the lead sites. It researches and drafts; it never sends an
 * email, submits a form or creates a listing. Every outward step is the owner's.
 *
 * Usage:
 *   node scripts/offsite-brief.mjs                     monthly link brief: up to 5 link
 *                                                      opportunities per live site, each with
 *                                                      a drafted message → vault note + push
 *   node scripts/offsite-brief.mjs --prospects <slug>  contractor prospects + one-page pitch
 *                                                      for that site → vault note
 *   node scripts/offsite-brief.mjs --kit <slug>        listing and review kit for the site's
 *                                                      partner → vault note (needs `partner`
 *                                                      in scripts/report/sites.mjs)
 *   --dry-run   print the note; write nothing, push nothing, remember nothing
 *   --site <slug>   (link brief only) limit to one site
 *
 * Research runs as a headless Claude Code agent with read and web tools only, in an
 * empty folder (scripts/content/exec.mjs). Pages offered once are remembered in
 * ~/.lead-sites/offsite-state.json and not offered again.
 */

import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { runAgent } from "./content/exec.mjs";
import { pageKey, parseList, pickNew, renderLinkBrief, renderProspects } from "./offsite/brief.mjs";
import { renderKit } from "./offsite/kit.mjs";
import { renderPitch } from "./offsite/pitch.mjs";
import { REPORT_SITES } from "./report/sites.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = os.homedir();
const VAULT = process.env.MC_VAULT ?? path.join(HOME, "Library/Mobile Documents/iCloud~md~obsidian/Documents/IAS Vault");
const STATE_FILE = path.join(HOME, ".lead-sites/offsite-state.json");
const MAX_PER_SITE = 5;

const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const DRY_RUN = process.argv.includes("--dry-run");
const today = new Date().toLocaleDateString("en-CA");

const fill = (file, vars) =>
  fs.readFileSync(path.join(ROOT, "scripts/offsite", file), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
const varsFor = (site) => ({ siteName: site.name, domain: new URL(site.sitemap).host, trade: site.trade, area: site.area, today });

/** The agent works in an empty folder: it has nothing local to read and nothing to edit. */
async function research(prompt) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lead-sites-offsite-"));
  try {
    return parseList(await runAgent(dir, prompt, { readOnly: true }));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function liveSite(slug) {
  const site = REPORT_SITES[slug];
  if (!site?.property) {
    console.error(`No live site "${slug}". Live sites: ${Object.keys(REPORT_SITES).filter((s) => REPORT_SITES[s].property).join(", ")}`);
    process.exit(1);
  }
  return site;
}

/** Print on a dry run; otherwise write the note to the vault's Reports folder. Returns the note's vault path. */
function deliver(title, note) {
  if (DRY_RUN) {
    console.log(note);
    return null;
  }
  const file = `Reports/${title}`;
  fs.writeFileSync(path.join(VAULT, `${file}.md`), note);
  console.log(`Wrote ${file}.md`);
  return file;
}

async function push(title, body, file) {
  const topicFile = path.join(HOME, ".mission-control/ntfy-topic");
  if (!fs.existsSync(topicFile)) return;
  const res = await fetch(`https://ntfy.sh/${fs.readFileSync(topicFile, "utf8").trim()}`, {
    method: "POST",
    headers: { Title: title, Click: `obsidian://open?vault=${encodeURIComponent(path.basename(VAULT))}&file=${encodeURIComponent(file)}` },
    body,
  });
  if (!res.ok) console.error("ntfy push failed: HTTP", res.status);
}

// ── Partner kit ─────────────────────────────────────────────────────────────
if (arg("--kit")) {
  const site = liveSite(arg("--kit"));
  deliver(`Lead Sites Partner Kit ${site.name} ${today}`, renderKit(site));
  process.exit(0);
}

// ── Contractor prospects + pitch ────────────────────────────────────────────
if (arg("--prospects")) {
  const slug = arg("--prospects");
  const site = liveSite(slug);
  // The report exits 1 when no site answered; its JSON is still on stdout either way.
  const { stdout } = await promisify(execFile)("node", ["scripts/weekly-report.mjs", "--json"], { cwd: ROOT }).catch((err) => err);
  const report = JSON.parse(stdout);
  const pitch = renderPitch(site, report.sites.find((s) => s.slug === slug), report.periods);
  console.error(`Researching ${site.classification} contractors for ${site.name}…`);
  const contractors = (await research(fill("prospects.md", varsFor(site)))).filter((c) => c?.name && c?.website);
  if (contractors.length === 0) console.error("The research returned no contractors; the note holds the pitch only.");
  deliver(`Lead Sites Prospects ${site.name} ${today}`, renderProspects(today, site.name, site.classification, contractors, pitch));
  process.exit(0);
}

// ── Monthly link brief ──────────────────────────────────────────────────────
const only = arg("--site");
const live = Object.entries(REPORT_SITES).filter(([slug, site]) => site.property && (!only || slug === only));
const state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) : { seen: {} };

const sections = await Promise.all(
  live.map(async ([slug, site]) => {
    const seen = state.seen[slug] ?? [];
    try {
      const prompt = fill("links.md", { ...varsFor(site), seen: seen.length ? seen.map((k) => `  - ${k}`).join("\n") : "  (none yet)" });
      const items = pickNew(await research(prompt), seen, MAX_PER_SITE);
      state.seen[slug] = [...seen, ...items.map((it) => pageKey(it.url))];
      return { name: site.name, items };
    } catch (err) {
      console.error(`${site.name}: research failed: ${err.message.slice(0, 200)}`);
      return { name: site.name, items: [] };
    }
  }),
);

const file = deliver(`Lead Sites Off-site ${today}`, renderLinkBrief(today, sections));
if (file) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
  const total = sections.reduce((n, s) => n + s.items.length, 0);
  await push("Lead sites off-site brief", total ? `${total} link opportunit${total === 1 ? "y" : "ies"} with drafted messages. Nothing has been sent.` : "No new link opportunities this month.", file);
}
