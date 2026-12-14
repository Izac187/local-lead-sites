# Plan: Health watchdog for the lead sites (marketing loop, step 3)

- Status: done
- Owner: Isaac Salinas
- Created: 2026-12-11
- Updated: 2026-12-11

## Goal

Between the Monday reports, a scheduled job on the always-on Mac checks that each
live site can still be found, loaded and contacted, and sends one ntfy push when
something breaks and one when it recovers. Silence means healthy. The weekly report
gains one line per site: pages indexed out of pages in the sitemap, and any open
problem.

"Broken" means a lead could be lost or a page could drop out of Google:

- a key page, the sitemap or robots.txt does not load, or a page carries `noindex`;
- the lead form endpoint is gone, or its email sending is not configured or its key
  is rejected;
- the phone webhook is not configured, or the Twilio number no longer points at it;
- a page that was indexed is no longer indexed, or a new page is still not indexed
  after 14 days;
- the `www` or `*.vercel.app` hosts stop redirecting to the real domain;
- the latest production deployment failed;
- the domain is within 30 days of expiry;
- the watchdog's own inputs are failing: Search Console login expired, or the
  Monday report or content job has not run when it should have.

This is step 3 of four (scorecard → content pipeline → health watchdog → off-site prep).

## Constraints

- Read-only against the sites and Search Console. It never submits a URL, a sitemap
  or a lead, and never changes a setting. The only writes are its own state file,
  its log and the push.
- It must not create leads. The form is checked without sending one (see the health
  endpoint below), so contractors get no test emails and lead counts stay true.
- One push per change of state, not per check. A failure must be seen on two checks
  in a row before it alerts. A problem that stays open is repeated once a day, not
  every run.
- If the Mac itself is offline (a control URL fails), the run is skipped, not reported
  as every site down.
- No new npm dependencies; plain `fetch`, as in steps 1 and 2.
- Secrets stay on the Mac outside the repo. The health endpoint returns no secret
  and no personal data, only "ok / missing / rejected" flags.
- One site failing a check must not stop the checks for the others.
- Sites that are not live (`property: null`) are skipped.

## Patterns to mirror

| Category | Source | Pattern |
|---|---|---|
| Site facts | `scripts/report/sites.mjs` | one map keyed by slug; a test fails when a registered site is missing |
| Pure logic + tests | `scripts/report/analyze.mjs`, `scripts/content/briefs.mjs` | pure functions, vitest file beside the code |
| Entry script | `scripts/weekly-report.mjs` | ESM `.mjs`, `--dry-run`, per-site try/catch |
| Search Console access | `scripts/report/gsc.mjs:12` | `accessToken()` reuses the connector's login; `invalid_grant` → "login expired" |
| Twilio access | `scripts/report/leads.mjs` | basic-auth `fetch` with the credentials in `~/.twilio-hanford.env` |
| Route style | `app/api/voice/route.ts:35` | unset env → 404 "Not configured"; logic in `lib/`, tested |
| Scheduling | `scripts/content/install.sh` | `com.ias.*` launchd job run from the clone at `~/.lead-sites/repo` |
| Push | `scripts/content-pipeline.mjs` (`notify`) | ntfy POST, topic from `~/.mission-control/ntfy-topic` |

Nothing in the repo checks site health today. `/api/voice` already answers 404 when
unconfigured and 403 to an unsigned request, so it can be checked as it is. `/api/lead`
cannot: it only reveals a missing or rejected email key after accepting a real lead.

## File-level tasks

Phase A: evaluation and state (pure, tested first)

- [x] `scripts/watchdog/checks.mjs` + `checks.test.mjs`: turn raw probe results into
      `{ id, ok, detail }`: page (status 200, no `noindex` in headers or HTML),
      sitemap (200, URL count not down more than 20% on the last run), robots (200,
      does not disallow `/`), redirect (3xx to the real domain), voice probe (403 = ok,
      404 = not configured), health payload, indexing verdict per URL, domain expiry,
      deployment status, job freshness.
- [x] `scripts/watchdog/state.mjs` + `state.test.mjs`: `transition(previous, results,
      now)` → `{ alerts, recoveries, reminders, next }`. Two failures in a row before
      an alert; one recovery notice; one reminder a day while open; a check that
      could not run (network error on our side) changes nothing.
- [x] `scripts/report/sites.mjs` + test: add each site's `domain`, its `*.vercel.app`
      host for the redirect check, and the key pages to load (home, one service, one
      city, one post, `/calculator`).

Phase B: the health endpoint (the only site change)

- [x] `lib/health.ts` + `lib/health.test.ts`: `healthReport(env, checkEmailKey)` →
      `{ site, commit, email: "ok" | "missing" | "rejected", leadEmail: boolean,
      voice: "ok" | "unset" }`. The email key is tested with one read call to Resend:
      a send-only key answers "restricted" (valid), a bad key answers "invalid".
