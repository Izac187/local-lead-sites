
## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. The
skill has multi-step workflows, checklists, and quality gates that produce better
results than an ad-hoc answer. When in doubt, invoke the skill. A false positive is
cheaper than a false negative.

Key routing rules:
- Product ideas, "is this worth building", brainstorming → invoke /office-hours
- Strategy, scope, "think bigger", "what should we build" → invoke /plan-ceo-review
- Architecture, "does this design make sense" → invoke /plan-eng-review
- Design system, brand, "how should this look" → invoke /design-consultation
- Design review of a plan → invoke /plan-design-review
- Developer experience of a plan → invoke /plan-devex-review
- "Review everything", full review pipeline → invoke /autoplan
- Test the site, find bugs, "does this work" → invoke /qa (or /qa-only for report only)
- Code review, check the diff, "look at my changes" → invoke /review
- Visual polish, design audit, "this looks off" → invoke /design-review
- Developer experience audit, try onboarding → invoke /devex-review
- Ship, deploy, create a PR, "send it" → invoke /gstack-ship
- Merge + deploy + verify → invoke /land-and-deploy
- Configure deployment → invoke /setup-deploy
- Post-deploy monitoring → invoke /canary
- Update docs after shipping → invoke /document-release
- Weekly retro, "how'd we do" → invoke /retro
- Second opinion, codex review → invoke /codex
- Safety mode, careful mode, lock it down → invoke /careful or /guard
- Restrict edits to a directory → invoke /freeze or /unfreeze
- Upgrade gstack → invoke /gstack-upgrade
- Save progress, "save my work" → invoke /context-save
- Resume, restore, "where was I" → invoke /context-restore
- Make a PDF, document, publication → invoke /make-pdf
- Launch real browser for QA → invoke /open-gstack-browser
- Import cookies for authenticated testing → invoke /setup-browser-cookies
- Performance regression, page speed, benchmarks → invoke /benchmark
- Review what gstack has learned → invoke /learn
- Tune question sensitivity → invoke /plan-tune
- Code quality dashboard → invoke /health
- Run the checks and tests until green while coding → invoke /build-check (was /verify)

gstack 1.109 (2026-12-08) renamed /ship to /gstack-ship and /verify to /build-check, and removed /investigate and /cso: for bugs and security audits, ask directly instead of invoking a skill.

## Deploy Configuration (configured by /setup-deploy)
- Platform: Vercel
- Production URL: https://mercedroofingpro.com
- Deploy workflow: auto-deploy on push to main (GitHub → Vercel integration)
- Deploy status command: HTTP health check
- Merge method: squash
- Project type: web app (Next.js 14)
- Post-deploy health check: https://mercedroofingpro.com

### Custom deploy hooks
- Pre-merge: npm run build
- Deploy trigger: automatic on push to main
- Deploy status: poll production URL
- Health check: https://mercedroofingpro.com

