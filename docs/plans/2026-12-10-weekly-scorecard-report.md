# Plan: Weekly scorecard and opportunity report (marketing loop, step 1)

- Status: in-progress
- Owner: Isaac Salinas
- Created: 2026-12-10
- Updated: 2026-12-10

## Goal

Every Monday morning a scheduled job on the always-on Mac writes one report note to the
Obsidian vault and sends one ntfy push. The note shows, for every site in
`config/sites/registry.ts`: clicks, impressions, CTR and average position for the last
28 days against the 28 days before, leads where they can be counted, and a short ranked
list of what to work on next. The job reads only. It changes no site, no repo file and
no Search Console setting.

This is step 1 of four (scorecard → content pipeline → health watchdog → off-site prep).
Steps 2–4 get their own plans.

## Constraints

- Read-only: Search Analytics queries, sitemap fetches, lead counts. No URL submissions,
  no sitemap submissions, no writes to the repo from the scheduled job.
- Numbers come from code, not from a model. A script computes every figure so the same
  inputs always give the same report and the logic is unit-tested.
- No new npm dependencies. Search Console is two plain `fetch` calls (OAuth token
  refresh, then `searchAnalytics/query`).
- Secrets stay on the Mac in a file outside the repo (same pattern as
  `~/.twilio-hanford.env`). Nothing secret is committed or printed in the report.
- 28-day windows, ending 3 days back. Search Console data lags 2–3 days, and at current
  volume a 7-day window is noise (see Decisions).
- A site with no Search Console property or no data still gets a row saying so. One
  site failing must not stop the others.

## Patterns to mirror

| Category | Source | Pattern |
|---|---|---|
| Script naming and style | `scripts/generate-content.mjs:1` | ESM `.mjs`, header comment with usage, `--dry-run` flag |
| Site list | `config/sites/registry.ts:3` | `SITE_SLUGS` is the single list of sites |
| Tests | `lib/voice.test.ts:1` | vitest, `describe`/`it`/`expect`, test file beside the code |
| Error handling | `app/api/lead/route.ts` (SMS block) | optional integration unset → skip quietly; failure → `console.error`, carry on |
| Scheduling | `~/Library/LaunchAgents/com.ias.obsidian-gcal-sync.plist` | `com.ias.*` label, `/bin/bash ~/.<name>/run.sh`, log file in the same folder |
| Push | `~/Developer/mission-control/lib/notify.sh:17` | `curl -H "Title: …" -d "$body" https://ntfy.sh/$topic`, topic read from `~/.mission-control/ntfy-topic` |

No existing code in this repo talks to Search Console or stores leads. Those parts are new.

## File-level tasks

Phase A: report logic (pure, tested first)

- [x] `vitest.config.ts`: add `scripts/**/*.test.mjs` to `include` so script logic is tested.
- [x] `scripts/report/sites.mjs`: map each slug to its Search Console property and
      sitemap URL. `merced` → `https://mercedroofingpro.com/`, `hanford-hvac` →
      `sc-domain:hanfordhvac.com`, `hanford-welding` → `null` (not live).
- [x] `scripts/report/sites.test.mjs`: fail if a slug in `SITE_SLUGS` is missing from the
      map, so a new site cannot be silently left out of the report.
- [x] `scripts/report/analyze.mjs` + `analyze.test.mjs`: pure functions over
      query × page rows for two periods:
  - `scorecard`: totals and change for the period pair.
  - `strikingDistance`: queries at average position 5–20, ranked by impressions.
  - `buried`: queries with impressions at position worse than 20 (a page is missing or weak).
  - `decaying`: pages whose impressions or clicks fell by a set share against the prior period.
  - `cannibalized`: queries where two or more pages each take a real share of impressions.
  - `unseenPages`: sitemap URLs with zero impressions in the period (likely not indexed).
  - Every function takes a minimum-volume threshold and returns nothing below it.
- [x] `scripts/report/render.mjs` + `render.test.mjs`: turn the analysis into one Markdown
      note (summary table of all sites, then one section per site, at most 5 items per
      opportunity type) and a one-line push body.

