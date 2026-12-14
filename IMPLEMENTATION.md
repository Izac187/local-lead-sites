# Implementation Tracker — Merced Roofing Pros

Rank-and-rent lead gen site for roofing in Merced, CA. Live at https://mercedroofingpro.com

Update this file at the end of each session alongside `/context-save`.

---

## Phase 1 — Scaffold & Deploy ✅
- [x] Next.js 14 App Router + Tailwind CSS
- [x] Lead form with Resend email delivery (`/api/lead`)
- [x] Services page, sitemap, robots.txt
- [x] Vercel deploy (manual CLI push → auto-deploy on push to main)
- [x] GitHub repo live: https://github.com/Izac187/local-lead-sites (renamed 2026-11-18)

## Phase 2 — Design System & UI ✅
- [x] Central Valley Direct design system (Bebas Neue + DM Sans)
- [x] Color tokens: tar black / ember / bleached concrete
- [x] DESIGN.md + PRODUCT.md context files
- [x] Dark hero, sticky nav, in-page scroll links only
- [x] Numbered service cards (01–04), no emoji
- [x] Trust bar with SVG icons
- [x] Google review cards with G logo + star ratings
- [x] FAQ accordion (accessible, aria-expanded)
- [x] Cost estimator calculator
- [x] Sticky mobile CTA bar (safe-area aware)
- [x] Google Search Console verification

## Phase 3 — Lead Delivery ✅
- [x] Add `RESEND_API_KEY` in Vercel env vars (via CLI)
- [x] Add `LEAD_EMAIL` in Vercel env vars (via CLI)
- [x] Verify `mercedroofingpro.com` in Resend — `from: noreply@mercedroofingpro.com` confirmed working
- [x] Form submission verified end-to-end — email received at `isalinas187@gmail.com`
- [ ] Test on mobile (real device, not just devtools)

## Phase 4 — SEO Foundation 🔲
- [x] Google Search Console: sitemap submitted to `https://mercedroofingpro.com/sitemap.xml`
- [ ] Add local business schema (LocalBusiness + roofing contractor)
- [ ] Meta titles and descriptions per page
- [ ] OG image for social sharing
- [ ] Internal link structure audit
- [ ] Target keyword map (Merced roofing, roof repair Merced CA, etc.)

## Phase 5 — Custom Domain ✅
- [x] Domain `mercedroofingpro.com` purchased and configured
- [x] Nameservers pointed to Vercel (ns1/ns2.vercel-dns.com via Hostinger) — propagated 2026-05-16
- [x] Domain assigned to Vercel project — SSL auto-provisioned
- [x] GSC property `https://mercedroofingpro.com/` verified and sitemap submitted
- [x] CLAUDE.md updated with new production URL

## Phase 5.5 — Local SEO Tracking ✅
- [x] BrightLocal account created (Track plan, 14-day trial) — `isaac.alexis.salinas@gmail.com`
- [x] Merced Roofing Pros location added (service area business)
- [x] Rank tracker set up — baseline captured (not yet ranking)
- [x] Citation tracker run — baseline captured

## Phase 6 — Conversion Optimization 🔲
- [ ] A/B test hero headline vs. callback promise as primary CTA
- [ ] Add click-to-call tracking (Google Analytics event)
- [ ] Form abandonment handling
- [ ] Speed audit: Core Web Vitals baseline on Vercel Analytics

## Phase 7 — Lead Monetization 🔲
- [ ] Establish contractor relationship (verbal or written)
- [ ] Define lead handoff process (email forward? CRM? call forward?)
- [ ] Set up CallRail tracking number
- [ ] Set lead price or referral terms
- [ ] Track lead-to-close conversion rate

## Phase 8 — Clone to Sites 2–6 🔲
- [x] Hanford HVAC — live at hanfordhvac.com (2026-12-07): domain, GSC + sitemap, lead email, Twilio phone (559) 796-1710 with whisper + voicemail. Open: GBP/citations, real reviews
- [ ] Madera Plumbing
- [ ] Tulare Tree Service
- [ ] Madera Fence
- [ ] Hanford Welding — built locally 2026-12-10 (`config/sites/hanford-welding`), not deployed. Open: owner review, domain, Vercel project, phone, lead inbox. Plan: docs/plans/2026-12-10-hanford-welding-site.md
- [ ] BrightLocal location added per site

