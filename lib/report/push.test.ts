import { describe, expect, it } from "vitest";
import type { Report } from "./data";
import { pushText } from "./push";

const totals = { clicks: 1317, impressions: 20500, ctr: 0.06, position: 12 };
const report = {
  date: "2026-12-28",
  fetchedAt: "",
  periods: { current: { start: "", end: "" }, previous: { start: "", end: "" } },
  sites: [
    {
      slug: "a", name: "Site A", status: "live",
      search: { scorecard: { current: totals, previous: totals, change: { clicks: 0, impressions: 0, impressionsPct: 0, position: 0 } }, opportunities: { strikingDistance: [], buried: [], cannibalized: [], decaying: [], unseenPages: [] } },
      forms: { current: 2, previous: 0 },
      calls: { unavailable: "no tracked number" },
      recentCalls: { unavailable: "no tracked number" },
    },
    { slug: "b", name: "Site B", status: "live", search: { error: "no access" }, forms: { current: 0, previous: 0 }, calls: { current: 5, previous: 1 }, recentCalls: [] },
    { slug: "c", name: "Site C", status: "not-live" },
  ],
} as Report;

describe("pushText", () => {
  it("gives one clause per live site and leaves out what could not be read", () => {
    expect(pushText(report)).toBe("Site A: 1,317 clicks, 20,500 impressions, 2 form leads · Site B: search not available, 0 form leads, 5 calls");
  });
});
