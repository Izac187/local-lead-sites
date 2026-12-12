import { describe, expect, it } from "vitest";
import { pushBody, renderReport } from "./render.mjs";

const report = {
  date: "2026-12-14",
  periods: {
    current: { start: "2026-11-14", end: "2026-12-11" },
    previous: { start: "2026-10-17", end: "2026-11-13" },
  },
  sites: [
    {
      name: "Merced Roofing Pros",
      status: "ok",
      scorecard: {
        current: { clicks: 4, impressions: 1204, ctr: 0.0033, position: 16.9 },
        previous: { clicks: 3, impressions: 1400, ctr: 0.0021, position: 19 },
        change: { clicks: 1, impressions: -196, impressionsPct: -0.14, position: -2.1 },
      },
      leads: { forms: { current: 2, previous: 1 }, calls: null },
      opportunities: {
        strikingDistance: [
          { query: "roof repair merced", impressions: 80, clicks: 1, position: 9, page: "https://mercedroofingpro.com/services/roof-repair" },
        ],
        buried: [],
        cannibalized: [],
        decaying: [{ page: "https://mercedroofingpro.com/blog", previous: 50, current: 0, drop: 1 }],
        unseenPages: ["https://mercedroofingpro.com/locations/winton"],
      },
    },
    { name: "Hanford HVAC Pros", status: "error", error: "Search Console login expired" },
    { name: "Hanford Welding Pros", status: "not-live" },
  ],
};

describe("renderReport", () => {
  const md = renderReport(report);

  it("has one summary row per site with change and leads", () => {
    expect(md).toContain("| Merced Roofing Pros | 4 (+1) | 1,204 (-14%) | 0.3% | 16.9 (-2.1) | 2 (+1) | not measured |");
    expect(md).toContain("| Hanford HVAC Pros | failed: Search Console login expired |");
    expect(md).toContain("| Hanford Welding Pros | not live |");
  });

  it("lists opportunities with site-relative paths and skips empty sections", () => {
    expect(md).toContain('- "roof repair merced": position 9.0, 80 impressions, /services/roof-repair');
    expect(md).toContain("- /blog: 50 → 0 impressions");
    expect(md).toContain("- /locations/winton");
    expect(md).not.toContain("Buried");
    expect(md).not.toContain("Competing pages");
  });

  it("shows a dash for position when a site had no impressions", () => {
    const empty = { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    const site = {
      name: "New Site",
      status: "ok",
      scorecard: { current: empty, previous: empty, change: { clicks: 0, impressions: 0, impressionsPct: null, position: null } },
      leads: { forms: null, calls: null },
      opportunities: { strikingDistance: [], buried: [], cannibalized: [], decaying: [], unseenPages: [] },
    };
    expect(renderReport({ ...report, sites: [site] })).toContain("| New Site | 0 (0) | 0 | 0.0% | – | not measured | not measured |");
  });

  it("states the periods", () => {
    expect(md).toContain("2026-11-14 to 2026-12-11");
    expect(md).toContain("2026-10-17 to 2026-11-13");
  });
});

describe("pushBody", () => {
  it("is one line with each site's headline numbers and any failures", () => {
    expect(pushBody(report)).toBe(
      "Merced Roofing Pros: 4 clicks, 1,204 impressions, 2 form leads · Hanford HVAC Pros: failed",
    );
  });
});

describe("watchdog health line", () => {
  const withHealth = (health) => renderReport({ ...report, sites: [{ ...report.sites[0], health }] });

  it("shows pages indexed and open problems under the site heading", () => {
    const md = withHealth({ indexed: 16, total: 24, problems: ["lead delivery: email key is rejected"] });
    expect(md).toContain("## Merced Roofing Pros\n\nIndexed: 16 of 24 sitemap pages. Open problems: lead delivery: email key is rejected.\n\n###");
  });

  it("says so when nothing is open, and stays out of the report when the watchdog has no data", () => {
    expect(withHealth({ indexed: 24, total: 24, problems: [] })).toContain("Indexed: 24 of 24 sitemap pages. No open problems.");
    expect(renderReport(report)).not.toContain("Indexed:");
  });
});
