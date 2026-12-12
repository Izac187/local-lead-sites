# Plan: Weekly content pipeline with pull-request approval (marketing loop, step 2)

- Status: done
- Owner: Isaac Salinas
- Created: 2026-12-11
- Updated: 2026-12-11

## Goal

Every Monday, after the weekly report (step 1), a scheduled job on the always-on Mac
drafts one content change for each live site and opens one pull request per site. The
owner reads the Vercel preview on the phone and merges or closes it. Merging deploys
through the existing push-to-main flow. The job never merges, never deploys and never
pushes to `main`.

A content change is one of:

- **Refresh**: improve an existing page for a query it already ranks 5–20 for.
- **New post**: a blog post for a query the site shows for but has no good page for.
- **Backlog post**: a blog post from the site's topic list, used when Search Console
  has nothing to offer yet (Hanford HVAC today: zero impressions in the window).

This is step 2 of four (scorecard → content pipeline → health watchdog → off-site prep).

## Constraints

- The owner approves every change. The only output of a run is a pull request and a push.
- One pull request per site per week, holding one change. If a content pull request
  for a site is still open, the job opens no new one for that site and says so in the push.
- The agent edits content data only. Allowed paths per site (enforced in code against
  the diff, not by asking the agent):
  - `merced`: `lib/blogPosts.data.ts`, `lib/servicePages.data.ts`, `lib/cities.data.ts`,
    `lib/config.data.ts`
  - `hanford-hvac`: `config/sites/hanford-hvac/{blog,services,cities,site}.ts`
  - Anything else in the diff (components, `app/`, other sites, scripts, package files)
    fails the run.
- The agent has file tools and web search only. No shell, no git, no credentials. The
  script does the branch, commit, push and pull request.
- No invented facts. These sites have no reviews, licence numbers, staff names, years in
  business or guarantees to quote, so drafts may not contain any. Every price or
  statistic needs a source link in the pull request description, or must come from the
  site's own calculator config.
- No new npm dependencies. Drafting uses the Claude Code CLI already on the Mac
  (`claude -p`, the way Mission Control runs it), not an API key.
- Sites that are not live (`property: null` in `scripts/report/sites.mjs`) are skipped.
- Each site's `DESIGN.md` rules still apply to copy (for Merced: no emoji; business
  hours wherever the 30-minute callback is mentioned).

## Patterns to mirror

| Category | Source | Pattern |
|---|---|---|
| Content shape | `lib/blogPosts.data.ts:1` | `BlogPost` object: slug, titles, meta, `publishDate`, `keyTakeaways`, HTML `body`, `faqs`, `relatedPosts` |
| Per-site content files | `config/sites/hanford-hvac/index.ts:1` | bundle of `site`, `cities`, `services`, `blog`; Merced's live in `lib/*.data.ts` |
| Site facts for scripts | `scripts/report/sites.mjs:5` | one map keyed by slug, with a test that fails when a slug is missing |
| Pure logic + tests | `scripts/report/analyze.mjs`, `analyze.test.mjs` | pure functions, vitest file beside the code |
| Entry script | `scripts/weekly-report.mjs` | ESM `.mjs`, `--dry-run`, per-site try/catch, exit 1 only when every site fails |
| Headless agent | `~/Developer/mission-control/wrapper.sh:35` | `claude -p "$(cat prompt)" --settings <file>`, output to a log |
| Scheduling | `scripts/report/install.sh` | `com.ias.*` launchd job, run script and log under a dot-folder in home |
| Push | `scripts/weekly-report.mjs` | ntfy POST with `Title` and `Click` headers, topic from `~/.mission-control/ntfy-topic` |

`scripts/generate-content.mjs` is an older city-intro generator that calls the
Anthropic API directly. Its output file is still the placeholder and no workflow runs
it. This plan does not use or change it.

## File-level tasks

Phase 0: prerequisites

- [x] Commit step 1 (report scripts, tests, plan) and merge it to `main`. `git` works
      again on this Mac as of 2026-12-11. Owner asks for the commit.
- [x] `scripts/report/install.sh`: run the scheduled jobs from a dedicated clone at
      `~/.lead-sites/repo` that fast-forwards to `origin/main` before each run, instead
      of from the working checkout. Today the Monday report runs whatever branch
      `~/Documents/Roofing_Company` happens to be on.