### Notes
- GitHub repo: https://github.com/Izac187/local-lead-sites (renamed from merced-roofing-pros 2026-11-18; old URL redirects)
- Vercel project: izac187s-projects/merced-roofing-pros (deployed 2026-05-13)
- GitHub → Vercel auto-deploy: connect manually in Vercel dashboard → Settings → Git (CLI connection failed but direct deploy worked)
- Env vars set via Vercel CLI: RESEND_API_KEY, LEAD_EMAIL (contact form email delivery)
- Custom domain: mercedroofingpro.com live (Hostinger nameservers → ns1/ns2.vercel-dns.com, propagated 2026-05-16)
- Merced env vars: RESEND_API_KEY, LEAD_EMAIL, SITE_DOMAIN=mercedroofingpro.com (drives sitemap host + *.vercel.app 301; added 2026-11-17)
- Hanford HVAC Vercel project: izac187s-projects/hanford-hvac-pros (prj_rzkItL3TLaPcOHXMUmbdX6gufwq5), same repo, env NEXT_PUBLIC_SITE=hanford-hvac. Created 2026-11-17; live at https://hanford-hvac-pros.vercel.app, no custom domain yet. Needs RESEND_API_KEY, LEAD_EMAIL, SITE_DOMAIN once the domain exists.
- Hanford domain: hanfordhvac.com (bought on Vercel 2026-12-07, attached to hanford-hvac-pros, www 308 → apex, SITE_DOMAIN set).
- Shared lead sender: apexvalleyleads.com (Vercel, 2026-12-07). `LEAD_FROM_EMAIL` env overrides the per-site `noreply@<domain>` sender; set it on every site project once the domain is verified in Resend.
- Hanford phone: Twilio (559) 796-1710 (bought 2026-12-07). Calls hit `/api/voice` (whisper, press 1 to connect, voicemail; the owner's phone shows the tracking number as caller ID, so save each tracking number as a contact; needs `TWILIO_AUTH_TOKEN` + `CALL_FORWARD_TO` on the site project, 404 when unset). The Twilio Studio flow "Hanford HVAC forward" is only the fallback URL. Twilio credentials are in `~/.twilio-hanford.env` on the owner's machine only. SMS is off until A2P 10DLC is registered. Voicemail emails attach the mp3 (downloaded with the auth token) because Twilio recording URLs return 401 without the account login.
- Vercel MCP cannot write production env vars (403); use `vercel env add <KEY> production --project <name>` with the value on stdin.
- Multi-site rule: one repo, one Vercel project per site. New site = config/sites/<slug>/ + registry entry + Vercel project with NEXT_PUBLIC_SITE=<slug>.

<!-- agent-handoff-protocol:v1 -->
## Report page (read-only, private)

- `https://mercedroofingpro.com/report` shows every site's Search Console numbers, calls, form leads, pages in Google, recent calls and search opportunities, fetched when opened (report cached 15 minutes, indexing 24 hours). It replaced the Monday report job on the Mac on 2026-12-28.
- Guarded by Basic auth in `middleware.ts`. Only the project with `REPORT_PASSWORD` has the page; elsewhere it answers 404. It is `noindex`, disallowed in robots.txt and not in the sitemap.
- Code: `app/report/page.tsx`, `lib/report/` (assembly, cache, push text), reusing the analysis in `scripts/report/`. One failing source shows as unavailable; the rest still renders.
- Settings on `merced-roofing-pros` (production, sensitive): `REPORT_PASSWORD`, `GSC_OAUTH_CLIENT_ID`, `GSC_OAUTH_CLIENT_SECRET`, `GSC_OAUTH_REFRESH_TOKEN`, `RESEND_REPORT_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `NTFY_TOPIC`, `CRON_SECRET`. If the owner's Google login is revoked, sign in again and update `GSC_OAUTH_REFRESH_TOKEN`.
- Monday push: the cron in `vercel.json` calls `/api/report/push` (Mondays 15:00 UTC), which sends one ntfy push linking to the page. 404 without `CRON_SECRET` and `NTFY_TOPIC`.
- `node scripts/weekly-report.mjs --dry-run` still prints the report on the Mac and `--json` feeds the content pipeline. It is no longer scheduled.
- New site: add it to `scripts/report/sites.mjs` (a test fails until you do). Domain properties use the `sc-domain:` form.
- Search Console access on the Mac: the connector's saved login (`~/.gsc-mcp/oauth-token.json`) with the client file at `~/.lead-sites/gsc_client_secrets.json`. The Google OAuth app was published on 2026-12-28, so the login no longer lapses every 7 days. Keep files the scheduled jobs read out of `~/Documents`, `~/Desktop` and `~/Downloads`: macOS blocks background jobs there and the read hangs forever.
- Form leads need a full-access Resend key (`RESEND_REPORT_API_KEY`); the sites' `RESEND_API_KEY` is send-only. Calls and the recent-calls list come from the Twilio call log.
- Tests live beside the code (`scripts/report/*.test.mjs`, `lib/report/*.test.ts`) and run with `npm test`.

## Content pipeline (opens pull requests, never merges)

- `node scripts/content-pipeline.mjs --dry-run` prints this week's one brief per live site. `--no-pr` drafts and checks in `~/.lead-sites/work/<site>-<date>` and opens nothing. Without flags it opens one pull request per site (label `content`) and pushes the link. `--site <slug>` limits it to one site.
- Brief order (`scripts/content/briefs.mjs`): refresh the page behind the biggest query at position 5–20, else a new post for a buried question, else the next topic in `content/topics/<slug>.json`. History is the site's `content`-labelled pull requests: merged or closed topics are not proposed again, and an open one blocks a new draft for that site.
- The writer and reviewer are headless Claude Code runs with file and web tools only (`scripts/content/exec.mjs`). The script does all git and GitHub work.
- A draft may only change the site's `contentFiles` in `scripts/report/sites.mjs`; anything else fails the run. Writing rules for drafts and for hand edits: `scripts/content/rules.md`.
- `lib/content.test.ts` checks every site's posts (slugs, dates, meta lengths, internal links, unsupported claims). Posts dated 2026-12-11 or later must also have 600+ words and 3+ FAQs. A new site must be added to its `BUNDLES` map.
- Schedule: `scripts/content/install.sh [--uninstall]` installs launchd `com.ias.lead-sites-content` (Mondays 07:30). Both scheduled jobs run from a clone of `origin/main` at `~/.lead-sites/repo`, so only merged code runs. Log: `~/.lead-sites/content.log`.

## Health watchdog (read-only)

- `node scripts/watchdog.mjs --dry-run --deep` prints every check for both live sites and writes nothing. Without `--dry-run` it updates `~/.lead-sites/watchdog-state.json` and pushes on changes only. `--site <slug>` limits it to one site.
- Every run: key pages, sitemap, robots, `www` and `*.vercel.app` redirects, lead form endpoint, phone webhook, `/api/health`. Once a day (first run after 06:00, or `--deep`): indexing of every sitemap URL, Twilio number, domain expiry, latest production deployment, Search Console login, the Monday content job.
- Alerts (`scripts/watchdog/state.mjs`): two failures in a row before a push, one push on recovery, one reminder a day while open. A check that could not run changes nothing. If the Mac is offline the run is skipped.
- `/api/health` (`lib/health.ts`) returns flags only and answers 404 unless the caller sends `WATCHDOG_TOKEN` in `x-watchdog-token`. The token is a production env var on each site's Vercel project and in `~/.lead-sites/watchdog.env` on the owner's Mac. A new site project needs it too.
- The lead form is probed with a malformed body (expects 400) and the voice webhook unsigned (expects 403), so no check creates a lead or a call.
- New site: add `vercelHost` and `keyPages` in `scripts/report/sites.mjs` (a test fails until you do).
- Schedule: `scripts/watchdog/install.sh [--uninstall]` installs launchd `com.ias.lead-sites-watchdog` (every 15 minutes, from the clone at `~/.lead-sites/repo`). Log: `~/.lead-sites/watchdog.log`.
- It also checks that `/report` on the site marked `reportPage: true` in `scripts/report/sites.mjs` answers 401 without a password.

## Off-site brief (drafts only, never sends)

- `node scripts/offsite-brief.mjs --dry-run` prints the monthly link brief: up to 5 link opportunities per live site, each with a drafted message. Without the flag it writes `Reports/Lead Sites Off-site <date>.md` to the vault and pushes. Pages offered once are remembered in `~/.lead-sites/offsite-state.json`.
- `--prospects <slug>` writes a contractor prospect list plus a one-page pitch built from that week's report figures. Prospects come from web research and are not verified: check each licence on the CSLB site (its licence page cannot be read by a script). Prospect data goes to the vault, never the repo.
- `--kit <slug>` writes a listing and review-request kit for the site's contractor partner. It needs `partner` filled in `scripts/report/sites.mjs` and refuses to run without it.
- No script sends an email, submits a form or creates a listing. Google Business Profile is out of scope (owner decision 2026-12-11); the kit has no section for it.
- Research prompts: `scripts/offsite/links.md`, `scripts/offsite/prospects.md`. The agent has read and web tools only and runs in an empty folder.
- Schedule: `scripts/offsite/install.sh [--uninstall]` installs launchd `com.ias.lead-sites-offsite` (1st of each month, 08:00, from the clone at `~/.lead-sites/repo`). Log: `~/.lead-sites/offsite.log`.

## Durable context protocol

- Treat chat transcripts and agent-specific memory as temporary. Put decisions, constraints, progress, and unresolved questions in repository files.
- Keep project-specific commands, architecture, conventions, and validation steps in this file.
- Keep the root `CLAUDE.md` as `@AGENTS.md` plus only genuinely Claude-specific instructions.
- For material multi-step work, create or continue one file in `docs/plans/` using the plan template.
- Before transferring work or ending a session, update the active plan's `## Handoff` with completed work, validation, skipped work, surprises, and the exact next step.
- Review the working tree and the active plan before continuing another agent's work. Do not assume its transcript is available.
- Keep plan and handoff changes in the same commit as the work they describe when practical. Never claim a commit exists without verifying it.

## Design System
Always read the ACTIVE SITE's design file before making any visual or UI decisions:
- Merced (default, `NEXT_PUBLIC_SITE` unset or `merced`): root `DESIGN.md`
- Hanford HVAC: `config/sites/hanford-hvac/DESIGN.md` ("Pool at Dusk")
- New sites: add `config/sites/<slug>/DESIGN.md` and a `theme` block in that site's config
Theme tokens are per-site (`siteConfig.theme` → CSS vars in `app/layout.tsx`); components must read `var(--…)`, never hardcode a site's colors or fonts. The Merced rules below apply to Merced only.
Fonts: Bebas Neue (display/headings) + DM Sans (body). Colors: tar black (#1A1208) dark surfaces, Merced ember (#E8521A) CTAs, bleached concrete (#F5ECD7) page background.
Service cards use numbered style (01–04) — no icon tiles, no emoji anywhere.
All nav links must scroll to in-page sections — no standalone About/Contact pages.
Business hours (Mon–Sat, 7am–8pm) must appear everywhere the 30-min callback is mentioned.
Do not deviate from DESIGN.md without explicit user approval. In QA mode, flag any code that doesn't match DESIGN.md.
