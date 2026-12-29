# Plan: Live report page (search, calls and form leads on one page)

- Status: live (2026-12-28); follow-up PR open for call list and caller ID
- Owner: Claude Code
- Created: 2026-12-28
- Updated: 2026-12-28

Supersedes the Mac report job in `2026-12-10-weekly-scorecard-report.md`.

## Goal

One private web page, `https://mercedroofingpro.com/report`, shows every lead site's
Search Console numbers, phone calls, form leads and search opportunities, computed when
the page is opened. It replaces the Monday report job on the Mac, which stopped
producing reports on 2026-12-21 (runs hung with no timeout, and the Google login
expired after 7 days).

## Constraints

- No secret in the repo. Keys live as sensitive production settings on the
  `merced-roofing-pros` Vercel project only.
- The page is private: HTTP Basic auth, `noindex`, disallowed in robots.txt, absent from
  the sitemap. On a project without `REPORT_PASSWORD` the route answers 404, so the
  Hanford sites never expose it.
- Read-only. The page never sends email, places calls, or changes Search Console,
  Twilio or Resend.
- Every outbound request has a timeout. One failed source shows "not available" in its
  own cell; the rest of the page still renders.
- Google access uses a service account, which does not expire. No OAuth refresh token.
- Reuse the analysis already tested in `scripts/report/` (`analyze.mjs`, `leads.mjs`,
  `sites.mjs`, `fetchSiteData` in `gsc.mjs`). Do not fork that logic.
- No new npm dependency. The service-account token is signed with `node:crypto`.
- Next.js 14 App Router, existing styles and fonts.

## File-level tasks

- [x] `lib/report/googleToken.ts` (+ test): build and sign the service-account JWT
      (scope `webmasters.readonly`), exchange it for an access token, 10 s timeout.
- [x] `lib/report/data.ts` (+ test): assemble the report object for all sites from
      `REPORT_SITES`: scorecard, form leads, calls, opportunities. Each source wrapped so
      a failure becomes `{ error }` for that site or column. Cached for 15 minutes.
- [x] `lib/report/indexing.ts` (+ test): "pages in Google: X of Y" from the URL
      Inspection API for each sitemap page, cached for 24 hours (quota: 2,000 a day).
- [x] `scripts/report/gsc.mjs`, `scripts/report/leads.mjs`: add `AbortSignal.timeout`
      to every fetch. `accessToken()` uses a service-account file at
      `~/.lead-sites/gsc-service-account.json` when present, so the watchdog and the
      content pipeline also stop depending on the 7-day login.
- [x] `middleware.ts`: matcher `/report/:path*` and `/api/report/:path*`. 404 when
      `REPORT_PASSWORD` is unset; otherwise require Basic auth, compared in constant time.
- [x] `app/report/page.tsx`: the page. Scorecard per site with change against the
      previous 28 days, then per site: searches close to page one, buried searches,
      searches split across pages, pages losing impressions, pages with no impressions.
      Shows the period and when the data was fetched. `robots: noindex`.
- [x] `app/robots.ts`: add `/report` to `disallow`.
- [x] `app/api/report/push/route.ts` + schedule in `vercel.json`: Monday 07:00 Pacific,
      one ntfy push with the headline numbers and a link to the page. Requires the
      schedule's secret header; 404 without `NTFY_TOPIC`. Check current Vercel docs for
      `schedules` versus `crons` before writing it.
- [x] `scripts/watchdog.mjs`: drop the "Weekly report job" check; add a check that
      `/report` answers 401 without a password (present and locked).
- [x] `scripts/content-pipeline.mjs`: unchanged call to `weekly-report.mjs --json`;
      confirm it works with the service account.
- [x] Vercel settings on `merced-roofing-pros` (production, sensitive):
      `GSC_SERVICE_ACCOUNT_JSON`, `RESEND_REPORT_API_KEY`, `TWILIO_ACCOUNT_SID`,
      `REPORT_PASSWORD`, `NTFY_TOPIC`, `CRON_SECRET`. `TWILIO_AUTH_TOKEN` is already there.
- [ ] After the page is verified live: `scripts/report/install.sh --uninstall` on the
      Mac, and update the vault pages (Weekly Report, Watchdog, index, log).

