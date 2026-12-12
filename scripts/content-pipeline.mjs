#!/usr/bin/env node
/**
 * Weekly content pipeline. For each live site: pick one content change from the
 * weekly report (or the site's backlog), have a headless Claude Code agent draft it
 * in a throwaway worktree, check it, have a second agent review it, then open one
 * pull request and send one push. It never merges, deploys or pushes to main.
 *
 * Usage:
 *   node scripts/content-pipeline.mjs              draft and open pull requests
 *   node scripts/content-pipeline.mjs --dry-run    print each site's brief; no agent, no git changes
 *   node scripts/content-pipeline.mjs --no-pr      draft and check, leave the worktree, open nothing
 *   --site <slug>   only that site          --base <ref>   branch drafts from <ref> (default origin/main)
 *
 * The agents get file and web tools only (scripts/content/exec.mjs). This script does
 * the git and GitHub work, and rejects any draft that touches a file outside the
 * site's content files (scripts/content/paths.mjs).
 */

import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { branchName, pickBrief, siteHistory } from "./content/briefs.mjs";
import { must, run, runAgent } from "./content/exec.mjs";
import { checkDiff } from "./content/paths.mjs";
import { REPORT_SITES } from "./report/sites.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = os.homedir();
const WORK_DIR = path.join(HOME, ".lead-sites", "work");
const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const DRY_RUN = process.argv.includes("--dry-run");
const NO_PR = process.argv.includes("--no-pr");
const ONLY = arg("--site");
const BASE = arg("--base") ?? "origin/main";
const today = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD

const read = (file) => fs.readFileSync(path.join(ROOT, "scripts/content", file), "utf8");
const fill = (template, vars) => template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
const RULES = read("rules.md");

// ── Inputs ──────────────────────────────────────────────────────────────────
async function weeklyReport() {
  try {
    const { stdout } = await promisify(execFile)("node", ["scripts/weekly-report.mjs", "--json"], { cwd: ROOT });
    return JSON.parse(stdout);
  } catch (err) {
    // The report exits 1 when no site answered; its JSON is still on stdout.
    try {
      return JSON.parse(err.stdout);
    } catch {
      console.error("Weekly report unavailable, using backlogs only:", err.message.split("\n")[0]);
      return { sites: [] };
    }
  }
}

function postTitles(blogFile) {
  const text = fs.readFileSync(path.join(ROOT, blogFile), "utf8");
  return [...text.matchAll(/^\s*title:\s*"((?:[^"\\]|\\.)*)"/gm)].map((m) => m[1]);
}

function backlog(slug) {
  const file = path.join(ROOT, "content/topics", `${slug}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
}

// ── Prompts ─────────────────────────────────────────────────────────────────
function describeBrief(brief) {
  if (brief.kind === "refresh")
    return `Refresh the page ${brief.page} for the search query "${brief.query}". Over the last 28 days the page averaged position ${brief.position.toFixed(1)} for it, with ${brief.impressions} impressions. Page one starts at position 10.`;
  if (brief.kind === "new-post")
    return `Write a new blog post for the search query "${brief.query}". Over the last 28 days the site showed for it ${brief.impressions} times at average position ${brief.position.toFixed(1)}, and no existing post answers it.`;
  return `Write a new blog post titled along the lines of "${brief.title}", for the search query "${brief.query}". Angle: ${brief.angle}.`;
}

function task(brief, blogFile) {
  if (brief.kind === "refresh")
    return [
      `Find where the copy for ${brief.page} lives in the content files (title, meta description, headings, paragraphs, FAQs).`,
      "Make that page answer the query better. Usual moves: a clearer title and meta description, a heading in the searcher's own words, one added or improved section, one or two FAQs.",
      "Keep it small: this is an edit, not a rewrite. The page ranks for other queries too; do not make it worse for those.",
    ].join("\n");
  return [
    `Add one post to the end of the posts array in \`${blogFile}\`, using the same fields as the posts already there.`,
    `Set publishDate to "${today}". Body of at least 700 words as HTML in the same style as existing posts. At least 3 keyTakeaways and 3 FAQs.`,
    "metaTitle at most 60 characters. metaDescription between 130 and 155 characters. A lowercase hyphenated slug no other post uses.",
    "relatedPosts: two existing post slugs. Do not edit the existing posts.",
  ].join("\n");
}

