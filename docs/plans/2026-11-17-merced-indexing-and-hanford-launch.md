# Plan: Merced indexing recovery + Hanford HVAC launch

- Status: in-progress
- Owner: Isaac Salinas
- Created: 2026-11-17
- Updated: 2026-12-07

## Goal

1. Get all 23 Merced pages indexed (today only the homepage is) and stop Google from
   surfacing the `merced-roofing-pros.vercel.app` duplicate.
2. Launch Hanford HVAC as a second Vercel project from this repo (Tasks 22–23 of
   `docs/superpowers/plans/2026-07-14-multi-site-monorepo-hanford-hvac.md`).
3. Reach a state where Merced lead flow is measurable, so the site can be rented to
   a roofer in December 2026.

## Constraints

- Merced production must stay unchanged in content; only infra/SEO fixes.
- One repo, one Vercel project per site (decided 2026-07-14, see spec).
- No fabricated schema (ratings, reviews). Real data only.
- Follow DESIGN.md for any UI change.

## File-level tasks

- [x] `config/sites/hanford-hvac/DESIGN.md`: Hanford design system ("Pool at Dusk"), spec format. Root DESIGN.md stays Merced.
- [x] `lib/siteConfig.types.ts` + `lib/config.data.ts` + `config/sites/hanford-hvac/site.ts`: replace unused `colors`/`fonts` with `theme` (palette, radius, display scale, eyebrow style, hero variant, serviceNumerals).
- [x] `config/sites/{merced,hanford-hvac}/fonts.ts` + `lib/fonts.ts` + `app/layout.tsx`: per-site next/font loaders exposed as `--font-display/--font-body/--font-mono`; theme → CSS vars on `<html>`.
- [x] `app/globals.css` + components: read `--font-body/--font-display`, `rgba(var(--on-dark-rgb),a)`, `--accent-on-dark`, `--display-xl/lg`, eyebrow vars; `.on-dark` sections; hero `light-panel` variant; `LeadForm onDark`; numerals gated; Tailwind `orange-*` → `accent` tokens.

- [x] `next.config.mjs`: 301 `*.vercel.app` → `SITE_DOMAIN` (default mercedroofingpro.com), production only.
- [x] `AGENTS.md`, `CLAUDE.md`, `.codex/config.toml`, `docs/plans/0000-template.md`: commit cross-agent memory structure.
- [ ] `config/sites/hanford-hvac/site.ts`: replace `TODO(owner-input)` domain/phone/email/googleVerification once owner supplies them.
- [x] `AGENTS.md`: add Hanford Vercel project to Deploy Configuration.
- [x] `IMPLEMENTATION.md`: session log row + Phase 8 Hanford note.

## Owner (manual) steps

- [x] Search Console "Request indexing": all 15 done. 11 on 2026-11-17 (/services, 6 service pages, /locations, merced, atwater, los-banos); the last 4 (/locations/livingston, /locations/winton, /locations/chowchilla, /blog) on 2026-11-18 late evening after the daily quota reset. Each returned "Indexing requested". Recheck GSC Pages report ~2026-12-02. (Indexing API disabled in GCP project 760086864657.)
- [ ] Confirm Google Business Profile phone verification completed (business.google.com).
- [ ] Enter Bing Places postcard PIN if the postcard arrived.
- [ ] Fix Foursquare listing: remove street address (SAB).
- [x] Buy Hanford domain: hanfordhvac.com, bought on Vercel 2026-12-07 (auto-renew on).
- [x] Hanford phone: Twilio (559) 796-1710, bought 2026-12-07, forwards to owner cell (Google Voice refused a second number on the same phone).
- [x] Hanford lead email: hanfordhvacpros@gmail.com (set 2026-12-08).
- [x] Hanford public URL: https://hanford-hvac-pros.vercel.app (the project's main alias is exempt from Vercel Authentication; the team-suffixed URL is still gated, which is fine). Owner turned Authentication off on the Merced project by mistake; harmless.
- [x] RESEND_API_KEY + LEAD_EMAIL on hanford-hvac-pros (set 2026-12-08, sender apexvalleyleads.com).
- [x] Add call tracking so phone leads are counted. Hanford: Twilio call logs cover this; Merced: Twilio (209) 721-6269 since 2026-12-13.

