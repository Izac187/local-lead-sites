# Plan: Move Merced searches onto page one

- Status: built; pull request open
- Owner: Claude Code
- Created: 2026-12-28
- Updated: 2026-12-28

## Goal

More Merced searches on page one so the site produces calls worth selling. In the 28 days
to 2026-12-25 the site had 1,747 impressions at average position 19.2 and 4 clicks.

## Constraints

- Content rules in `scripts/content/rules.md`: no invented proof, sourced figures only.
- The site is not repositioned as a referral service (owner decision).
- Merced design rules in `DESIGN.md`; new sections reuse existing section styles.
- Other sites must be unaffected: every change is driven by Merced config or data.

## File-level tasks

- [x] `lib/siteConfig.types.ts`, `lib/config.data.ts`: `homeCity` block. The homepage is
      the Merced page. `/merced-roofing` now points its canonical at `/`.
- [x] `next.config.mjs`: permanent redirect `/locations/merced` to `/` (Merced site only).
- [x] `lib/cities.ts`: `cityPath()` and `getCityPageSlugs()`; used by the footer, the
      locations index, the service pages, the city pages and the sitemap.
- [x] `app/page.tsx`: "Roofing Contractors in Merced, CA" section with the old city
      page's local content and links to the roof repair, emergency, replacement and storm
      pages. Shown only when `homeCity` is set.
- [x] `lib/servicePages.data.ts`: roof repair page covers leak repair (title, summary,
      one bullet, three FAQs); emergency page gets a shorter title, a bullet and one FAQ.
- [x] `lib/cities.data.ts`: Planada page. `serviceArea` gains Planada.
- [x] `app/services/page.tsx`: service-area pills link only to towns that have a page
      (`/locations/delhi` was a broken link).
- [x] `scripts/report/sites.mjs`: watchdog key page `/locations/merced` becomes
      `/locations/atwater`.
- [ ] After deploy: request indexing for the pages Google has not crawled.

## Acceptance criteria

- [x] `npm test`, `npm run lint`, `npm run build` pass.
- [x] `/locations/merced` answers 308 to `/`; no internal link or sitemap entry points at it.
- [x] `/locations/planada` renders; it is in the sitemap.
- [ ] Four weeks after deploy: "roofing contractors" and "roof repair" impressions are no
      longer split between two pages, and average position has improved.

## Out of scope

- Google Business Profile (owner decision). Link building. Spanish-language pages.
- `/about`, `/contact`, `/calculator`, `/services` content: Google has not crawled them
  yet, so thin content is not the cause.

## Decisions

- Redirect the Merced city page instead of rewriting it: the homepage is the stronger
  page and was losing impressions to it (291 to 192). Owner approved on 2026-12-28.
- Planada facts: population 4,164 (2020 census, via Wikipedia); unincorporated, permits
  from Merced County Building & Safety (countyofmerced.com/639/Building-Safety).
  Landmarks and the 105°F figure follow the pattern of the existing city entries and were
  not separately sourced.
- Search Console URL Inspection on 2026-12-28: `/services`, `/calculator`, `/contact`,
  `/about`, `/services/flat-roofing` are "Discovered, currently not indexed" (never
  crawled); `/services/emergency-roof-repair` is "unknown to Google".

## Handoff

### 2026-12-28 — Claude Code

- Completed: Everything checked above, on branch `merced-page-one`.
- Validation: `npm test` 146 passed; lint clean; build ok. Local production run: redirect
  308 to `/`; Planada and Atwater 200; no links to `/locations/merced` on home, services
  or locations pages; sitemap lists Planada and not the Merced city page; homepage
  section renders at 390px.
- Skipped: Nothing can be measured until Google recrawls. No indexing requests sent yet.
- Surprises or risks: Rankings can dip for a few weeks while Google processes the
  redirect. The homepage had no links to any service page before this change.
- Next step: After merge and deploy, request indexing for `/`, `/services/roof-repair`,
  `/services/emergency-roof-repair`, `/locations/planada` and the uncrawled pages; compare
  the report page in four weeks.