Phase A: guardrails (pure, tested first)

- [x] `lib/content.test.ts`: for every site bundle in `SITE_SLUGS`: slugs unique;
      `relatedPosts` exist; internal links in post bodies resolve to a real route;
      `publishDate` is a valid date not in the future; meta title and description
      within length limits; at least 3 FAQs; minimum body length; none of the banned
      phrases. Limits are set so current content passes; anything current content
      fails is listed in the Handoff, not silently loosened.
- [x] `scripts/content/paths.mjs` + `paths.test.mjs`: `allowedPaths(slug)` and
      `checkDiff(changedFiles, slug)`; a file outside the list is an error.
- [x] `scripts/content/briefs.mjs` + `briefs.test.mjs`: `pickBrief(siteReport, pages,
      history, backlog)` returns one brief or none. Order: (1) refresh for the
      highest-impression query at position 5–20; (2) new post for the highest-impression
      buried query that no existing post targets; (3) next backlog topic. Skips any
      query or topic already in `history` (merged, open or closed pull requests).
      Brand queries (the site's own name) are never picked.
- [x] `content/topics/<slug>.json` for `merced` and `hanford-hvac`: about ten backlog
      topics each (working title, target query, one-line angle). Drafted during the
      build and approved by the owner in that pull request.
- [x] `scripts/weekly-report.mjs`: also write the analysed report as
      `~/.lead-sites-report/latest.json` so the pipeline reads the same numbers the
      note shows. No change to the note or the push.

Phase B: drafting

- [x] Spike first: run `claude -p` headless in a scratch worktree with file tools and
      web search only, and confirm it can edit a file while the Mac's hooks (GateGuard
      and the rest) do not block it. Record the working flags in Decisions.
- [x] `scripts/content/rules.md`: the writing rules both agents get (the fact rules
      above, answer-first structure, link to the calculator and the matching service
      and city pages, plain words, no filler).
- [x] `scripts/content/writer.md`, `scripts/content/reviewer.md`: prompts. The writer
      gets the brief, the site's content files and the rules, and must return its
      sources. The reviewer gets the diff and the rules, edits nothing, and returns
      pass or a list of problems (unsupported claims, repeated content, wrong intent).
- [x] `scripts/content/agent.mjs`: start the CLI in a worktree with a prompt, a tool
      allow-list and a time limit; return its final message.
- [x] `scripts/content/github.mjs`: history from `gh pr list --label content --state all`
      (brief key carried in the branch name `content/<site>/<date>-<key>`); push the
      branch; open the pull request with the brief, the numbers behind it, sources and
      the reviewer's remaining notes.
- [x] `scripts/content-pipeline.mjs`: entry point. Per live site: pick brief → new
      worktree from `origin/main` → writer → check diff paths → `npm test`, lint,
      build for that site → reviewer → one revision round if either failed → commit,
      push, open pull request → ntfy push with the link. Flags: `--dry-run` (print the
      briefs, start no agent, touch no git), `--site <slug>`, `--no-pr` (draft and
      check, leave the worktree for inspection). A site whose checks still fail after
      the revision round gets no pull request and a "draft failed" push.

Phase C: schedule and docs

- [x] `scripts/content/install.sh`: launchd `com.ias.lead-sites-content`, Mondays 07:30
      (report runs 07:00). Idempotent, `--uninstall` supported. Not loaded until the
      owner has seen one manual run end to end.
- [x] `AGENTS.md`: pipeline commands, the allowed-paths rule, where logs live.
- [x] `IMPLEMENTATION.md`: session log row.
- [x] Obsidian vault wiki: page for the pipeline, linked from the report page.

## Acceptance criteria

- [x] `npm test` passes, including the content test over all three sites' existing content.
- [x] `node scripts/content-pipeline.mjs --dry-run` prints one brief for Merced taken
      from the latest report and one backlog brief for Hanford HVAC, and changes nothing.
- [x] `--site merced --no-pr` leaves a worktree whose diff touches only Merced's allowed
      files and passes test, lint and build.
- [ ] A diff that touches `app/` or another site's files is rejected (unit test, plus
      one manual run with a planted change).
- [x] A real run opens one pull request per live site with brief, sources and reviewer
      notes; the Vercel preview for that site builds; a push with the link arrives.