## Acceptance criteria

- [x] `curl -I https://merced-roofing-pros.vercel.app/` returns 308 → mercedroofingpro.com (verified 2026-11-17).
- [ ] GSC shows ≥ 15 indexed pages for mercedroofingpro.com within 3 weeks.
- [x] Hanford Vercel project builds with `NEXT_PUBLIC_SITE=hanford-hvac` (deployment READY 2026-11-17; URL behind Vercel Authentication until disabled).
- [x] Hanford custom domain live, GSC verified, sitemap submitted, test lead email received (owner confirmed 2026-12-08).

## Out of scope

- Sites 3–6 (Madera Plumbing, Tulare Tree, Madera Fence, Hanford Welding).
- Repo/folder rename (do after Hanford launch).
- Rate limiting on /api/lead, OG images, aggregateRating schema.

## Decisions

- 2026-11-17: Keep Hanford in this repo (config-per-site, project-per-site). Rename repo later.
- 2026-11-17: Monetization order: rent to one roofer (flat monthly) → pay-per-lead once call tracking exists → sell only if exiting niche.
- 2026-11-17: vercel.app redirect lives in `next.config.mjs` (not Vercel dashboard) so every site project inherits it via `SITE_DOMAIN`.

## Handoff

### 2026-12-13 — Claude Code (Merced call tracking: new Twilio number)

- Completed: Owner dropped the port (entry below) and chose a new number instead.
  Bought Twilio (209) 721-6269 (Merced, CA), named "Merced Roofing Pros", voice URL
  `https://mercedroofingpro.com/api/voice` (POST). Replaced (209) 259-0978 with it in
  `lib/config.data.ts`, `lib/servicePages.data.ts` and the ROADMAP's NAP line. Set
  `twilioNumber` for Merced in `scripts/report/sites.mjs`, so the weekly report counts
  its calls and the watchdog checks the line.
- Validation: see the pull request for test, lint and build results and the live check.
- Skipped: No fallback URL on the number (Hanford's is a Studio flow built for
  Hanford). SMS stays off until A2P 10DLC is registered.
- Surprises or risks: Listings already submitted with (209) 259-0978 now disagree with
  the site; the owner needs to update each one. The old Google Voice number still
  rings, and calls to it are not counted.
- Next step: Owner places a test call (press 1 to connect; let one go to voicemail)
  and updates the listings.

### 2026-12-13 — Claude Code (Merced call tracking: port started)

- Completed: Owner chose to port Merced's (209) 259-0978 to Twilio so the number on the
  site and listings stays the same. Twilio's portability check says the number is
  portable and needs the losing carrier's account number and PIN. Set
  `TWILIO_AUTH_TOKEN` and `CALL_FORWARD_TO` (same forwarding phone as Hanford) on the
  merced-roofing-pros Vercel project and redeployed, so `/api/voice` is live there.
- Validation: unsigned form POST to https://mercedroofingpro.com/api/voice returns 403
  (was 404). Watchdog dry run for Merced: all checks ok.
- Skipped, on purpose until the port completes: `twilioNumber` for Merced in
  `scripts/report/sites.mjs`. Set early, the report would show 0 calls instead of
  "not measured" and the watchdog would alert that the number is not on Twilio.
- Surprises or risks: A ported number arrives in Twilio with no voice URL, so calls
  fail until it is pointed at the site; do that the day the port completes. An empty
  POST to `/api/voice` returns 500 on both sites (Twilio never sends one).
- Next step: Owner unlocks the number at its current carrier and submits the port
  request in the Twilio console. On the port date: set the number's voice URL to
  `https://mercedroofingpro.com/api/voice` (POST), place a test call, then set
  `twilioNumber: "+12092590978"` for Merced and tick the call-tracking item above.

### 2026-12-08 (reviews removed) — Claude Code

- Completed: homepage reviews section removed from both sites at the owner's request (rating 4.9, counts 87/64 and three testimonials per site were placeholders). Removed the section and its GoogleG/Star helpers in `app/page.tsx`, the "Reviews" header nav link, the config fields in both site configs, and the `Testimonial` type. Root DESIGN.md keeps the spec with a note.
- Validation: tsc, lint, vitest 17/17, both site builds; live check of both home pages.
- Skipped: nothing replaces the section; calculator now runs straight into FAQ.
- Next step: bring reviews back only with real Google reviews; remaining owner items (GBP, Bing PIN, Foursquare, Merced call tracking).