const prTitle = (slug, brief) =>
  brief.kind === "refresh"
    ? `content(${slug}): refresh ${brief.page} for "${brief.query}"`
    : `content(${slug}): new post for "${brief.query}"`;

function parseVerdict(text) {
  try {
    const verdict = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    return { pass: verdict.pass === true, problems: (verdict.problems ?? []).map(String) };
  } catch {
    return { pass: false, problems: ["The reviewer's answer could not be read; review this draft by eye."] };
  }
}

// ── Checks on a drafted worktree ────────────────────────────────────────────
async function changedFiles(work) {
  const modified = await must("git", ["diff", "--name-only", "HEAD"], { cwd: work });
  const added = await must("git", ["ls-files", "--others", "--exclude-standard"], { cwd: work });
  return [...modified.split("\n"), ...added.split("\n")].filter(Boolean);
}

/** Test, lint and build the site. Returns failure descriptions for the writer (empty = ok). */
async function buildChecks(work, slug) {
  const steps = [
    ["npm test", ["test"], {}],
    ["npm run lint", ["run", "lint"], {}],
    ["npm run build", ["run", "build"], { NEXT_PUBLIC_SITE: slug }],
  ];
  const fails = [];
  for (const [name, args, env] of steps) {
    const res = await run("npm", args, { cwd: work, env, timeoutMs: 15 * 60_000 });
    if (res.code !== 0) fails.push(`\`${name}\` failed:\n${res.out.slice(-2500)}`);
  }
  return fails;
}

// ── One site ────────────────────────────────────────────────────────────────
async function draftSite(slug, site, brief) {
  const domain = new URL(site.sitemap).host;
  const blogFile = site.contentFiles[0];
  const branch = branchName(slug, today, brief.key);
  const work = path.join(WORK_DIR, `${slug}-${today}`);

  // A fresh worktree from the base branch; leftovers from an earlier run today are replaced.
  await run("git", ["worktree", "remove", "--force", work], { cwd: ROOT });
  await run("git", ["branch", "-D", branch], { cwd: ROOT });
  fs.mkdirSync(WORK_DIR, { recursive: true });
  await must("git", ["worktree", "add", "-b", branch, work, BASE], { cwd: ROOT });
  fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(work, "node_modules"));

  const vars = {
    siteName: site.name,
    domain,
    today,
    blogFile,
    contentFiles: site.contentFiles.map((f) => `- ${f}`).join("\n"),
    brief: describeBrief(brief),
    task: task(brief, blogFile),
    rules: RULES,
  };
  const writerPrompt = fill(read("writer.md"), vars);

  const check = async () => {
    const changed = await changedFiles(work);
    if (changed.length === 0) throw new Error("the draft changed no files");
    const outside = checkDiff(changed, slug);
    if (outside.length) throw new Error(`the draft touched files outside the site's content: ${outside.join(", ")}`);
    return { changed, fails: await buildChecks(work, slug) };
  };
  const review = async (writerReport) => {
    const diff = await must("git", ["diff"], { cwd: work });
    const prompt = fill(read("reviewer.md"), { ...vars, writerReport, diff: diff.slice(0, 80_000) });
    return parseVerdict(await runAgent(work, prompt, { readOnly: true }));
  };

  console.log(`[${slug}] drafting: ${vars.brief}`);
  let writerReport = await runAgent(work, writerPrompt);
  let { changed, fails } = await check();
  let verdict = fails.length ? null : await review(writerReport);

  if (fails.length || !verdict.pass) {
    const problems = [...fails, ...(verdict?.problems ?? [])];
    console.log(`[${slug}] revising for ${problems.length} problem(s)`);
    writerReport = await runAgent(
      work,
      `${writerPrompt}\n\n## Revision\n\nYour first draft is already applied in the working directory. Fix the problems below, change nothing else, then reply in the same format as before, describing the draft as it now stands.\n\n${problems.map((p) => `- ${p}`).join("\n")}`,
    );
    ({ changed, fails } = await check());
    if (fails.length) throw new Error(`checks still fail after one revision: ${fails[0].split("\n")[0]}`);
    verdict = await review(writerReport);
  }

  if (NO_PR) {
    console.log(`[${slug}] draft passed checks. Worktree left at ${work}`);
    console.log(`[${slug}] reviewer: ${verdict.pass ? "no problems" : verdict.problems.join(" | ")}`);
    return { status: "drafted", work };
  }

  const title = prTitle(slug, brief);
  const body = [
    `## Brief\n\n${vars.brief}`,
    `## Writer's report\n\n${writerReport}`,
    `## Reviewer\n\n${verdict.pass ? "No problems found." : verdict.problems.map((p) => `- ${p}`).join("\n")}`,
    `## Checks\n\n\`npm test\`, \`npm run lint\` and \`npm run build\` (${slug}) passed. Only this site's content files changed:\n${changed.map((f) => `- \`${f}\``).join("\n")}`,
    "Drafted by `scripts/content-pipeline.mjs`. Merge to publish; close to reject (the topic is not proposed again).",
  ].join("\n\n");

  await must("git", ["add", "--", ...changed], { cwd: work });
  await must("git", ["commit", "-q", "-m", title], { cwd: work });
  await must("git", ["push", "-q", "-u", "origin", branch], { cwd: work });
  await run("gh", ["label", "create", "content", "--force", "--description", "Drafted by the content pipeline"], { cwd: work });
  const url = (await must("gh", ["pr", "create", "--base", "main", "--head", branch, "--label", "content", "--title", title, "--body", body], { cwd: work }))
    .split("\n")
    .pop();
  await run("git", ["worktree", "remove", "--force", work], { cwd: ROOT });
  return { status: "opened", url, reviewerPass: verdict.pass };
}

async function notify(title, body, click) {
  const topicFile = path.join(HOME, ".mission-control/ntfy-topic");
  if (!fs.existsSync(topicFile)) return;
  const res = await fetch(`https://ntfy.sh/${fs.readFileSync(topicFile, "utf8").trim()}`, {
    method: "POST",
    headers: { Title: title, ...(click ? { Click: click } : {}) },
    body,
  });
  if (!res.ok) console.error("ntfy push failed: HTTP", res.status);
}