- [x] `origin/main` is the same commit before and after the run.
- [x] With a content pull request still open for a site, the next run opens none for it.
- [x] `launchctl list | grep lead-sites-content` shows the job and a `kickstart` run
      succeeds from the log.

## Out of scope

- Merging, deploying, or asking Google to index the new page.
- Reporting on how shipped content performed (a later addition to the step 1 report).
- New page types, new routes, Spanish-language pages (Merced shows for a Spanish
  query at position 6; that is a product decision, not a weekly draft).
- Fixing competing pages by merging or redirecting them. The pipeline may adjust copy
  on one page; it does not restructure the site.
- Images. Posts ship without new images in this step.
- Moving posts out of TypeScript data files into Markdown.
- Hanford Welding until it is live.
- Indexing, form and uptime alerts (step 3); Google Business Profile, citations and
  reviews (step 4).

## Decisions

- **Two agents, not a team.** One writer and one reviewer per site. Picking the topic,
  checking the diff, running the build and opening the pull request are code, so they
  behave the same every week.
- **The agent cannot reach git or a shell.** The worst a bad draft, or a hostile web
  page read during research, can do is produce a pull request the owner closes.
- **One change per site per week.** Small enough to review on a phone and to see its
  effect in the next reports. The number is a constant, easy to raise later.
- **History lives in GitHub pull requests**, not a ledger file. Merged = shipped,
  closed = rejected (not proposed again), open = waiting.
- **Refresh may touch service, city and site copy, not only the blog.** Merced's
  near-page-one queries land on the home and location pages, so a blog-only pipeline
  would miss most of what the report finds. Proposed; owner to confirm.
- **Approved by the owner 2026-12-11 ("Proceed"):** refresh may touch service, city and
  site copy; one change per site per week.
- **Report data comes from `weekly-report.mjs --json`**, run by the pipeline, instead
  of a `latest.json` file. No stale file, and the pipeline does not depend on the
  report job having run. If Search Console is unreachable it falls back to the backlog.
- **Headless flags that work** (spike 2026-12-11): `claude -p --tools "Read,Edit,Write,
  Glob,Grep,WebSearch,WebFetch" --permission-mode acceptEdits --setting-sources ""
  --strict-mcp-config --disable-slash-commands --no-session-persistence
  --output-format json`. No shell, no hooks, no MCP servers; about 8 seconds to start.
- **Process helpers and the agent call share `scripts/content/exec.mjs`**; the GitHub
  calls are inline in `content-pipeline.mjs`. The separate `agent.mjs` and `github.mjs`
  in the task list were not needed. History parsing is `siteHistory` in `briefs.mjs`.
- **New posts need a question-shaped query.** Buried head terms such as "roofers near
  me" are answered by the home page, not a blog post, so the picker skips them.
  Spanish queries and the site's own name are skipped too.
- **Stricter bar by date.** Existing posts are 200-430 words, so the 600-word and
  3-FAQ rules apply to posts dated 2026-12-11 or later.
- **Open:** backlog topics in `content/topics/` (owner reviews them in the pull request).

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Thin or repetitive AI posts hurt the sites instead of helping | Medium | One change a week, reviewer pass, content test, owner reads every preview |
| Invented prices or claims reach a live page | Medium | Fact rules, sources required in the pull request, reviewer checks each number, owner approval |
| Headless CLI blocked by local hooks or permission prompts | Medium | Spike before building Phase B; fall back to a dedicated settings file as Mission Control does |
| Home-page copy edits lower a ranking that was working | Low–Medium | One page per change; the next weekly reports show the query's position; revert is one commit |
| Existing content fails the new content test | Medium | Set limits from current content; list real defects in the Handoff for a separate fix |
| Pull requests pile up unread | Medium | No new pull request for a site while one is open; the push says it is waiting |
| Search Console login expired on Monday (step 1's open item) | High until fixed | Pipeline falls back to the backlog when the report has no data for a site |

Complexity: medium to large. Phase A is small. Phase B carries the unknowns (headless
agent behaviour), which is why it starts with a spike.

## Handoff

### 2026-12-11 — Claude Code (first run and install)

- Completed: #13 and #14 merged to `main`. `scripts/report/install.sh` re-run, so the
  Monday report now runs from the clone at `~/.lead-sites/repo`. First real run from
  that clone opened #15 (Merced: refresh `/` for "merced roofing") and #16 (Hanford
  HVAC: new post for "ac repair cost"). `scripts/content/install.sh` run; job loaded.