### 2026-12-08 — Claude Code (Hanford lead email)

- Completed: `LEAD_EMAIL=hanfordhvacpros@gmail.com` and a working `RESEND_API_KEY` set on hanford-hvac-pros; site `email` placeholder replaced; `/api/lead` now logs the Resend error when a send fails (both sites).
- Validation: tsc, lint, vitest 17/17, Hanford build. Key probed against Resend before saving. Live POST to https://hanfordhvac.com/api/lead returned 200 `{"ok":true}`.
- Skipped: owner confirmation that the test lead reached the Gmail inbox; owner test calls through the whisper/voicemail flow; voicemail email check.
- Surprises or risks: two earlier key values were rejected by Resend ("API key is invalid"); the route used to return a bare 500 with no log, which hid this. `vercel env add` has no prompt in a non-interactive shell; pipe the value on stdin.
- Pending owner: confirm test email arrived (check spam); two test calls; older items (GBP, Bing PIN, Foursquare, reviews section).
- Owner confirmed the test lead arrived in the Hanford Gmail (2026-12-08).
- Owner confirmed both test calls (accept with 1, and voicemail) and the voicemail email (2026-12-08). The DialBridged voicemail logic is now proven on a real call.
- Next step: request indexing for key Hanford URLs in GSC once the sitemap is processed; remaining owner items (GBP, Bing PIN, Foursquare, reviews section, Merced call tracking).

### 2026-12-07 (Hanford call whisper + voicemail) — Claude Code

- Completed: `/api/voice` Twilio webhook (`app/api/voice/route.ts`, logic in `lib/voice.ts`). Rings the owner 20s, whisper "<site name> lead. Press 1 to connect.", bridges on 1, otherwise voicemail greeting + up to 120s recording, then emails a link via Resend. Twilio signature checked on every request. `TWILIO_AUTH_TOKEN` and `CALL_FORWARD_TO` set (sensitive, production) on hanford-hvac-pros. Number's voice URL now https://hanfordhvac.com/api/voice; the Studio flow stays as the fallback URL (plain forward) if the site is unreachable.
- Validation: tsc, lint, vitest 17/17, both site builds. Live: unsigned POST 403; signed requests return the expected TwiML for every step; Merced returns 404 (not configured). Owner confirmed the plain forward rang before this change.
- Skipped: real call through the new flow (owner to test: accept with 1, and let one go to voicemail). Voicemail EMAIL cannot send until RESEND_API_KEY and LEAD_EMAIL exist on hanford-hvac-pros; recordings are kept in Twilio (Console -> Monitor -> Logs -> Call recordings) meanwhile.
- Surprises or risks: voicemail-vs-connected is decided by Twilio's `DialBridged` field, falling back to `DialCallStatus`; unproven until a real unanswered call. The SMS auto-reply in `/api/lead` still stays off because TWILIO_ACCOUNT_SID and TWILIO_FROM_NUMBER are not set; do not add them before A2P 10DLC registration.
- Pending owner: test calls; Hanford Gmail for LEAD_EMAIL; RESEND_API_KEY on hanford-hvac-pros.
- Next step: after owner test calls, fix anything they report; then lead inbox + Resend key, Hanford test lead, voicemail email check.

### 2026-12-07 (Hanford phone) — Claude Code

- Completed: Twilio account upgraded + Trust Hub profile approved by owner. Bought (559) 796-1710 (Hanford rate center, PNb49d61f4f64adb02d11b29c9d7d309a9). Studio flow FW4b4a5289acef9c59b86d6be65c460265 ("Hanford HVAC forward") rings the owner's cell for 30s with the caller's number as caller ID; the number's voice webhook points at it. Placeholder phone replaced in `config/sites/hanford-hvac/site.ts` and `services.ts`.
- Validation: Twilio API read-back shows the number in-use with voice -> flow. tsc, lint, vitest, Hanford build.
- Skipped: live test call (owner to dial the number). SMS auto-reply stays off: TWILIO_* env vars are NOT set on Vercel, and a local number needs A2P 10DLC registration before it may text. No voicemail or call whisper on the flow yet.
- Surprises or risks: Google Voice allows one Voice number per real phone number, so a second Voice line was not possible. Twilio credentials live only in `~/.twilio-hanford.env` on the owner's machine (not in the repo, not on Vercel).
- Pending owner: Hanford Gmail for LEAD_EMAIL; RESEND_API_KEY on hanford-hvac-pros.
- Next step: owner calls (559) 796-1710 to confirm it rings; then lead inbox + Resend key, Hanford test lead, replace placeholder `email` in site.ts.