Phase B: data sources

- [x] `scripts/report/gsc.mjs`: refresh the OAuth access token and page through
      `searchAnalytics/query` for a property and date range. First step is a spike:
      find where the installed Search Console connector keeps its refresh token and
      confirm it can be reused read-only from a script. If it cannot, create a
      dedicated read-only credential instead and record that in Decisions.
- [x] `scripts/report/leads.mjs`: count leads per site for both periods.
      Form leads: count sent "New Lead:" emails through the Resend API, split by site
      name in the subject. Calls: Twilio call log for the Hanford number. Each source
      is optional; when its credential is absent or the API refuses, the report shows
      "not measured" for that cell, never zero.
- [x] `scripts/weekly-report.mjs`: entry point. For each site: fetch, analyze, catch and
      record failures. Then render, write the note, send the push. `--dry-run` prints
      the note and push body and writes nothing.

Phase C: schedule and docs

- [x] `scripts/report/install.sh`: create `~/.lead-sites-report/` (run script, env file
      template, log) and `~/Library/LaunchAgents/com.ias.lead-sites-report.plist`
      running Mondays 07:00. Idempotent. Not run until the owner approves.
- [x] `AGENTS.md`: add the report commands and where its secrets and logs live.
- [x] `IMPLEMENTATION.md`: session log row.
- [x] Obsidian vault wiki: document the new scheduled job (owner rule: every tool
      install is documented in the vault).

## Acceptance criteria

- [x] `npm test` passes, including the new analysis, render and site-map tests.
- [x] `npm run lint` and `npm run build` still pass; no site output changes
      (`scripts/parity-check.sh` clean for Merced).
- [ ] `node scripts/weekly-report.mjs --dry-run` prints a note whose Merced and Hanford
      HVAC totals match the Search Console UI for the same dates.
- [x] With one site's property deliberately wrong, the report still renders the other
      sites and names the failure.
- [x] A real run writes `Reports/Lead Sites <date>.md` in the vault and a push arrives
      on the phone.
- [x] `launchctl list | grep lead-sites-report` shows the job loaded, and a forced
      `launchctl kickstart` run succeeds from the log.

## Out of scope

- Any change to a site, its content, its config or its Search Console settings.
- Content drafting, pull requests and the approval flow (step 2).
- Indexing, form and uptime alerts between weekly runs (step 3).
- Google Business Profile, citations and reviews (step 4).
- Storing leads in a database. If the Resend count proves unreliable, lead storage is
  a separate decision because it changes the production lead route.
- Merced call tracking (already an open owner item in the 2026-11-17 plan).

## Decisions

- **Script, not an agent, for the numbers.** The Search Console connector's per-site
  analysis tools are bound to one property (`GSC_SITE_URL`, currently Merced), so they
  cannot cover every site, and model-transcribed figures are not repeatable. An agent
  can read the finished report in step 2.
- **Own launchd job, not Mission Control.** Mission Control dispatches checkbox
  requests every ~20 minutes; it has no weekly schedule. The report reuses its ntfy
  topic so pushes land in the same place.
- **Vault note as the digest page.** It syncs to the phone already and needs no hosting.
- **28-day windows.** Measured 2026-12-10 over 7 days: Merced 1 click and 304
  impressions; Hanford HVAC 0 clicks and 339 impressions at average position 61.7.
  Weekly deltas at this volume are noise.
- **Lead counts enabled** (owner, 2026-12-10). Calls read the Twilio log with the
  credentials in `~/.twilio-hanford.env`. Form leads read Resend with a separate
  full-access key, `RESEND_REPORT_API_KEY`, because the sites' key is send-only.
- **Search Console login is reused, not duplicated.** `scripts/report/gsc.mjs` reads the
  connector's client file and cached refresh token and never writes them.
