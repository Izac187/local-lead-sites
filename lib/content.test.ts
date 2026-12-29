// Guardrails for site content, hand-written or drafted by scripts/content-pipeline.mjs.
// Structural rules apply to every post. Posts published on or after STRICT_FROM (when
// the pipeline started) must also meet the length and FAQ bar; older posts are shorter
// and are refreshed over time rather than failed here.
import { describe, expect, it } from "vitest";
import { SITE_SLUGS } from "@/config/sites/registry";
import type { SiteBundle } from "@/lib/site";
import merced from "@/config/sites/merced";
import hanfordHvac from "@/config/sites/hanford-hvac";
import hanfordWelding from "@/config/sites/hanford-welding";

const BUNDLES: Record<(typeof SITE_SLUGS)[number], SiteBundle> = {
  merced,
  "hanford-hvac": hanfordHvac,
  "hanford-welding": hanfordWelding,
};

const STRICT_FROM = "2026-12-11";
const MIN_WORDS = 600;

// Filler that marks low-effort copy.
const FILLER = ["look no further", "got you covered", "in today's world", "when it comes to", "delve", "nestled"];
// Claims these sites cannot back up: no reviews, licence numbers, history or awards exist to quote.
const UNSUPPORTED = [
  /\b\d+\+?\s+years (of experience|in business)/i,
  /\b5[- ]star\b/i,
  /\bfamily[- ]owned\b/i,
  /\baward[- ]winning\b/i,
  /\blicen[cs]e\s*(#|no\.?|number)/i,
  /\b(money[- ]back|satisfaction) guarantee/i,
];

const words = (html: string) => html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

function routes(b: SiteBundle): Set<string> {
  return new Set([
    "/",
    "/services",
    "/locations",
    "/blog",
    "/calculator",
    "/contact",
    "/about",
    `/${b.config.locationLanding.slug}`,
    ...b.servicePages.map((s) => `/services/${s.slug}`),
    ...b.cities.filter((c) => c.citySlug !== b.config.homeCity?.slug).map((c) => `/locations/${c.citySlug}`),
    ...b.blogPosts.map((p) => `/blog/${p.slug}`),
  ]);
}

it("covers every registered site", () => {
  expect(Object.keys(BUNDLES).sort()).toEqual([...SITE_SLUGS].sort());
});

describe.each(Object.entries(BUNDLES))("%s content", (_slug, bundle) => {
  const posts = bundle.blogPosts;
  const today = new Date().toLocaleDateString("en-CA");

  it("has unique post slugs", () => {
    const slugs = posts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(posts.map((p) => [p.slug, p] as const))("%s is well-formed", (_s, post) => {
    expect(post.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(post.publishDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(post.publishDate))).toBe(false);
    expect(post.publishDate <= today, "publishDate is in the future").toBe(true);
    expect(post.metaTitle.length).toBeLessThanOrEqual(70);
    expect(post.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(post.metaDescription.length).toBeLessThanOrEqual(165);
    expect(post.keyTakeaways.length).toBeGreaterThanOrEqual(3);
    expect(post.faqs.length).toBeGreaterThanOrEqual(2);

    const known = routes(bundle);
    for (const related of post.relatedPosts ?? []) {
      expect(known.has(`/blog/${related}`), `relatedPosts: unknown post "${related}"`).toBe(true);
    }
    for (const [, href] of post.body.matchAll(/href="([^"]+)"/g)) {
      if (!href.startsWith("/")) continue;
      const pathOnly = href.split(/[?#]/)[0].replace(/(.)\/$/, "$1");
      expect(known.has(pathOnly), `internal link to unknown route "${href}"`).toBe(true);
    }

    const text = [post.title, post.excerpt, post.body, ...post.keyTakeaways, ...post.faqs.flatMap((f) => [f.q, f.a])]
      .join(" ")
      .toLowerCase();
    for (const phrase of FILLER) expect(text.includes(phrase), `filler phrase "${phrase}"`).toBe(false);
    for (const claim of UNSUPPORTED) expect(claim.test(text), `unsupported claim ${claim}`).toBe(false);
  });

  it.each(posts.filter((p) => p.publishDate >= STRICT_FROM).map((p) => [p.slug, p] as const))(
    "%s meets the bar for new posts",
    (_s, post) => {
      expect(words(post.body)).toBeGreaterThanOrEqual(MIN_WORDS);
      expect(post.faqs.length).toBeGreaterThanOrEqual(3);
      expect(post.body, "new posts link to at least one page on the site").toMatch(/href="\//);
    },
  );
});
