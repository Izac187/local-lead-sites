# Plan: Off-site prep that holds up (marketing loop, step 4)

- Status: in-progress
- Owner: Isaac Salinas
- Created: 2026-12-11
- Updated: 2026-12-12

## Why this plan differs from the roadmap

`ROADMAP.md` (May 2026) treats each site as if it were the contractor: a Google
Business Profile for "Merced Roofing Pros", 25 Google reviews in 90 days, listings on
Yelp and the BBB, a CSLB licence number. `PRODUCT.md` says what the site really is: a
rank-and-rent lead-generation site with no contractor of its own, and none signed yet.
Three facts follow, checked 2026-12-11:

- **Google does not allow a Business Profile for a lead-generation company.** Its
  eligibility guidelines list "Lead generation agents or companies" as ineligible
  (support.google.com/business/answer/13763036). A profile for the site's brand can
  be suspended, taking any reviews with it.
- **Reviews need real customers.** The site has none; only a contractor's customers
  can review a contractor. The owner already removed invented ratings from both
  sites for this reason (2026-11-29 and 2026-12-08).
- **California makes it a misdemeanour to advertise contracting work without holding
  that licence**, and "advertise" includes a directory listing (Business and
  Professions Code §7027.1, leginfo.legislature.ca.gov). Merced's copy says "Merced
  Roofing Pros is a licensed, insured C-39 roofing contractor" in more than twenty
  places, with one footer line saying the work is done by partner contractors. This
  is not legal advice; the owner should confirm with the CSLB or an attorney.

So the profile, the reviews and the citations belong to a real licensed contractor,
not to the site. This plan does the off-site work that needs no contractor, and
prepares the rest so it switches on the day a contractor signs.

The owner decided on 2026-12-11 to keep the sites' current positioning and copy. This
plan therefore changes no site copy. The licensing point above stays recorded as a
known risk the owner has accepted.

## Goal

1. **A contractor for each site.** The owner gets a ranked list of licensed local
   contractors and a one-page pitch built from the weekly report's real numbers.
2. **Links that need no contractor.** Once a month the owner gets a short vault
   note: up to five link opportunities with a drafted message for each. The owner
   sends them; nothing is submitted automatically.
3. **A partner kit, ready to switch on.** When a contractor signs, filling in one
   block of site facts produces their licence line on the site, a Business Profile
   checklist for their own profile, a citation list using their real name, address
   and phone, and a review-request message for their real customers.

This is step 4 of four (scorecard → content pipeline → health watchdog → off-site prep).

## Constraints

- Nothing is submitted, posted, emailed or listed by a script. Every outward action
  is the owner's, from a prepared draft.
- No profile, directory listing or review in the site's own brand name while the
  site has no contractor.
- No invented name, address, phone, licence number, rating or review anywhere.
  Contractor details come only from the CSLB public record and the contractor.
- No site copy changes in this plan (owner decision 2026-12-11).
- No new npm dependencies. Research uses the headless agent already used by the
  content pipeline (file and web tools only).
- Contractor contact details are the owner's working data: they go to the vault,
  not the repo.

## Patterns to mirror

| Category | Source | Pattern |
|---|---|---|
| Site facts | `scripts/report/sites.mjs` | one map keyed by slug, with a covering test |
| Content rules | `scripts/content/rules.md` | the fact rules both agents get; `lib/content.test.ts` enforces the checkable ones |
| Headless agent | `scripts/content/exec.mjs` (`runAgent`) | file and web tools only, no shell |
| Report numbers | `scripts/weekly-report.mjs --json` | the one source of traffic and lead figures |
| Vault note + push | `scripts/weekly-report.mjs` | Markdown note in `Reports/`, ntfy push with a link |
| Scheduling | `scripts/content/install.sh` | `com.ias.*` launchd job from the clone at `~/.lead-sites/repo` |

No code in the repo does outreach, prospecting or partner handling today.

## File-level tasks

Phase A: dropped. It rewrote the sites' licensing claims; the owner declined.

- [x] `ROADMAP.md`: mark the Business Profile, review and citation sections as
      superseded by this plan for as long as a site has no contractor.

Phase B: contractor prospects and pitch

- [x] `scripts/offsite/pitch.mjs` + test: pure `renderPitch(siteReport, site)` → a
      one-page Markdown pitch: what the site ranks for, clicks and impressions over
      the last 28 days, leads and calls where measured, what renting includes. Only
      figures from the report; "not measured" stays "not measured".
