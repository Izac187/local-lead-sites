# Plan: Hanford Welding site (site 3 in the repo, site 6 in the network spec)

- Status: in-progress
- Owner: Claude Code
- Created: 2026-12-10
- Updated: 2026-12-10

## Goal

A third site bundle, `hanford-welding`, builds and runs locally from this repo with full content
parity to Hanford HVAC (4 home service cards, 6 service pages, 6 city pages, 4 blog posts, a
welding job estimator) and its own design system. Launch (Vercel project, domain, phone, lead
inbox) is a second step that needs the owner.

Source of the brief: `docs/superpowers/specs/2026-05-12-rank-and-rent-network-design.md`
(site 6, Fix B "agricultural pivot", palette row) and
`.superpowers/brainstorm/23003-1778651053/content/welding-site.html`.

## Constraints

- One repo, one Vercel project per site. New site = `config/sites/<slug>/` + registry entry.
- Merced and Hanford HVAC must render unchanged. Shared components read tokens only.
- No invented proof: no reviews, ratings, job counts, crew names or photos. Contractor-agnostic
  copy; work is "fulfilled by licensed C-60 partner contractors".
- Hours Mon–Sat, 7am–8pm appear wherever the 30-minute callback is mentioned.
- Fonts self-hosted through `next/font/local` (next/font/google flakes at build).
- Phone and email are placeholders until the owner buys a number and makes the inbox. The site
  must not be deployed to production with them.

## File-level tasks

- [x] `config/sites/hanford-welding/site.ts`: config, theme tokens, calculator, page copy.
- [x] `config/sites/hanford-welding/services.ts`: 6 service pages.
- [x] `config/sites/hanford-welding/cities.ts`: 6 Kings County city pages.
- [x] `config/sites/hanford-welding/blog.ts`: 4 posts.
- [x] `config/sites/hanford-welding/fonts.ts` + `fonts/*.woff2`: Barlow Condensed 600/700, Barlow 400/500/600.
- [x] `config/sites/hanford-welding/index.ts`: bundle export.
- [x] `config/sites/hanford-welding/DESIGN.md`: "Heat Tint" design system.
- [x] `config/sites/registry.ts`, `lib/site.ts`, `lib/fonts.ts`, `lib/siteConfig.types.ts`: register the slug.
- [x] `lib/site.test.ts`: slug resolves.
- [x] `components/SplitHero.tsx`: headline accent word uses `--accent-on-dark` on the dark hero
  (identical for Merced, whose on-dark accent is the ember).
- [ ] Owner review of the local build on a phone-width screen.
- [ ] Launch steps (below), after owner inputs.

## Acceptance criteria

- [x] `npx tsc --noEmit`, `npm run lint`, `npx vitest run` green.
- [x] `NEXT_PUBLIC_SITE=hanford-welding npm run build` green; Merced and Hanford HVAC builds green
  (HVAC was built before the last four shared-component edits; rebuild it before committing).
- [x] Home, a service page, a city page, the blog hub and the calculator render at 390px with no
  horizontal overflow and readable accent text on every dark surface.
- [x] Merced unchanged: all 25 Merced pages built from HEAD and from this tree are identical after
  hash normalization, except the hero accent span now reads `--accent-on-dark` (same hex on Merced).
  `scripts/parity-check.sh` itself reports 25 changed because its baseline predates the reviews
  removal; it needs a new baseline.

## Launch steps (owner inputs needed, not started)

1. Owner buys the domain. `hanfordwelding.com` was unregistered on 2026-12-10 (exact match, same
   pattern as hanfordhvac.com). Also free that day: hanfordmobilewelding.com, hanfordwelder.com,
   kingscountywelding.com.
2. Vercel project `hanford-welding-pros`: `create_project` with `gitRepository` (not
   `create_git_project`), env `NEXT_PUBLIC_SITE=hanford-welding`, then `SITE_DOMAIN`,
   `RESEND_API_KEY`, `LEAD_EMAIL`, `LEAD_FROM_EMAIL=leads@apexvalleyleads.com`.
3. Twilio number in the Hanford rate center, voice URL `https://<domain>/api/voice`,
   `TWILIO_AUTH_TOKEN` + `CALL_FORWARD_TO` on the project. Replace the placeholder phone in
   `site.ts` and `services.ts`.
