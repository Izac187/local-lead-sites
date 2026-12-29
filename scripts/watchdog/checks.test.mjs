import { describe, expect, it } from "vitest";
import * as check from "./checks.mjs";

const NOW = Date.parse("2026-12-14T08:00:00Z");
const DAY = 86_400_000;
const html = (extra = "") => ({ status: 200, headers: {}, body: `<html><head>${extra}</head><body>ok</body></html>` });

describe("page", () => {
  it("passes a 200 page without noindex", () => {
    expect(check.page(html()).ok).toBe(true);
  });
  it("fails on a bad status, a network error, or noindex in the header or the HTML", () => {
    expect(check.page({ status: 500, headers: {}, body: "" })).toEqual({ ok: false, detail: "HTTP 500" });
    expect(check.page({ error: "timeout" })).toEqual({ ok: false, detail: "no answer (timeout)" });
    expect(check.page({ ...html(), headers: { "x-robots-tag": "noindex, nofollow" } }).detail).toBe("marked noindex");
    expect(check.page(html('<meta name="robots" content="NOINDEX"/>')).detail).toBe("marked noindex");
  });
});

describe("sitemap", () => {
  const xml = (n) => ({ status: 200, body: Array.from({ length: n }, (_, i) => `<loc>https://x.com/${i}</loc>`).join("") });
  it("passes and reports its URL count", () => {
    expect(check.sitemap(xml(24), 24)).toEqual({ ok: true, detail: "", count: 24 });
    expect(check.sitemap(xml(24), undefined).ok).toBe(true);
  });
  it("fails when it shrinks by more than 20% or is empty", () => {
    expect(check.sitemap(xml(18), 24)).toMatchObject({ ok: false, detail: "18 URLs, down from 24" });
    expect(check.sitemap(xml(20), 24).ok).toBe(true);
    expect(check.sitemap(xml(0), undefined).ok).toBe(false);
    expect(check.sitemap({ status: 404, body: "" }, 24).detail).toBe("HTTP 404");
  });
});

describe("robots", () => {
  it("passes normal rules and fails a site-wide disallow", () => {
    expect(check.robots({ status: 200, body: "User-Agent: *\nAllow: /\nDisallow: /api/\n" }).ok).toBe(true);
    expect(check.robots({ status: 200, body: "User-agent: *\nDisallow: /\n" })).toEqual({ ok: false, detail: "blocks the whole site" });
  });
});

describe("redirect", () => {
  it("passes a redirect to the real domain and fails anything else", () => {
    expect(check.redirect({ status: 308, headers: { location: "https://hanfordhvac.com/" } }, "hanfordhvac.com").ok).toBe(true);
    expect(check.redirect({ status: 200, headers: {} }, "hanfordhvac.com").detail).toBe("serves a page instead of redirecting (HTTP 200)");
    expect(check.redirect({ status: 301, headers: { location: "https://other.com/" } }, "hanfordhvac.com").ok).toBe(false);
  });
});

describe("endpoints", () => {
  it("lead form: 400 to a malformed body means the route is deployed", () => {
    expect(check.lead({ status: 400 }).ok).toBe(true);
    expect(check.lead({ status: 404 }).ok).toBe(false);
  });
  it("voice webhook: 403 unsigned is healthy, 404 means not configured", () => {
    expect(check.voice({ status: 403 }).ok).toBe(true);
    expect(check.voice({ status: 404 })).toEqual({ ok: false, detail: "phone webhook is not configured" });
  });
  it("health: reports the email and lead-address problems", () => {
    const ok = { status: 200, json: { email: "ok", leadEmail: true } };
    expect(check.health(ok).ok).toBe(true);
    expect(check.health({ status: 200, json: { email: "unknown", leadEmail: true } }).ok).toBe(true);
    expect(check.health({ status: 200, json: { email: "rejected", leadEmail: true } }).detail).toBe("email key is rejected: leads are not being sent");
    expect(check.health({ status: 200, json: { email: "missing", leadEmail: false } }).ok).toBe(false);
    expect(check.health({ status: 404 }).detail).toBe("health endpoint not answering (token unset or wrong)");
  });
});

describe("indexing", () => {
  const u = (n) => `https://x.com/${n}`;
  it("counts indexed pages and gives new pages 14 days", () => {
    const r = check.indexing([{ url: u(1), indexed: true }, { url: u(2), indexed: false }], {}, NOW);
    expect(r).toMatchObject({ ok: true, indexed: 1, total: 2 });
    expect(r.known[u(2)]).toEqual({ firstSeen: NOW, wasIndexed: false });
  });
  it("fails for a page still not indexed after 14 days, and for one that dropped out", () => {
    const known = { [u(2)]: { firstSeen: NOW - 15 * DAY, wasIndexed: false }, [u(3)]: { firstSeen: NOW - 2 * DAY, wasIndexed: true } };
    const r = check.indexing([{ url: u(1), indexed: true }, { url: u(2), indexed: false }, { url: u(3), indexed: false }], known, NOW);
    expect(r.ok).toBe(false);
    expect(r.detail).toBe("1 page dropped out of Google (/3); 1 not indexed after 14 days (/2)");
  });
  it("ignores pages whose inspection could not run", () => {
    const r = check.indexing([{ url: u(1), indexed: null }], {}, NOW);
    expect(r).toMatchObject({ ok: null, total: 0 });
  });
});

describe("daily checks", () => {
  it("domain: fails inside 30 days of expiry", () => {
    expect(check.domain(new Date(NOW + 200 * DAY).toISOString(), NOW).ok).toBe(true);
    expect(check.domain(new Date(NOW + 12 * DAY).toISOString(), NOW)).toEqual({ ok: false, detail: "domain expires in 12 days" });
    expect(check.domain(undefined, NOW).ok).toBeNull();
  });
  it("deploy: fails on a failed production deployment only", () => {
    expect(check.deploy("success").ok).toBe(true);
    expect(check.deploy("pending").ok).toBe(true);
    expect(check.deploy("failure").ok).toBe(false);
  });
  it("locked: passes only when the report page asks for a password", () => {
    expect(check.locked({ status: 401 }).ok).toBe(true);
    expect(check.locked({ status: 200 })).toEqual({ ok: false, detail: "open without a password" });
    expect(check.locked({ status: 404 })).toEqual({ ok: false, detail: "HTTP 404" });
    expect(check.locked({ error: "timeout" })).toEqual({ ok: false, detail: "no answer (timeout)" });
  });

  it("job: fails when the log is older than allowed", () => {
    expect(check.job(NOW - 3 * DAY, NOW).ok).toBe(true);
    expect(check.job(NOW - 9 * DAY, NOW)).toEqual({ ok: false, detail: "last ran 9 days ago" });
    expect(check.job(undefined, NOW).ok).toBe(false);
  });
});