## Acceptance criteria

- [ ] `npm test`, `npm run lint` and `npm run build` pass.
- [ ] `/report` without a password answers 401 on mercedroofingpro.com and 404 on
      hanfordhvac.com.
- [ ] With the password, the page shows clicks, impressions, CTR, position, form leads
      and calls for Merced and Hanford HVAC, and the numbers match
      `node scripts/weekly-report.mjs --dry-run` run the same day.
- [ ] With one key removed in a preview deployment, the page still renders and names
      the source that is unavailable.
- [ ] Page reads correctly at phone width in light and dark (playwright-cli screenshots).
- [ ] A manual call to the push route delivers one ntfy notification.
- [ ] `/report` is absent from `sitemap.xml` and disallowed in `robots.txt`.

## Out of scope

- OpenSEO or any third-party SEO tool.
- Timeouts and a hard run limit for the watchdog and content-pipeline jobs beyond the
  shared fetch code above. Separate small fix.
- History charts. The page compares two 28-day periods, as the report did.
- Google Business Profile, text messaging, the Claude artifact dashboard made on
  2026-12-14 (left as a snapshot; delete on request).

## Decisions

- One page on the Merced project instead of a fourth Vercel project: no new project to
  maintain, and the Twilio token is already there.
- Basic auth in middleware instead of a login form: no cookies or session code.
- Service account instead of publishing the OAuth app: no Google review, no expiry.
- The service-account signer lives at `scripts/report/serviceAccount.mjs`, not
  `lib/report/googleToken.ts`, so the Mac scripts and the page share one copy.
- The page's loaders and cache are in `lib/report/load.ts`; the push text in `lib/report/push.ts`.
- The schedule uses `crons` in `vercel.json` (Mondays 15:00 UTC = 07:00 PST, 08:00 PDT).
  Vercel now recommends Schedules for new work; `crons` still runs and is simpler here.
  The cron fires on all three projects; the two without `CRON_SECRET` answer 404.
- The watchdog check is driven by `reportPage: true` on the Merced entry in `sites.mjs`.
- 2026-12-28, later: Search Console rejects new service accounts ("email not found", a
  known Google bug). Owner chose to publish the Google OAuth app so the normal login
  stops expiring. The page signs in with `GSC_OAUTH_CLIENT_ID`, `GSC_OAUTH_CLIENT_SECRET`
  and `GSC_OAUTH_REFRESH_TOKEN`; `GSC_SERVICE_ACCOUNT_JSON` still wins when set. On the
  Mac the service-account file is used only when `GSC_SERVICE_ACCOUNT_FILE` names it.
  This supersedes the service-account constraint above.
- The vault note is retired. The page is the report; the Monday push links to it.

## Handoff

### 2026-12-28 — Claude Code (plan)

- Completed: Diagnosed the Monday job (hung runs since 2026-12-21, expired Google
  login). Wrote this plan. Nothing built.
- Validation: Not run.
- Skipped: Nothing yet.
- Surprises or risks: The owner must create the Google service account and add it to
  both Search Console properties before the page can show search numbers. Git commands
  in `~/Documents/lead-sites-wt` stall (iCloud); this branch lives in
  `~/Developer/lead-sites-report-page`.
- Next step: Owner approves the plan and supplies the service-account key file. Then
  start with `lib/report/googleToken.ts`, test first.

### 2026-12-28 — Claude Code (build)

- Completed: All code tasks above, on branch `report-page` in
  `~/Developer/lead-sites-report-page`. Nothing committed, pushed or deployed. No Vercel
  setting changed. The Mac report job is still installed.
- Validation: `npm test` 139 passed; `npm run lint` clean; `npm run build` ok. Local
  production run with the lead keys: `/report` 401 without or with a wrong password,
  200 with it; calls and form leads shown for both live sites; `/report` in robots.txt
  disallow and absent from the sitemap; push route 404 without the secret. Screenshots at
  390px and 1280px read correctly.
- Skipped: Search numbers, the pages-in-Google count and the push delivery are untested
  with real data: there is no service-account key yet. The "one key removed" and
  Hanford-404 checks wait for a deployment. No dark-theme check: the site has one theme.
