import { describe, expect, it } from "vitest";
import { briefKey, pickBrief, siteHistory } from "./briefs.mjs";

const q = (query, position, impressions, page = "https://example.com/") => ({ query, position, impressions, page });

const base = {
  siteName: "Merced Roofing Pros",
  opportunities: {
    strikingDistance: [q("merced roofing", 18.5, 47), q("roof repair", 17.7, 43, "https://example.com/locations/merced")],
    buried: [q("roofers near me", 36.8, 60), q("how much does a metal roof cost", 41, 30)],
  },
  postTitles: ["Cost of Roof Replacement in Merced, CA (2026 Pricing Guide)"],
  history: [],
  backlog: [{ title: "Tile vs shingle in valley heat", query: "tile vs shingle roof", angle: "heat" }],
};

describe("pickBrief", () => {
  it("refreshes the page for the highest-impression query near page one", () => {
    expect(pickBrief(base)).toEqual({
      kind: "refresh",
      key: "refresh-merced-roofing",
      query: "merced roofing",
      page: "/",
      position: 18.5,
      impressions: 47,
    });
  });

  it("moves to the next query once one is in the history", () => {
    expect(pickBrief({ ...base, history: ["refresh-merced-roofing"] })).toMatchObject({
      kind: "refresh",
      query: "roof repair",
      page: "/locations/merced",
    });
  });

  it("writes a new post for a buried question when nothing is near page one", () => {
    const brief = pickBrief({ ...base, opportunities: { ...base.opportunities, strikingDistance: [] } });
    // "roofers near me" is not a question a blog post answers; the cost question is.
    expect(brief).toMatchObject({ kind: "new-post", key: "post-how-much-does-a-metal-roof-cost", impressions: 30 });
  });

  it("does not write a new post for a question an existing post already targets", () => {
    const brief = pickBrief({
      ...base,
      opportunities: { strikingDistance: [], buried: [q("roof replacement cost merced", 30, 50)] },
    });
    expect(brief.kind).toBe("backlog-post");
  });

  it("falls back to the first unused backlog topic", () => {
    const none = { strikingDistance: [], buried: [] };
    expect(pickBrief({ ...base, opportunities: none })).toEqual({
      kind: "backlog-post",
      key: "post-tile-vs-shingle-roof",
      query: "tile vs shingle roof",
      title: "Tile vs shingle in valley heat",
      angle: "heat",
    });
    expect(pickBrief({ ...base, opportunities: none, history: ["post-tile-vs-shingle-roof"] })).toBeNull();
  });

  it("works with no report data at all (site failed or has no impressions)", () => {
    expect(pickBrief({ ...base, opportunities: undefined }).kind).toBe("backlog-post");
  });

  it("never picks the site's own name or a non-English query", () => {
    const brief = pickBrief({
      ...base,
      opportunities: {
        strikingDistance: [q("merced roofing pros", 6, 90), q("compañía de roofing cerca de mi", 6.2, 80), q("roof repair", 17, 5)],
        buried: [],
      },
    });
    expect(brief.query).toBe("roof repair");
  });
});

describe("briefKey", () => {
  it("makes a branch-safe key", () => {
    expect(briefKey("refresh", "Roof Repair  & more!")).toBe("refresh-roof-repair-more");
  });
});

describe("siteHistory", () => {
  const prs = [
    { headRefName: "content/merced/2026-12-14-refresh-merced-roofing", state: "MERGED", url: "u1" },
    { headRefName: "content/merced/2026-12-21-post-roof-leak-repair-cost", state: "CLOSED", url: "u2" },
    { headRefName: "content/hanford-hvac/2026-12-21-post-ac-repair-cost", state: "OPEN", url: "u3" },
    { headRefName: "weekly-report", state: "MERGED", url: "u4" },
  ];

  it("returns the brief keys of a site's past pull requests, merged or closed", () => {
    expect(siteHistory(prs, "merced")).toEqual({
      keys: ["refresh-merced-roofing", "post-roof-leak-repair-cost"],
      open: null,
    });
  });

  it("reports the open pull request so no second one is opened", () => {
    expect(siteHistory(prs, "hanford-hvac")).toEqual({ keys: ["post-ac-repair-cost"], open: "u3" });
  });
});