// ── Run ─────────────────────────────────────────────────────────────────────
const live = Object.entries(REPORT_SITES).filter(([slug, site]) => site.property && (!ONLY || slug === ONLY));
if (live.length === 0) {
  console.error(ONLY ? `No live site "${ONLY}"` : "No live sites");
  process.exit(1);
}

await must("git", ["fetch", "-q", "origin"], { cwd: ROOT });
const prs = JSON.parse(
  await must("gh", ["pr", "list", "--label", "content", "--state", "all", "--limit", "300", "--json", "headRefName,state,url"], { cwd: ROOT }),
);
const report = await weeklyReport();
let failed = 0;

for (const [slug, site] of live) {
  const history = siteHistory(prs, slug);
  if (history.open) {
    console.log(`[${slug}] waiting on ${history.open}; no new draft`);
    if (!DRY_RUN && !NO_PR) await notify(`Content: ${site.name}`, "Last week's draft is still waiting for you. No new draft until it is merged or closed.", history.open);
    continue;
  }

  const brief = pickBrief({
    siteName: site.name,
    opportunities: report.sites.find((s) => s.slug === slug)?.opportunities,
    postTitles: postTitles(site.contentFiles[0]),
    history: history.keys,
    backlog: backlog(slug),
  });
  if (!brief) {
    console.log(`[${slug}] nothing to draft: no opportunity and the backlog is used up`);
    if (!DRY_RUN && !NO_PR) await notify(`Content: ${site.name}`, "Nothing to draft: the backlog is used up. Add topics to content/topics.");
    continue;
  }
  if (DRY_RUN) {
    console.log(`[${slug}] ${brief.kind} (${brief.key}): ${describeBrief(brief)}`);
    continue;
  }

  try {
    const result = await draftSite(slug, site, brief);
    if (result.status === "opened") {
      console.log(`[${slug}] opened ${result.url}`);
      await notify(`Content draft: ${site.name}`, `${describeBrief(brief).split(". ")[0]}.${result.reviewerPass ? "" : " The reviewer left notes."}`, result.url);
    }
  } catch (err) {
    failed += 1;
    console.error(`[${slug}] failed: ${err.message}`);
    if (!NO_PR) await notify(`Content draft failed: ${site.name}`, err.message.slice(0, 300));
  }
}

if (failed === live.length) process.exitCode = 1;