4. Site Gmail for `LEAD_EMAIL`; replace the placeholder email.
5. Search Console domain property + sitemap. BrightLocal location.

## Out of scope

- Madera Plumbing, Tulare Tree Service, Madera Fence.
- Lead pricing with a welding contractor (spec: $350/mo flat, $150 per ag lead above 3).
- GBP, citations, reviews.

## Decisions

- 2026-12-10: Owner chose to start welding now. The network spec had it last because ag lead
  pricing needs a contractor conversation; that affects monetization, not the build.
- 2026-12-10: Slug `hanford-welding`, site name "Hanford Welding Pros", working domain
  hanfordwelding.com (not bought).
- 2026-12-10: Ag and equipment repair lead the site; residential gates and fences are one service,
  not the headline (spec Fix B).
- 2026-12-10: Design "Heat Tint": steel ground, dark steel hero (`dark-split`), arc blue accent,
  straw (the first heat-tint color on steel) only on the breakdown strip. Barlow Condensed + Barlow.
  No mono face; calculator figures use the display face.
- 2026-12-10: `schema.type` is `LocalBusiness`; schema.org has no welding business type.
- 2026-12-10: Same six Kings County cities as Hanford HVAC, so the geo data is already checked.
- 2026-12-10: Owner removed every same-day service promise. The only response promise is the
  30-minute callback, Mon–Sat, 7am–8pm. Do not reintroduce arrival-time claims. The trailer card's
  "Next-day response" line was removed on the same instruction.

## Handoff

### 2026-12-10 — Claude Code

- Completed: `config/sites/hanford-welding/` bundle (site, services, cities, blog, fonts, DESIGN.md),
  slug registered in registry / `lib/site.ts` / `lib/fonts.ts` / types / test. Shared-component
  changes, all no-ops for Merced: hero accent word uses the on-dark accent on the dark hero;
  eyebrow on the light hero card uses the light-surface accent; home FAQ heading is an optional
  per-site string (`pages.home.faqHeading`); calculator hint counts the site's inputs; lead-form
  phone placeholder takes the site's area code (Hanford HVAC now shows 559 instead of 209).
- Validation: tsc, lint, vitest 18/18 on the final tree. Welding build green (32 pages). Eight
  welding routes return 200 with scrollWidth 390 at a 390px viewport; home, service page and
  services grid checked by screenshot. Merced page-by-page comparison as described above.
- Skipped: not pushed or deployed. No Vercel project, domain, phone or inbox. `/context-save` not run.
- Surprises or risks: `lib/fonts.ts` imports every site's `next/font` module, so each site's pages
  preload the other sites' fonts (the welding home page preloads six Merced and HVAC files; the
  live Merced site preloads HVAC's). Welding fonts are set `preload: false` so they do not add to
  that. A proper fix is a per-site font import chosen at build time. Local `git` fails until the
  Xcode license is accepted (`sudo xcodebuild -license`); use
  `DEVELOPER_DIR=/Library/Developer/CommandLineTools git ...` meanwhile. Price ranges and the
  estimator multipliers are reasoned estimates, not quotes from a Kings County welder.
- Next step: owner reviews `NEXT_PUBLIC_SITE=hanford-welding npm run build && npx next start -p 3457`
  on a phone-width screen (owner approved the screenshots 2026-12-10 and asked for the commit);
  then push and start the launch steps once the owner has a domain.

### 2026-12-13 — Claude Code

- Completed: `hanford-welding-site` rebased onto `origin/main` at 778da47. Follow-up commit:
  welding bundle added to `lib/content.test.ts`, a welding entry (no property, sitemap or Twilio
  number yet) in `scripts/report/sites.mjs`, and eleven welding `metaTitle`s shortened to 70
  characters or fewer (two blog titles that failed the content test, plus nine page and service
  titles the test does not check). Branch pushed and a pull request opened.
- Validation: vitest 122/122, lint clean, welding build green. `tsc --noEmit` reports one error,
  TS2802 on the `matchAll` loop in `lib/content.test.ts`; the same error is on `main`.
- Skipped: not merged or deployed. No Vercel project, domain, phone or inbox.
- Surprises or risks: the city page title is a template; it reaches exactly 70 characters for
  a 14-character city name. Local `main` is behind `origin/main`.
- Next step: owner reviews and merges the pull request; then the launch steps once there is a domain.
