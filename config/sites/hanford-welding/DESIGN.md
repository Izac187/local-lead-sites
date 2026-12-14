---
# gstack: design-md-format=spec
name: Hanford Welding Pros
description: Heat Tint. Wire-brushed steel with one arc-blue line through it. Technical confidence, not sparks.
colors:
  bg: "#E8ECEF"            # brushed steel, page background
  surface: "#F8FAFB"       # cards, hero form card
  dark: "#1B242E"          # dark steel: header, footer, hero, calculator section
  dark-mid: "#27333F"      # inputs on dark, trust bar
  text: "#111A23"
  text-muted: "#4C5A68"
  text-muted-light: "#7D8B98"
  border: "#C9D2DA"
  accent: "#1556C0"        # arc blue, deep: CTA fill on light surfaces, links, eyebrows on light
  accent-hover: "#0F449C"
  accent-on-dark: "#8DBBFF"        # arc blue, bright: CTA fill and accent text on dark, dark text on it
  accent-on-dark-hover: "#A9CCFF"
  on-dark: "#E8ECEF"       # text on dark surfaces (rgb 232,236,239 for opacity variants)
  heat: "#E2B23C"          # straw, the first heat-tint color on steel: breakdown strip ONLY
  gold: "#E2B23C"
  success: "#166534"
  error: "#DC2626"
typography:
  display:
    fontFamily: Barlow Condensed
    fontWeight: 700
    fontSize: clamp(3rem, 8vw, 5.25rem)
    letterSpacing: 0.005em
  body:
    fontFamily: Barlow
    fontSize: 1.0625rem
    lineHeight: 1.55
  label:
    fontFamily: Barlow
    fontWeight: 600
    fontSize: 0.7rem
    letterSpacing: 0.12em
    textTransform: uppercase
rounded:
  sm: 2px
  md: 4px
  lg: 6px
  xl: 6px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  section: 96px
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
  button-primary-on-dark:
    backgroundColor: "{colors.accent-on-dark}"
    textColor: "#0D1620"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.md}"
  hero-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
---

# Hanford Welding Pros

Per-site design system. Tokens live in `config/sites/hanford-welding/site.ts` under `theme` and are
injected as CSS custom properties by the root layout. The root `DESIGN.md` is Merced only;
`config/sites/hanford-hvac/DESIGN.md` is Hanford HVAC only.

## Overview

**Creative North Star:** Heat Tint. A plate of wire-brushed steel, prepped and ready, with the one
color a weld actually makes: arc blue. The page should read like a machine shop's inspection tag,
measured and sure of itself.

**Product context:** Rank-and-rent lead-generation site for mobile welding in Hanford and Kings
County, CA, led by farm and equipment repair. The user is a grower, dairy hand, hauler or shop
owner on a dusty phone in full sun with a machine down. Success is a call or a form submission.
Contractor-agnostic: no crew photos, no contractor name, no reviews until real ones exist.

**Rejected on purpose:** red and black with sparks (every welding channel), orange and black
(warning tape), flame or spark imagery, diamond-plate textures, hazard stripes.

**First five seconds:**
- Dark steel hero, tall condensed headline, the last line in arc blue.
- Square edges: 2 to 6px radius. Nothing soft.
- One warm object on the page, the straw breakdown strip.
- Urgency is stated as a fact: 30 minutes, Mon to Sat 7am to 8pm.

## Colors

**Strategy:** Committed. One cool steel hue family (hue around 235) carries every neutral; arc blue
is the only saturated color.

**Two accents, one per surface.** Deep arc blue `accent` is the CTA and link color on light
surfaces (white text on it). Bright arc blue `accent-on-dark` is the CTA and accent text on dark
steel, with near-black text on it. Never put the bright blue on the steel ground as text or fill;
it fails contrast. Never put the deep blue on dark steel.

**Straw is a quote, not a theme.** `heat` appears on the breakdown strip under the hero and
nowhere else. It is the first tint steel takes when it gets hot; everything else on the page is
cold metal.

## Typography

**Barlow Condensed 700 (display).** Tight, structural, readable at arm's length in glare. Sentence
case, never all caps: all-caps condensed is Merced's voice. Hero at `clamp(3rem, 8vw, 5.25rem)`,
section headings at `clamp(2.1rem, 4.4vw, 3rem)`, card titles at 600.

**Barlow (body, label, UI).** Same family, normal width, 400 for body, 600 for labels and buttons.
Body 17px at 1.55. Eyebrows are uppercase with 0.12em tracking, the stamped-tag detail.

**Numbers.** No mono face. Calculator figures and phone numbers use Barlow Condensed, whose
figures already look measured.

**Loading:** self-hosted through `next/font/local` from `config/sites/hanford-welding/fonts/*.woff2`
(Fontsource latin subsets, OFL): Barlow Condensed 600/700, Barlow 400/500/600.

## Layout, Shapes, Depth

Inherited grid: 1120px max, 20px gutters, hero variant `dark-split` (copy left, light form card
right; the card stacks first on mobile). Radius 2 / 4 / 6px. Flat surfaces with 1px borders; the
hero card is the only element with a shadow.

## Components

- **Header and footer:** dark steel, wordmark in Barlow Condensed with "Welding" in bright blue.
- **Hero:** dark steel, white headline, final line in bright blue, light form card with a deep
  blue submit button.
- **Breakdown strip:** straw band, ink tag ("Equipment down"), one sentence, ink call button.
- **Service cards:** surface, border, 4px radius, no numerals, no icons; a labelled response fact
  in deep blue under a hairline.
- **Trust bar:** text only, no icon tiles.
- **Calculator:** dark steel section, bright blue figure in the display face.

## Do's and Don'ts

- Do lead with farm and equipment repair; gates and fences are one service among six.
- Do put the 30-minute callback and Mon to Sat 7am to 8pm together, every time.
- Do keep bright blue on dark and deep blue on light.
- Don't use sparks, flames, red, orange, hazard stripes, diamond plate or stock welder photos.
- Don't set headlines in all caps.
- Don't show reviews, ratings, job counts or certifications that are not backed by a real contractor.
- Don't use straw anywhere except the breakdown strip.

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-12-10 | Heat Tint: dark steel hero, arc blue accent, straw strip, Barlow Condensed + Barlow | Direction set in the 2026-05 network spec and brainstorm (wire-brushed steel + arc blue, Barlow Condensed). Built directly from that rather than a new consultation; owner reviews the rendered build. |
| 2026-12-10 | `dark-split` hero, sentence-case headline | Dark steel is the committed color. Sentence case and the cool palette keep it apart from Merced's all-caps Bebas on warm black. |
| 2026-12-10 | Straw (heat tint) for the alert strip instead of amber or orange | The warm color comes from the material itself and avoids the warning-tape look the brainstorm rejected. |
| 2026-12-10 | No mono face | Barlow Condensed figures read as measurements already; one fewer font file. |