---

## Known Issues / Blockers

- Mobile real-device test not yet done (Phase 3 item outstanding)
- Local business schema not yet added (Phase 4)
- No contractor tenant yet — site receiving no real leads

---

## Session Log

| Date | What shipped |
|------|-------------|
| 2026-05-13 | Phase 1 complete — scaffold + Vercel deploy |
| 2026-05-14 | Phase 2 complete — full design system, all UI components |
| 2026-05-15 | Phase 3 complete — Resend verified, lead flow confirmed end-to-end |
| 2026-05-16 | Phase 5 complete — mercedroofingpro.com live, GSC sitemap submitted, BrightLocal set up (Phase 5.5) |
| 2026-07-14 → 08-21 | Multi-site monorepo refactor (config/sites), Hanford HVAC content authored, SEO quick wins |
| 2026-11-18 | Hanford design system (Pool at Dusk) + per-site theme tokens wired; Merced visually unchanged. `config/sites/hanford-hvac/DESIGN.md` |
| 2026-11-17 | GSC diagnosis: 1/23 pages indexed, vercel.app duplicate ranking Jun–Oct. Sitemap resubmitted, *.vercel.app 308 → custom domain live, Hanford Vercel project created. Plan: docs/plans/2026-11-17-merced-indexing-and-hanford-launch.md |
| 2026-12-07 → 08 | Hanford launch: hanfordhvac.com bought + connected, GSC verified + sitemap submitted, shared lead sender apexvalleyleads.com (`LEAD_FROM_EMAIL`, also fixed Merced lead email), Twilio number (559) 796-1710 with `/api/voice` whisper + voicemail, lead inbox hanfordhvacpros@gmail.com. Owner confirmed test lead, both test calls and voicemail email |
| 2026-12-10 | Hanford Welding Pros site bundle (ag-led mobile welding): config, 6 services, 6 cities, 4 posts, estimator, "Heat Tint" design. Local build only; placeholders for phone and email. Owner removed all same-day and next-day promises; only the 30-minute callback remains. Committed locally, not pushed |
| 2026-12-10 | Weekly lead-sites report (marketing loop step 1): `scripts/weekly-report.mjs` + `scripts/report/`, launchd job `com.ias.lead-sites-report` installed and first run verified. Read-only. Form leads not measured until a full-access Resend key exists. Not committed (git blocked by Xcode license). Plan: docs/plans/2026-12-10-weekly-scorecard-report.md |
| 2026-12-11 | Content pipeline (marketing loop step 2): `scripts/content-pipeline.mjs` + `scripts/content/`, `lib/content.test.ts`, backlog topics. Drafts one change per live site and opens a pull request; never merges. Verified with `--dry-run` and `--no-pr`; first real run and launchd install wait for merge. Plan: `docs/plans/2026-12-11-content-pipeline.md` |
| 2026-12-11 | Health watchdog (marketing loop step 3): `scripts/watchdog.mjs` + `scripts/watchdog/`, token-guarded `/api/health` (`lib/health.ts`), indexed-pages line in the weekly report. Read-only; pushes on change only. Plan: `docs/plans/2026-12-11-health-watchdog.md` |
| 2026-12-11 | Off-site brief (marketing loop step 4): `scripts/offsite-brief.mjs` + `scripts/offsite/` — monthly link brief, contractor prospects with pitch, partner listing and review kit. Drafts only; nothing is sent. No site copy changes; Google Business Profile excluded by the owner. Plan: `docs/plans/2026-12-11-offsite-prep.md` |
| 2026-12-13 | Hanford Welding Pros branch rebased onto main; welding added to the content test and the report site list; eleven meta titles shortened to the 70-character rule. Pushed and opened as a pull request; not merged or deployed. Plan: `docs/plans/2026-12-10-hanford-welding-site.md` |