- Surprises or risks: `npx tsc --noEmit` reports one error in `lib/content.test.ts`
  (line 79, iterator target) that predates this branch; the build does not type-check
  test files. The watchdog's hung run was waiting on Google: `accessToken()` had no
  timeout, now fixed. The four ntfy pushes in the Mac scripts still have none. Set the
  Vercel settings before merging, or the watchdog will report the report page as 404.
- Next step: Owner saves the key to `~/.lead-sites/gsc-service-account.json`, adds the
  account to both Search Console properties, and chooses a password. Then run
  `node scripts/weekly-report.mjs --dry-run` to prove the key works, set the six Vercel
  settings, open the PR, verify the preview, merge, verify live, uninstall the Mac job.

### 2026-12-28 — Claude Code (Google login and Vercel settings)

- Completed: Privacy page merged (#25) so the Google OAuth app could be published; owner
  published it and signed in again (new login carries no expiry field). Page and scripts
  switched to the OAuth login. Branch fast-forwarded to main. Set on `merced-roofing-pros`
  (production, sensitive): `RESEND_REPORT_API_KEY`, `TWILIO_ACCOUNT_SID`,
  `GSC_OAUTH_CLIENT_ID`, `GSC_OAUTH_CLIENT_SECRET`, `GSC_OAUTH_REFRESH_TOKEN`,
  `NTFY_TOPIC`, `CRON_SECRET`.
- Validation: `npm test` 142 passed; lint clean; build ok.
  `node scripts/weekly-report.mjs --dry-run` returns search numbers for both live sites.
- Skipped: `REPORT_PASSWORD` is not set (owner chooses it). Nothing committed or pushed.
  The page has not been run with real search data; that needs a deployment.
- Surprises or risks: An unused service-account key sits at
  `~/.lead-sites/gsc-service-account.json`; delete the key in Google Cloud if it stays
  unused. If the owner signs in to the connector again, the refresh token on Vercel keeps
  working unless Google revokes it; then update `GSC_OAUTH_REFRESH_TOKEN`.
- Next step: Owner sets `REPORT_PASSWORD` and approves the commit and PR. Then verify the
  preview, merge, verify `/report` live, uninstall the Mac report job, update the vault.

### 2026-12-28 — Claude Code (live, and call follow-up)

- Completed: #26 merged and deployed. Live checks: `/report` 401 without or with a wrong
  password, 404 on hanfordhvac.com, in robots.txt disallow, absent from the sitemap. Push
  route sent one test notification (`{"sent":true}`). Mac report job uninstalled. Owner
  opened the page and saw the call counts.
- Root cause of the hung jobs: since Node was upgraded by Homebrew on 2026-12-20, launchd
  jobs block forever opening `~/Documents/gsc_client_secrets.json` (macOS privacy
  protection; a process sample showed the main thread inside `open`). Copied the file to
  `~/.lead-sites/gsc_client_secrets.json`, exported `GSC_OAUTH_SECRETS_FILE` in
  `~/.lead-sites/watchdog-run.sh` and `content-run.sh`; the watchdog then completed a deep
  run (34 checks). This branch makes `gsc.mjs` prefer that copy, so reinstalling keeps it.
- Follow-up on branch `call-visibility`: the forwarded call now shows the tracking number
  as caller ID (owner's phone was sending unknown callers to voicemail: 6 of 9 Hanford
  calls were "answered" for exactly the 12 s whisper with no key press); the report page
  lists recent calls per site with caller, length and outcome; `AGENTS.md` updated.
- Validation: `npm test` 148 passed; lint clean; build ok; local run shows the Hanford
  call list from Twilio and "No calls yet" for Merced.
- Skipped: A real call through the new caller ID. Vault pages not yet updated. The four
  ntfy pushes in the Mac scripts still have no timeout. The content job has not run under
  launchd since the fix (next: Monday 07:30). Off-site job writes to the iCloud vault and
  may hit the same macOS block; untested.
- Surprises or risks: "Answered" is inferred from a forwarded leg longer than 15 s; a very
  short answered call reads as "Not picked up". Merced: 18 of 24 pages indexed.
- Next step: Owner merges the follow-up PR, saves both tracking numbers as contacts and
  places a test call to each. Then update the vault pages.
