import { describe, expect, it } from "vitest";
import { renderPitch } from "./pitch.mjs";

const site = { name: "Merced Roofing Pros", sitemap: "https://mercedroofingpro.com/sitemap.xml", trade: "roofing", area: "Merced County, CA" };
const periods = { current: { start: "2026-11-10", end: "2026-12-07" } };
const report = {
  status: "ok",
  scorecard: { current: { clicks: 10, impressions: 1021, ctr: 0.0098, position: 22.6 } },
  leads: { forms: { current: 3, previous: 1 }, calls: null },
  opportunities: {
    strikingDistance: [{ query: "merced roofing", position: 18.5, impressions: 47 }],
    buried: [{ query: "roofers near me", position: 36.8, impressions: 60 }],
  },
};

describe("renderPitch", () => {
  const md = renderPitch(site, report, periods);

  it("states the period and the report's figures exactly", () => {
    expect(md).toContain("# mercedroofingpro.com: roofing leads in Merced County, CA");
    expect(md).toContain("2026-11-10 to 2026-12-07");
    expect(md).toContain("| Times shown in Google search | 1,021 |");
    expect(md).toContain("| Visits from Google search | 10 |");
    expect(md).toContain("| Form enquiries | 3 |");
  });

  it("keeps an unmeasured source as not measured, never zero", () => {
    expect(md).toContain("| Phone calls | not measured |");
  });

  it("lists the searches the site shows for, biggest first", () => {
    expect(md.indexOf('"roofers near me"')).toBeLessThan(md.indexOf('"merced roofing"'));
    expect(md).toContain('- "merced roofing": 47 times, average position 18.5');
  });

  it("makes no promise about future leads", () => {
    expect(md).not.toMatch(/guarantee|will get|expect \d/i);
  });

  it("refuses to pitch without report data", () => {
    expect(() => renderPitch(site, { status: "error", error: "x" }, periods)).toThrow(/no report data/);
    expect(() => renderPitch(site, undefined, periods)).toThrow(/no report data/);
  });
});