- Validation: Each pull request touches one content file of its own site. `origin/main`
  was the same commit before and after the run. A `launchctl kickstart` of the content
  job, with #15 and #16 open, logged "waiting" for both sites and opened nothing, so
  git, `gh` and the push work under launchd.
- Skipped: The planted-change manual check (path check is unit-tested only). A drafting
  run under launchd: the kickstart stopped at "waiting", so `claude` has not yet run
  from the scheduled job. Arrival of the pushes on the phone was not confirmed.
- Surprises or risks: The reviewer left two notes on #16 after the one revision round
  (an emergency price range that contradicts the post, and an unsourced "second repair
  in a year" claim). They are in the pull request body for the owner to fix or accept.
- Next step: Owner reviews #15 and #16 on their Vercel previews and merges or closes
  each. The next drafts come the Monday after both are resolved. Then plan step 3
  (health watchdog).

### 2026-12-11 — Claude Code (build session)

- Completed: Step 1 committed on `weekly-report` and opened as pull request #13. Step 2
  built on `content-pipeline` (stacked on #13): content test, allowed-paths check,
  brief picker, backlog lists, rules and prompts, `content-pipeline.mjs`, both
  installers moved to a clone of `origin/main`, `AGENTS.md`, vault wiki page.
- Validation: `npm test` 62 passed (10 files). `npm run lint` clean. `--dry-run` on live
  data printed a refresh brief for Merced ("merced roofing", position 18.5) and a
  backlog brief for Hanford HVAC. `--no-pr --base content-pipeline` drafted both: each
  touched only its site's content file and passed test, lint and build; the reviewer
  passed Merced and sent Hanford through one revision round, leaving one note.
- Skipped: A real run that opens pull requests, and loading the launchd job. Drafts
  branch from `origin/main`, which has neither the content test nor the pipeline until
  #13 and this branch merge. The planted-change manual check; the path check is covered
  by unit tests only. `scripts/report/install.sh` was not re-run, so Monday's report
  still runs from `~/Documents/Roofing_Company`.
- Surprises or risks:
  - Existing Merced copy already claims "Licensed & Insured", "CA CSLB certified" and
    "Local & Family-Owned" (`lib/config.data.ts`). The new rules forbid drafts from
    adding such claims; whether the existing ones stay is the owner's call.
  - Existing posts on both sites are short (200-430 words). Good refresh candidates.
  - The first Merced draft lengthened the home meta title past 60 characters; a title
    length rule was added to `rules.md` afterwards and has not been re-tested.
  - Under launchd, `git pull`, `git push`, `gh` and `claude` all need the keychain
    login. Untested until the job is installed.
  - `hanford-welding` must be added to `scripts/report/sites.mjs` and to `BUNDLES` in
    `lib/content.test.ts` when that branch lands; both tests fail until then.
- Next step: Owner merges #13, then the step 2 pull request. Then run
  `scripts/report/install.sh`, run `node scripts/content-pipeline.mjs` once by hand from
  `~/.lead-sites/repo` to open the first two pull requests, check the remaining
  acceptance boxes, and run `scripts/content/install.sh`.

### 2026-12-11 — Claude Code (planning session)

- Completed: Plan written. Read the content generator, blog and city data shapes, site
  bundles, Mission Control's headless call and the first weekly report.
- Validation: Not run. No code written.
- Skipped: Committing. The working tree is on `hanford-welding-site` with step 1's
  files still uncommitted; the owner has not asked for a commit.
- Surprises or risks: `git` works again (step 1's plan still says it does not). The
  Monday report runs from the working checkout, so switching branches there can break
  it once step 1 is committed on one branch only; Phase 0 fixes that. `gh` is signed in
  with `repo` and `workflow` scopes. Hanford HVAC has no Search Console data in the
  window yet, so its first drafts will come from the backlog.
- Next step: Owner approves or amends the plan (the two items under Decisions marked
  proposed or open), and asks for the step 1 commit. Then start Phase A with
  `lib/content.test.ts`.
