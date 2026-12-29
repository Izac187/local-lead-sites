import { describe, expect, it } from "vitest";
import { buildReport, googleToken, type Deps, type SiteInput } from "./data";

const sites: SiteInput[] = [
  { slug: "a", name: "Site A", property: "https://a.example/", sitemap: "https://a.example/sitemap.xml", twilioNumber: "+15550001" },
  { slug: "b", name: "Site B", property: null, sitemap: null, twilioNumber: null },
];
const today = new Date("2026-12-28");
const totals = (clicks: number, impressions: number, position: number) => ({ clicks, impressions, ctr: clicks / impressions, position });

const deps = (over: Partial<Deps> = {}): Deps => ({
  token: async () => "tok",
  siteData: async () => ({
    totals: { current: totals(11, 1000, 20), previous: totals(1, 500, 15) },
    pages: { current: [{ page: "https://a.example/", clicks: 11, impressions: 1000 }], previous: [] },
    queryPages: [{ query: "roof repair", page: "https://a.example/", clicks: 2, impressions: 50, position: 12 }],
  }),
  sitemap: async () => "<urlset><url><loc>https://a.example/</loc></url><url><loc>https://a.example/about</loc></url></urlset>",
  sentEmails: async () => [
    { id: "1", subject: "New Lead: Jo | Site A", created_at: "2026-12-20T10:00:00Z" },
    { id: "2", subject: "New Lead: Al | Site A", created_at: "2026-11-10T10:00:00Z" },
  ],
  callDates: async () => ["2026-12-21", "2026-12-22", "2026-11-05"],
  callLog: async () => [{ start: "2026-12-22T18:00:00.000Z", from: "+12095550100", seconds: 80, outcome: "Answered" }],
  ...over,
});

describe("buildReport", () => {
  it("assembles search numbers, leads and opportunities for a live site", async () => {
    const report = await buildReport(sites, today, deps());
    expect(report.periods.current).toEqual({ start: "2026-11-28", end: "2026-12-25" });
    const a = report.sites[0];
    expect(a.status).toBe("live");
    if (a.status !== "live" || "error" in a.search) throw new Error("expected search data");
    expect(a.search.scorecard.current.clicks).toBe(11);
    expect(a.search.scorecard.change.clicks).toBe(10);
    expect(a.search.opportunities.strikingDistance[0].query).toBe("roof repair");
    expect(a.search.opportunities.unseenPages).toEqual(["https://a.example/about"]);
    expect(a.forms).toEqual({ current: 1, previous: 1 });
    expect(a.calls).toEqual({ current: 2, previous: 1 });
    expect(a.recentCalls).toEqual([{ start: "2026-12-22T18:00:00.000Z", from: "+12095550100", seconds: 80, outcome: "Answered" }]);
  });

  it("says why the call list is missing without failing the rest", async () => {
    const report = await buildReport(sites, today, deps({ callLog: async () => Promise.reject(new Error("Twilio call log: HTTP 401")) }));
    const a = report.sites[0];
    if (a.status !== "live") throw new Error("expected live");
    expect(a.recentCalls).toEqual({ unavailable: "Twilio call log: HTTP 401" });
    expect(a.calls).toEqual({ current: 2, previous: 1 });
  });

  it("marks a site with no Search Console property as not live", async () => {
    const report = await buildReport(sites, today, deps());
    expect(report.sites[1]).toEqual({ slug: "b", name: "Site B", status: "not-live" });
  });

  it("keeps lead counts when Search Console fails", async () => {
    const report = await buildReport(sites, today, deps({ token: async () => Promise.reject(new Error("no access")) }));
    const a = report.sites[0];
    if (a.status !== "live") throw new Error("expected live");
    expect(a.search).toEqual({ error: "no access" });
    expect(a.calls).toEqual({ current: 2, previous: 1 });
  });

  it("reports a lead source that is not set up or failing without failing the rest", async () => {
    const report = await buildReport(
      sites,
      today,
      deps({ sentEmails: null, callDates: async () => Promise.reject(new Error("Twilio call log: HTTP 401")) }),
    );
    const a = report.sites[0];
    if (a.status !== "live") throw new Error("expected live");
    expect(a.forms).toEqual({ unavailable: "not set up" });
    expect(a.calls).toEqual({ unavailable: "Twilio call log: HTTP 401" });
    expect("error" in a.search).toBe(false);
  });

  it("says a site has no tracked number", async () => {
    const noNumber = [{ ...sites[0], twilioNumber: null }];
    const report = await buildReport(noNumber, today, deps());
    const a = report.sites[0];
    if (a.status !== "live") throw new Error("expected live");
    expect(a.calls).toEqual({ unavailable: "no tracked number" });
  });
});

describe("googleToken", () => {
  const sources = {
    oauthToken: async (c: { refresh_token: string }) => `oauth:${c.refresh_token}`,
    serviceAccountToken: async (key: string) => `robot:${key}`,
  };
  const oauth = { GSC_OAUTH_CLIENT_ID: "id", GSC_OAUTH_CLIENT_SECRET: "secret", GSC_OAUTH_REFRESH_TOKEN: "r1" };

  it("signs in with the OAuth login when its three settings are present", async () => {
    expect(await googleToken(oauth, sources)).toBe("oauth:r1");
  });
  it("prefers a service-account key when one is set", async () => {
    expect(await googleToken({ ...oauth, GSC_SERVICE_ACCOUNT_JSON: "k" }, sources)).toBe("robot:k");
  });
  it("fails clearly when nothing, or only part of the login, is set", async () => {
    await expect(googleToken({}, sources)).rejects.toThrow("Search Console access is not set up");
    await expect(googleToken({ GSC_OAUTH_CLIENT_ID: "id" }, sources)).rejects.toThrow("not set up");
  });
});
