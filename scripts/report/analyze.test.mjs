import { describe, expect, it } from "vitest";
import {
  buried,
  cannibalized,
  decaying,
  parseSitemap,
  periods,
  scorecard,
  strikingDistance,
  unseenPages,
} from "./analyze.mjs";

const row = (query, page, impressions, position, clicks = 0) => ({ query, page, impressions, position, clicks });

describe("periods", () => {
  it("ends 3 days back and covers two adjacent 28-day windows", () => {
    expect(periods(new Date("2026-12-14T15:00:00Z"))).toEqual({
      current: { start: "2026-11-14", end: "2026-12-11" },
      previous: { start: "2026-10-17", end: "2026-11-13" },
    });
  });
});

describe("scorecard", () => {
  it("reports absolute and relative change", () => {
    const s = scorecard(
      { clicks: 4, impressions: 300, ctr: 0.0133, position: 15 },
      { clicks: 1, impressions: 400, ctr: 0.0025, position: 18 },
    );
    expect(s.change.clicks).toBe(3);
    expect(s.change.impressions).toBe(-100);
    expect(s.change.impressionsPct).toBeCloseTo(-0.25);
    expect(s.change.position).toBeCloseTo(-3);
  });

  it("has no relative or position change when the prior period is empty", () => {
    const s = scorecard(
      { clicks: 0, impressions: 339, ctr: 0, position: 61.7 },
      { clicks: 0, impressions: 0, ctr: 0, position: 0 },
    );
    expect(s.change.impressionsPct).toBeNull();
    expect(s.change.position).toBeNull();
  });
});

describe("strikingDistance and buried", () => {
  const rows = [
    row("roof repair merced", "/services/roof-repair", 60, 8),
    row("roof repair merced", "/", 20, 12),
    row("metal roofing merced", "/services/metal", 40, 31),
    row("merced roofer", "/", 30, 2),
    row("tiny query", "/", 3, 9),
  ];

  it("returns queries at position 5-20 with their strongest page, biggest first", () => {
    const out = strikingDistance(rows);
    expect(out.map((q) => q.query)).toEqual(["roof repair merced"]);
    expect(out[0]).toMatchObject({ impressions: 80, page: "/services/roof-repair" });
    expect(out[0].position).toBeCloseTo(9); // (60*8 + 20*12) / 80
  });

  it("returns queries worse than position 20", () => {
    expect(buried(rows).map((q) => q.query)).toEqual(["metal roofing merced"]);
  });

  it("drops queries under the impression threshold and respects the limit", () => {
    expect(strikingDistance(rows, { minImpressions: 1 }).map((q) => q.query)).toContain("tiny query");
    expect(strikingDistance(rows, { minImpressions: 1, limit: 1 })).toHaveLength(1);
  });
});

describe("cannibalized", () => {
  it("flags a query split across pages that each take a real share", () => {
    const out = cannibalized([
      row("roof repair merced", "/services/roof-repair", 60, 8),
      row("roof repair merced", "/locations/merced", 40, 11),
      row("roof repair merced", "/blog/x", 2, 30),
      row("merced roofer", "/", 95, 2),
      row("merced roofer", "/services", 5, 9),
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].query).toBe("roof repair merced");
    expect(out[0].pages.map((p) => p.page)).toEqual(["/services/roof-repair", "/locations/merced"]);
  });
});

describe("decaying", () => {
  it("flags pages whose impressions fell by the threshold, including pages that vanished", () => {
    const prev = [
      { page: "/a", impressions: 100, clicks: 2 },
      { page: "/b", impressions: 100, clicks: 0 },
      { page: "/c", impressions: 50, clicks: 0 },
      { page: "/small", impressions: 5, clicks: 0 },
    ];
    const cur = [
      { page: "/a", impressions: 60, clicks: 1 },
      { page: "/b", impressions: 90, clicks: 0 },
    ];
    const out = decaying(cur, prev);
    expect(out.map((p) => p.page)).toEqual(["/c", "/a"]);
    expect(out[0]).toMatchObject({ previous: 50, current: 0 });
    expect(out[1].drop).toBeCloseTo(0.4);
  });
});

describe("sitemap", () => {
  const xml = `<urlset><url><loc>https://x.com</loc></url><url><loc>https://x.com/services</loc></url>
    <url><loc>https://x.com/blog/</loc></url></urlset>`;

  it("parses loc entries", () => {
    expect(parseSitemap(xml)).toEqual(["https://x.com", "https://x.com/services", "https://x.com/blog/"]);
  });

  it("lists sitemap urls with no impressions, ignoring trailing slashes", () => {
    const pages = [
      { page: "https://x.com/", impressions: 10 },
      { page: "https://x.com/blog", impressions: 1 },
      { page: "https://x.com/services", impressions: 0 },
    ];
    expect(unseenPages(parseSitemap(xml), pages)).toEqual(["https://x.com/services"]);
  });
});
