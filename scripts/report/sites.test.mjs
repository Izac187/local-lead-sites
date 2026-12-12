import { describe, expect, it } from "vitest";
import { SITE_SLUGS } from "../../config/sites/registry";
import { REPORT_SITES } from "./sites.mjs";

describe("report site map", () => {
  it("covers every registered site, so a new site cannot be left out of the report", () => {
    expect(Object.keys(REPORT_SITES).sort()).toEqual([...SITE_SLUGS].sort());
  });

  it("gives every live site a sitemap", () => {
    for (const site of Object.values(REPORT_SITES)) {
      if (site.property) expect(site.sitemap).toMatch(/^https:\/\/.+\/sitemap\.xml$/);
    }
  });

  it("gives every live site what the watchdog checks", () => {
    for (const site of Object.values(REPORT_SITES)) {
      if (!site.property) continue;
      expect(site.vercelHost).toMatch(/\.vercel\.app$/);
      expect(site.keyPages[0]).toBe("/");
      expect(site.keyPages.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("gives every live site what the off-site brief needs", () => {
    for (const site of Object.values(REPORT_SITES)) {
      if (!site.property) continue;
      expect(site.trade).toBeTruthy();
      expect(site.classification).toMatch(/^C-\d+$/);
      expect(site.area).toMatch(/, CA/);
      expect(site).toHaveProperty("partner");
    }
  });
});