- [x] `app/api/health/route.ts`: `GET`, requires header `x-watchdog-token` equal to
      env `WATCHDOG_TOKEN`; unset or wrong → 404. Never cached. `robots.ts` already
      disallows `/api/`.
- [x] Owner step, per Vercel project: add `WATCHDOG_TOKEN` (production) with
      `vercel env add`, then redeploy. The same value goes in `~/.lead-sites/watchdog.env`.

Phase C: probes and the job

- [x] `scripts/watchdog/probe.mjs`: the network calls. HTTP fetches with a 15 s
      timeout and no redirect following; Search Console URL Inspection per sitemap
      URL (about 25 per site, inside the 2,000-a-day limit); Twilio number's voice
      URL; RDAP for domain expiry; `gh api` for the latest commit status on `main`.
- [x] `scripts/watchdog.mjs`: entry point. Every run: control URL, then the quick
      checks (pages, sitemap, robots, redirects, form and voice endpoints, health).
      Once a day (first run after 06:00): the slow checks (indexing, Twilio number,
      domain expiry, deployment, Search Console login, job freshness). Then
      `transition`, write `~/.lead-sites/watchdog-state.json`, push. Flags:
      `--dry-run` (print every result, write nothing, push nothing), `--deep` (force
      the daily checks), `--site <slug>`.
- [x] `scripts/weekly-report.mjs` + `scripts/report/render.mjs` + test: read the
      state file when it exists and add "Indexed X of Y" and open problems to each
      site's row. Absent file → the report is unchanged.
- [x] `scripts/watchdog/install.sh`: launchd `com.ias.lead-sites-watchdog`, every
      15 minutes, from the clone at `~/.lead-sites/repo`. Idempotent, `--uninstall`.

Phase D: docs

- [x] `AGENTS.md`: commands, what each check means, where state and log live, the
      health endpoint and its token.
- [x] `IMPLEMENTATION.md`: session log row.
- [x] Obsidian vault wiki: page for the watchdog, linked from the report page.

## Acceptance criteria

- [x] `npm test`, `npm run lint` and `npm run build` pass.
- [x] `node scripts/watchdog.mjs --dry-run --deep` prints a result for every check on
      both live sites and writes nothing.
- [x] `/api/health` answers 404 without the token and the flags with it, on both
      sites' production deployments. It reports "rejected" when run locally with a
      bad key.
- [x] Forced failure: with one key page pointed at a path that does not exist, the
      first run stays silent, the second sends one alert, later runs stay silent, and
      restoring the path sends one recovery.
- [ ] With the network off, a run logs "offline, skipped" and sends nothing.
- [ ] After the first deep run, the indexed count per site matches Search Console's
      Pages report to within what the lag explains.
- [x] The next weekly report dry run shows the "Indexed X of Y" figure.
- [x] `launchctl list | grep lead-sites-watchdog` shows the job; its log shows runs
      15 minutes apart.
- [x] No "New Lead" email and no Twilio call is produced by any check.

## Out of scope

- Fixing what it finds. It reports; a person or a later step acts.
- Asking Google to index or re-crawl a page.
- Checking from outside this Mac. If the Mac is off, nothing is watched (see Risks).
- Page speed, Core Web Vitals, accessibility and visual checks.
- Rank or traffic drop alerts between reports. At current volume daily numbers are
  noise; the weekly report covers this.
- A real end-to-end test lead or test call.
- Google Business Profile, citations and reviews (step 4).

## Decisions

- **Health endpoint over test leads.** A test lead would email a contractor, inflate
  lead counts and still not say which part failed. A token-guarded endpoint says
  whether email sending is configured and accepted, without sending anything. It is
  the one site change in this plan. Proposed; owner to confirm.
- **Runs on the Mac, not a hosted monitor.** Same place, login and push channel as
  steps 1 and 2, and it can read Search Console and Twilio. Its blind spot is the Mac
  itself being off. Proposed; a free hosted uptime check on the two home pages can
  be added later for that gap.
- **Every 15 minutes, slow checks once a day.** Page and endpoint checks are cheap;
  indexing changes over days.
- **Alert on change, with a daily reminder.** A push per failed check would train
  the owner to ignore them.