### 2026-12-07 (night) — Claude Code (Hanford GSC)

- Completed: `sc-domain:hanfordhvac.com` added to Search Console, verified by owner via DNS TXT on Vercel DNS; sitemap https://hanfordhvac.com/sitemap.xml submitted (pending processing). Hanford `googleVerification` set to "" and layout omits the meta tag when empty (the live site was rendering the TODO placeholder).
- Validation: tsc, lint, vitest, Hanford build; live check in session reply.
- Pending owner: RESEND_API_KEY on hanford-hvac-pros; Hanford Gmail + Google Voice number.
- Next step: with those, set LEAD_EMAIL, replace placeholder phone/email in site.ts, send a Hanford test lead; then request indexing for key Hanford URLs.

### 2026-12-07 (evening) — Claude Code (shared sender live)

- Completed: Resend DNS (DKIM, 2 SPF CNAMEs, DMARC) added to apexvalleyleads.com on Vercel DNS; owner verified the domain in Resend. `LEAD_FROM_EMAIL=leads@apexvalleyleads.com` set on merced-roofing-pros and hanford-hvac-pros (production); both redeployed.
- Validation: POST to https://mercedroofingpro.com/api/lead returned 200 `{"ok":true}` (Resend accepted the send). Owner confirmed the test email arrived (2026-12-07).
- Surprises or risks: mercedroofingpro.com has NO Resend DNS records (no DKIM/SPF/DMARC on Vercel DNS). They were most likely lost at the 2026-05-16 nameserver move from Hostinger to Vercel, so Merced lead emails may have been failing since then. Owner saw the Merced domain as offline in Resend. No longer matters for sending now that the shared sender is used.
- Pending owner: RESEND_API_KEY on hanford-hvac-pros; Hanford Gmail + Google Voice number.
- Next step: Hanford key, LEAD_EMAIL, phone, test lead; then GSC for hanfordhvac.com.

### 2026-12-07 (later) — Claude Code (shared lead sender)

- Decision: lead emails for every site will send from one neutral domain, apexvalleyleads.com (owner bought it on Vercel 2026-12-07), so contractors never see another site's domain. Chosen over verifying each site domain in Resend (free plan = one domain).
- Completed: `app/api/lead/route.ts` reads `LEAD_FROM_EMAIL` for the sender address; unset falls back to `noreply@<site domain>`, so nothing changes in production until the env is set.
- Validation: tsc, lint, vitest 8/8, Merced build.
- Skipped / pending owner: add apexvalleyleads.com in Resend and paste DNS records; new Hanford Gmail + Google Voice number; RESEND_API_KEY on hanford-hvac-pros.
- Next step: add Resend DNS records on Vercel DNS, wait for verification, set `LEAD_FROM_EMAIL=leads@apexvalleyleads.com` on BOTH projects (CLI, production), redeploy, send a test lead on each site.

### 2026-12-07 — Claude Code (Hanford domain connected)

- Completed: owner bought hanfordhvac.com on Vercel (Vercel nameservers, no DNS work). Attached hanfordhvac.com to hanford-hvac-pros as the production domain, www.hanfordhvac.com 308 → apex. `SITE_DOMAIN=hanfordhvac.com` set on the project (production). `config/sites/hanford-hvac/site.ts` domain → hanfordhvac.com; placeholder email moved to the owned domain (still TODO owner-input, no mailbox exists).
- Validation: tsc, lint, vitest 8/8, Hanford build with the new domain; live checks recorded in the session reply.
- Skipped: phone, lead email, RESEND_API_KEY/LEAD_EMAIL, GSC verification + sitemap (need owner inputs / next step).
- Surprises or risks: the Vercel MCP connector cannot write production env vars (403); use `vercel env add <KEY> production --project hanford-hvac-pros` with the value on stdin. Decision: domain is hanfordhvac.com (exact match), not the earlier placeholder hanfordhvacpros.com, which is unregistered.
- Next step: add hanfordhvac.com to Search Console, set `googleVerification`, submit sitemap; then owner phone + lead email + Resend env, test lead.