- [x] `scripts/offsite/prospects.mjs`: for a site, list licensed contractors of the
      right classification (C-39 roofing for Merced, C-20 HVAC for Hanford) in the
      site's cities from the CSLB public licence search, keeping those with an active
      licence and no disciplinary flags. Output to the vault only.
- [x] `scripts/offsite-brief.mjs --prospects <slug>`: writes
      `Reports/Lead Sites Prospects <site> <date>.md` (ranked list + the pitch).

Phase C: monthly link brief

- [x] `scripts/offsite/brief.md`: the research prompt. Find link opportunities that
      do not depend on a contractor listing: local resource and "home help" pages, city and
      county pages that link to homeowner guides, local news and community sites,
      sponsorships and memberships in the owner's own company name, journalist
      requests. For each: the page, why it fits, what to offer (usually one of the
      site's guides), and a drafted message. Exclude any directory that lists
      contractors.
- [x] `scripts/offsite-brief.mjs`: monthly entry. Per live site: run the agent with
      web tools, keep at most five opportunities not offered before (history kept in
      `~/.lead-sites/offsite-state.json`), write `Reports/Lead Sites Off-site <date>.md`,
      push the link. `--dry-run` prints and writes nothing.
- [x] `scripts/offsite/install.sh`: launchd `com.ias.lead-sites-offsite`, first Monday
      of the month 08:00, from the clone. Idempotent, `--uninstall`.

Phase D: partner kit (built now, switched on later)

- [x] `scripts/report/sites.mjs` + test: optional `partner` block per site
      (`name`, `licenseNumber`, `classification`, `profileUrl`, `reviewUrl`). `null`
      today for every site.
- [x] `scripts/offsite/kit.mjs` + test: pure `renderKit(site)` → Markdown for the
      contractor: Business Profile checklist for their own profile, the citation
      list in priority order with their exact name, address and phone to paste, and a
      review-request text and email for their completed jobs. Refuses to render
      without a partner block.
- [x] Documented step for signing day: show the contractor's licence number on the
      site (California requires the number in a contractor's advertising). Not built
      until there is a partner to show.

Phase E: docs

- [x] `AGENTS.md`: commands, the "no listings in the site's name" rule and why.
- [x] `IMPLEMENTATION.md`: session log row.
- [x] Obsidian vault wiki: page for the off-site work, linked from the report page.

## Acceptance criteria

- [ ] `npm test`, `npm run lint` and `npm run build` pass; no site output changes.
- [ ] `--prospects merced` writes a vault note with licensed C-39 contractors and
      the pitch; every figure in the pitch matches that week's report.
- [ ] A monthly dry run prints at most five opportunities per site, each with a
      drafted message, and none is a contractor directory.
- [ ] `renderKit` throws without a partner and renders a complete kit with a sample
      partner in tests.
- [ ] No script sends an email, submits a form or creates a listing.

## Out of scope

- Creating or verifying a Business Profile, a Bing Places listing or any directory
  listing in the site's name. The in-progress ones are an owner decision (below).
- Getting or writing reviews for the site.
- Sending outreach automatically, or buying links.
- Contracts, pricing and collecting rent from a contractor.
- Tracking rankings in the map pack.
- Spanish-language pages and Merced call tracking (earlier open items).

## Decisions

- **No repositioning** (owner, 2026-12-11: "No, we will not reposition as a referral
  service."). The sites keep their current copy and claims. Phase A is dropped.
- **Citations and review requests wait for a contractor and go in the contractor's
  name.** The kit refuses to render without a partner.
- **Google Business Profile is excluded** (owner, 2026-12-11: "For now, let's just
  exclude the business profile (Google Business Profile)."). The partner kit has no
  section for it, and the Merced listings already in progress are left untouched.
- **Prospects come from web research and are not verified by code.** The CSLB licence
  page redirects scripted requests to its search form, so the note tells the owner
  to check each licence by hand. The planned `prospects.mjs` became a prompt
  (`scripts/offsite/prospects.md`) plus `renderProspects` in `brief.mjs`.
- **The monthly job runs on the 1st at 08:00**, not the first Monday: launchd has no
  "first Monday" rule and the day does not matter for a monthly note.
- **Monthly, not weekly, for links.** Five good opportunities a month is more than
  one person will act on; weekly would be noise.
- **Prospect data stays in the vault.** Names and phone numbers of local businesses
  are working data, not source code.

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| The sites' licensing claims draw a CSLB complaint or a platform action | Owner-accepted | Recorded here; signing a licensed contractor and showing their licence number is what resolves it |
| A Business Profile already exists and gets suspended | Unknown | Owner checks its state; do not add to it until the decision above is made |
| Link research returns weak or spammy targets | Medium | Five-item cap, exclusion rules in the prompt, owner sends nothing unread |
| No contractor signs, so the partner kit is never used | Medium | Kit is small pure code; the prospect list and pitch exist to prevent this |
| CSLB lookup changes or blocks automated reads | Low | The prospect list is a convenience; the public site can be searched by hand |

Complexity: small to medium. Phases B to D are small scripts
with pure cores; the research quality in Phase C is the main unknown.

## Handoff

### 2026-12-13 — Claude Code (install)

- Completed: #19 and #17 merged by the owner. Ran `scripts/offsite/install.sh` from
  `~/.lead-sites/repo`: launchd job `com.ias.lead-sites-offsite` is loaded (1st of the
  month, 08:00). Vault page `Lead Sites Off-site Brief` written, with index and log.
- Validation: `launchctl list` shows the job with exit status 0. No scheduled run yet;
  the first is 2027-01-01.
- Skipped: A real (non-dry) run. `--prospects hanford-hvac`.
- Surprises or risks: None new. The first brief may repeat the trial's pages.
- Next step: Read the first brief on 2027-01-01. Fix the Merced climate-zone FAQ
  through a content pull request.

### 2026-12-12 — Claude Code (build session)

- Completed: `scripts/offsite-brief.mjs` with `scripts/offsite/` (link brief, prospect
  list with pitch, partner kit, two research prompts, installer), site facts for it,
  `AGENTS.md`, session log, a dated note in `ROADMAP.md`. Fixed
  `scripts/content/exec.mjs`: the headless agent listed web tools but was never
  granted them, so every search was refused.
- Validation: `npm test` 114 passed. Lint clean. `--kit merced` refuses (no partner).
  Dry run of the link brief on live research: 2 opportunities for Merced, 5 for
  Hanford HVAC, each with a drafted message, none a contractor directory in the
  excluded list (two are chamber member directories). Dry run of `--prospects merced`:
  12 roofing contractors, 4 without a published licence number; pitch figures taken
  from that run's report. Both outputs saved to the vault as "(trial run)" notes.
- Skipped: A real (non-dry) run, so no history file exists yet and the first
  scheduled brief may repeat the trial's pages. `scripts/offsite/install.sh` (needs
  this on `main`). `--prospects hanford-hvac`. The ROADMAP's placeholder licence
  number was left as written.
- Surprises or risks:
  - The web-permission bug means the content pipeline's writer and reviewer worked
    from the sites' own files only for #15 and #16. From the next run they can read
    sources, which should improve drafts and will lengthen runs.
  - The link research flagged an error in a live Merced post: its FAQ puts Merced
    County in Title 24 climate zones 2, 9 and 10; most of the county is zone 12.
    Not fixed here.
  - Chamber directories are paid memberships; the brief says so where it could tell.
- Next step: Owner merges the pull request, then run `scripts/offsite/install.sh`.
  Fix the climate-zone FAQ through a content pull request.

### 2026-12-11 — Claude Code (plan amended)

- Completed: Owner declined repositioning. Phase A (copy changes) removed; the plan
  now changes no site copy. Goal, constraints, acceptance and risks updated to match.
- Validation: Not run. No code written.
- Skipped: Nothing.
- Surprises or risks: None new.
- Next step: As in the planning entry below, minus Phase A.

### 2026-12-11 — Claude Code (planning session)

- Completed: Plan written. Read `PRODUCT.md`, `ROADMAP.md`, the site copy's licence
  claims and the earlier plan's pending owner steps. Checked Google's Business
  Profile eligibility guidelines and California B&P Code §7027.1 against their
  primary sources.
- Validation: Not run. No code written.
- Skipped: Checking whether a Business Profile or other listing for either site
  already exists; that needs the owner's accounts. Hanford HVAC's copy was not read
  line by line for the same claims.
- Surprises or risks: The step as first sketched ("Business Profile, citations,
  reviews") cannot be done for the sites themselves. The plan moves that work to a
  future contractor partner and puts honest copy first.
- Next step: Owner decides the remaining proposed decision and the open one. Then
  start Phase B with `scripts/offsite/pitch.test.mjs`.