- **Approved by the owner 2026-12-11** ("proceed, you set the token with the Vercel
  CLI"): the health endpoint, running on the Mac, and this session setting
  `WATCHDOG_TOKEN`. Set on both production projects as a sensitive value 2026-12-11;
  the local copy is `~/.lead-sites/watchdog.env` (owner-only permissions).
- **One indexing check per site, not per page.** A site with eight unindexed pages
  gets one alert listing them, not eight.
- **Domain expiry comes from the .com registry's RDAP server.** The general
  `rdap.org` lookup refuses scripted clients (HTTP 403). Other endings are skipped.
- **Deterministic daily checks alert on the first failure** (`need: 1`): login,
  domain, Twilio number, deployment, jobs. The rest need two in a row.

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Mac asleep, off or offline: nothing is watched and nothing says so | Medium | Control-URL skip avoids false alarms; the weekly report shows the watchdog's last run; hosted check can cover the gap later |
| False alarms from one slow response | Medium | Two failures in a row before alerting; 15 s timeout |
| The health endpoint leaks configuration to strangers | Low | 404 without the token; flags only, no values; `/api/` is disallowed in robots |
| URL Inspection results lag or flap, causing indexing noise | Medium | Indexing is checked daily, alerts need the same verdict on two daily runs, and new pages get 14 days |
| Search Console login expires weekly (step 1's open item) | High until fixed | The watchdog reports it the day it happens instead of on Monday; publishing the Google OAuth app removes it |
| Resend changes how it answers a send-only key | Low | The "rejected" verdict needs an explicit invalid-key answer; anything else is "unknown", which does not alert |
| Checks every 15 minutes add load or cost | Low | About ten small requests per site per run; no function does real work |

Complexity: medium. Phase A is the bulk and has no outside dependencies; Phase B is a
small site change that needs a production setting.

## Handoff

### 2026-12-11 — Claude Code (install)

- Completed: #18 merged and deployed. `scripts/watchdog/install.sh` run; job
  `com.ias.lead-sites-watchdog` loaded, every 15 minutes, from `~/.lead-sites/repo`.
- Validation: `/api/health` on both production domains: 404 without the token; with
  it, `email: ok`, `leadEmail: true`, commit `3099d5a` (Hanford `voice: ok`, Merced
  `voice: unset`, as expected). A full run from the clone: 32 checks, 0 failing. One
  run through launchd: 23 checks, 0 failing. Weekly report dry run shows "Indexed: 16
  of 24" for Merced and "24 of 24" for Hanford HVAC. The alert rules were shown
  against a real missing page with throwaway state, not through the installed job.
- Skipped: The network-off run. Comparing indexed counts with Search Console's Pages
  report by eye. No real alert has been pushed yet, so push delivery of an alert is
  unconfirmed.
- Surprises or risks: None new.
- Next step: Plan step 4 (off-site prep: Google Business Profile, citations, reviews).

### 2026-12-11 — Claude Code (build session)

- Completed: All file-level tasks, on branch `plan-step3`, pull request #18.
  `WATCHDOG_TOKEN` added to both Vercel production projects and saved locally.
- Validation: `npm test` 94 passed. Lint clean. Build passed. Live dry run with
  `--deep`: 32 checks, all passing, lead delivery skipped (endpoint not deployed yet).
  Indexed: Merced 16 of 24, Hanford HVAC 24 of 24. `/api/health` locally: 404 without
  or with a wrong token; `email: rejected` with a bad key. Alert rules run against a
  real missing page: silent, one alert, silent, one recovery.
- Skipped: Everything that needs #18 on `main`: the production `/api/health` check,
  `scripts/watchdog/install.sh`, the 15-minute log, the report's indexed line on real
  state. The network-off run. Comparing indexed counts with Search Console's Pages
  report by eye.
- Surprises or risks:
  - Merced has 8 of 24 sitemap pages not indexed. They start a 14-day clock on the
    first real run, so expect one indexing alert for Merced about two weeks after
    install unless they get indexed.
  - Merced has no Twilio number, so its phone webhook is not checked (it answers 404).
  - The first production deployment after merge must pick up `WATCHDOG_TOKEN`; if
    lead delivery shows "health endpoint not answering", redeploy.
- Next step: Owner merges #18. Then verify `/api/health` on both domains with the
  token, run `scripts/watchdog/install.sh`, watch two runs in
  `~/.lead-sites/watchdog.log`, and tick the remaining acceptance boxes. Then plan
  step 4 (off-site prep).

### 2026-12-11 — Claude Code (planning session)

- Completed: Plan written. Read the lead and voice routes, robots, the redirect
  config and the Search Console client. Confirmed the saved login has the scope URL
  Inspection needs, and that `/api/voice` answers 403 unsigned and 404 unconfigured.
- Validation: Not run. No code written.
- Skipped: Nothing built. The Resend "restricted vs invalid" distinction is from step
  1's findings (401 `restricted_api_key` for the send-only key, 400 for the bad one)
  and has not been re-tested from a deployed function.
- Surprises or risks: `/api/lead` cannot be health-checked without accepting a lead,
  which is why this plan adds an endpoint.
- Next step: Owner approves or amends the plan (the two proposed decisions and the
  open one). Then start Phase A with `scripts/watchdog/state.test.mjs`.