### 2026-11-29 — Claude Code (fake review tile removed)

- Completed: removed the "4.9 Stars / N Google reviews" tile from both trust bars (Merced and Hanford); neither figure was backed by a real Google Business Profile. Trust bars now show 4 items. Dropped the orphaned star icon in app/page.tsx so the icon-by-position mapping stays aligned.
- Validation: tsc, lint, vitest 8/8 (run from a fresh clone; the local checkout was unreadable due to a macOS folder-permission block).
- Skipped: the home-page reviews section still shows `reviewsRating` 4.9 and `reviewsCount` 87 (Merced) / 4.9 (Hanford) plus placeholder testimonials. Same problem, out of this request's scope; owner should replace with real GBP data or hide the section before pitching.
- Next step: unchanged (owner inputs for Hanford; ~2026-12-02 GSC Pages re-pull).

### 2026-11-23 — Claude Code (cross-links + trust bar)

- Completed: service pages now link each city pill to its /locations/<slug> page (both sites; pills come from the `cities` list so every city page gets a link from all 6 Merced service pages). Trust bar icon tiles are behind `theme.trustBarIcons`; Hanford sets it false per its DESIGN.md "no icons in tiles". Hanford blog hub already had 4 posts, so no posts were written.
- Validation: tsc, lint, vitest 8/8, both builds; curl confirms 6 city links on /services/roof-repair; Hanford trust bar checked at 390px.
- Skipped: nothing in scope. Noted but untouched: both sites' trust bars show a review count ("87 Google reviews" / "64 Google reviews") that is not backed by a real GBP figure; owner should confirm or replace before renting the site.
- Next step: owner inputs (Hanford domain/phone/email), then Task 23 steps 3–6; ~2026-12-02 GSC Pages re-pull.

### 2026-11-18 (housekeeping) — Claude Code

- Completed: GitHub repo renamed merced-roofing-pros → local-lead-sites (`gh repo rename`; old URL redirects; origin remote updated). Removed the 8 stale worktrees under .claude/worktrees/ and their branches; every commit on them was already on main. CLAUDE.md collapsed to `@AGENTS.md` + Session Workflow; Design System rules moved into AGENTS.md so both agents read them.
- Validation: both Vercel projects READY before the push; this commit's push is the test that the Git integration followed the rename (see next entry or deployment list).
- Skipped: local folder rename (/Users/ias/Documents/Roofing_Company → local-lead-sites) because the live session's cwd and Claude project memory path point at it; owner runs `mv` after closing sessions, then `cd` and `vercel link` is unaffected (links by project ID). Branch `worktree-seo-blueprint` kept: 8 old commits (May pSEO/blog/Twilio) not literally on main, left for owner review.
- Surprises or risks: seo-blueprint worktree held an untracked, never-committed GitHub Action `pseo-weekly.yml` (weekly Claude-API city-content regeneration via scripts/generate-content.mjs, which exists on main). Backed up outside the repo; not committed because it needs an ANTHROPIC_API_KEY secret and an owner decision.
- Next step: unchanged — owner inputs for Hanford, then Task 23 steps 3–6.

### 2026-11-18 (later) — Claude Code (Hanford design completion + phone QA)

- Completed: alert strip (pages.home.alertStrip + theme.colors.heat/heatInk), services[].responseFact on cards, calculator figure in --font-mono with theme.colors.figureOnDark (64f720a). Phone-width QA at 390px via playwright-cli on /, /services/ac-repair, /locations/lemoore, /blog: no horizontal overflow, header fits, form panel stacks first. Fixed deep-teal-on-dark accents on the blog hub hero, category pills, post meta separators; gated services-hub numerals (aa19f02).
- Validation: tsc, lint, vitest 8/8, both builds; Merced pixel deltas unchanged from the earlier accepted baseline (355 px home, 1,752 px blog = antialiasing + orange→ember link fix).
- Skipped: repo/folder rename and worktree pruning (need owner OK; worktree removal is destructive). CLAUDE.md still duplicates AGENTS.md content.
- Surprises or risks: a plain `npm run build` (e.g. gstack-checks) overwrites .next with the Merced build; always rebuild with NEXT_PUBLIC_SITE before `next start` for Hanford QA. Server components read NEXT_PUBLIC_SITE at runtime while client bundles inline it at build, so a mismatched env at `next start` renders a mixed site locally (not a Vercel concern).
- Next step: owner inputs (domain/phone/email, Resend env, GBP, call tracking); then Task 23 steps 3–6.