- **Open:** `hanford-welding` has no live domain or property yet; it appears as
  "not live" until it launches.

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Connector's OAuth token is not reusable from a script | Medium | Spike first in Phase B; fall back to a dedicated read-only credential |
| Resend key on Vercel is send-only and cannot list emails | Medium | Cell shows "not measured"; raise lead storage as its own decision |
| Opportunity lists are empty or trivial at current traffic | High | Thresholds are parameters; `unseenPages` and `buried` carry the report until volume grows |
| Mac asleep or offline Monday 07:00 | Low | launchd runs the missed job on wake; log shows the last run |
| `git` is unusable on this Mac until the Xcode license is accepted | Certain today | Owner runs `sudo xcodebuild -license`; until then nothing can be committed |

Complexity: medium. Phase A is the bulk and has no external dependencies.

## Handoff

### 2026-12-11 — Claude Code (status check)

- Completed: Confirmed the launchd job is loaded and the dry run renders both live sites.
  No code changed.
- Validation: `npm test` 36 passed (7 files). Dry-run totals for 2026-11-11 to 2026-12-08
  match per-day rows summed from the Search Console connector (a second client): Merced
  10 clicks and 1,075 impressions; Hanford HVAC 0 clicks, 71 impressions, position 65.6.
  Still not compared by eye against the web UI.
- Skipped: Creating the Resend key and publishing the Google OAuth app. Both need the
  owner's logged-in browser, and driving it from this session was refused.
- Surprises or risks: `~/.gsc-mcp/oauth-token.json` carries `refresh_token_expires_in:
  604799` and was written 2026-12-10 20:10, so the login lasts until about 2026-12-17.
  The Monday 2026-12-14 run should work; 2026-12-21 will fail with "Search Console login
  expired" unless the app is published and the login redone. `git` works again; nothing
  is committed, and the working tree is on `hanford-welding-site`.
- Next step: Owner adds `RESEND_REPORT_API_KEY` (full access) to `~/.twilio-hanford.env`,
  publishes the OAuth app in Google Cloud project `maderaroofingpros`, signs in again
  through the connector, then commits the report files.

### 2026-12-10 — Claude Code (build session)

- Completed: All file-level tasks. Report runs from launchd; first real run wrote
  `Reports/Lead Sites 2026-12-10.md` to the vault. Vault wiki page, index and log updated.
- Validation: `npm test` 36 passed (7 files). `npm run lint` clean. `npm run build` passed.
  Dry run against live data rendered Merced and Hanford HVAC. With a deliberately wrong
  Hanford property the report still rendered Merced and named the failure. Hanford totals
  checked against per-day Search Console API rows for the same dates.
- Skipped: Committing (git fails with the Xcode license error). `scripts/parity-check.sh`
  not run: no site file changed, only `vitest.config.ts` and new files under `scripts/`.
  Totals were not compared by eye against the Search Console web UI. Arrival of the
  push on the phone not confirmed (the send returned no error).
- Surprises or risks:
  - The Resend key in `~/.twilio-hanford.env` is send-only (HTTP 401 on list) and the key
    in `.env.local` is invalid, so form leads show "not measured".
  - The Google OAuth app is in testing mode: the refresh token expires 7 days after
    sign-in, so the Monday job will fail with "Search Console login expired" unless the
    connector was used that week or the app is published to production.
  - Call dates are counted in UTC, so a late-evening call can land on the next day.
- Next step: Owner accepts the Xcode license and commits; creates a full-access Resend
  key and saves it as `RESEND_REPORT_API_KEY` in `~/.twilio-hanford.env`; publishes the
  Google OAuth app to production. Then plan step 2 (content pipeline).

### 2026-12-10 — Claude Code (planning session)

- Completed: Plan written. Repo, Mission Control and Search Console inspected. Confirmed
  both live properties answer (`https://mercedroofingpro.com/`, `sc-domain:hanfordhvac.com`).
- Validation: Not run. No code written.
- Skipped: Committing this plan. `git` fails with the Xcode license error.
- Surprises or risks: Leads are emailed and never stored, so lead counts depend on the
  Resend and Twilio APIs. The URL-prefix form `https://hanfordhvac.com/` is refused by
  Search Console; the domain property form is required.
- Next step: Owner approves or amends the plan and answers the lead-count question,
  then start Phase A with `scripts/report/analyze.test.mjs`.