### 2026-11-18 — Claude Code (Hanford design)

- Completed: /design-consultation for Hanford → "Pool at Dusk" (light ice ground, pool-dark form panel, Archivo 700 sentence case + Source Sans 3 + JetBrains Mono, mint CTA on dark / deep teal on light, amber only on heat strip). Per-site DESIGN.md written; CLAUDE.md design rule now points to the active site's file. Theme tokens wired end to end; Hanford renders in the new system on home, service and city pages.
- Validation: tsc, lint, build (both sites), vitest 8/8. Merced screenshots byte-identical on / and /services/roof-repair; /blog and /locations/atwater differ only by link color (Tailwind orange-500 → ember token, a DESIGN.md compliance fix). gstack-design-md check: spec.
- Skipped: AI mockups (no image API key; HTML preview used instead). Codex outside voice (CLI too old for configured model). Heat-wave strip, service-card "response fact" line, and JetBrains Mono in the calculator are in DESIGN.md but not yet built (calculator still uses display font for the figure).
- Surprises or risks: next/font/google build flake (vercel/next.js#99114) hit locally once and then failed the Merced Vercel deploy of 7b98b2c. Fixed by self-hosting all five families via next/font/local (`config/sites/*/fonts/*.woff2`, latin variable subsets, OFL). DM Sans downloaded WITHOUT the opsz axis to match what next/font/google had been serving. Builds no longer touch the network. Merced screenshots now differ from baseline only by sub-pixel text antialiasing (355 px / 1.2M on home).
- Next step: push → Vercel deploys both projects; visually QA hanford-hvac-pros.vercel.app on a phone; then build the heat strip + response-fact card line + mono calculator figure; then owner inputs.

### 2026-11-17 (later) — Claude Code

- Completed: pushed a650840 + e85354b to main; Merced redeployed (200 on /, /services/roof-repair, hours still 7am–8pm); `merced-roofing-pros.vercel.app/*` now 308 → mercedroofingpro.com; `SITE_DOMAIN` set on Merced project; Vercel project `hanford-hvac-pros` created, git-linked to this repo, env `NEXT_PUBLIC_SITE=hanford-hvac`, first production deployment READY.
- Validation: tsc, lint, build (both sites), vitest 8/8; live curl checks above.
- Skipped: disabling Vercel Authentication on hanford-hvac-pros (permission denied to agent); Hanford RESEND/LEAD_EMAIL/SITE_DOMAIN (need owner inputs); Indexing API (disabled in GCP).
- Surprises or risks: `create_git_project` reuses the existing project for a repo; use `create_project` with `gitRepository` for a second project on the same repo. Redirect now requires SITE_DOMAIN to be set, so every new site project must set it when its domain goes live.
- Next step: owner completes the manual list (GSC request indexing, GBP check, Hanford domain/phone/email), then fill `config/sites/hanford-hvac/site.ts` owner inputs and run Task 23 steps 3–6.

### 2026-11-17 — Claude Code

- Completed: GSC diagnosis (1/23 pages indexed; vercel.app duplicate took ~1,150 impressions Jun–Oct); sitemap resubmitted to GSC; vercel.app 301 redirect added; both site builds + tests + tsc green.
- Validation: `NEXT_PUBLIC_SITE=merced npm run build`, `NEXT_PUBLIC_SITE=hanford-hvac npm run build`, `npm test` (8 passed), `tsc --noEmit` all green locally.
- Skipped: Indexing API batch (API disabled in GCP project). Hanford owner inputs not yet supplied.
- Surprises or risks: GSC sitemap had not been re-fetched since 2026-05-30. The redirect is gated on `VERCEL_ENV=production` so previews keep working.
- Next step: push to main, verify the 301 on production, then create the Hanford Vercel project with `NEXT_PUBLIC_SITE=hanford-hvac`.
