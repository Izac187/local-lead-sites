// Read-only Search Console access with plain fetch. Signs in with the login the
// installed Search Console connector holds (client file + cached refresh token); it
// never writes either file. That login stops expiring once the Google OAuth app is
// published (in "testing" mode it lapses every 7 days). A service-account key is used
// instead only when GSC_SERVICE_ACCOUNT_FILE names one: Search Console currently refuses
// to add newly created service accounts as users ("email not found").

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { serviceAccountToken } from "./serviceAccount.mjs";

// macOS blocks background jobs from ~/Documents (the read hangs forever, which stopped
// every scheduled job from 2026-12-21), so the copy in ~/.lead-sites wins when present.
const LOCAL_SECRETS = path.join(os.homedir(), ".lead-sites/gsc_client_secrets.json");
const SECRETS_FILE =
  process.env.GSC_OAUTH_SECRETS_FILE ??
  (fs.existsSync(LOCAL_SECRETS) ? LOCAL_SECRETS : path.join(os.homedir(), "Documents/gsc_client_secrets.json"));
const TOKEN_FILE = path.join(os.homedir(), ".gsc-mcp/oauth-token.json");
const TIMEOUT_MS = 30_000; // a request with no timeout once hung a scheduled run for a week

/** Exchanges an OAuth refresh token for a one-hour access token. */
export async function oauthToken({ client_id, client_secret, refresh_token }, fetchImpl = fetch) {
  const res = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ client_id, client_secret, refresh_token, grant_type: "refresh_token" }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = await res.json();
  if (body.error === "invalid_grant") {
    throw new Error("Search Console login expired; sign in again through the Search Console connector");
  }
  if (!res.ok) throw new Error(`Google token refresh: HTTP ${res.status} ${body.error ?? ""}`);
  return body.access_token;
}

export async function accessToken() {
  const keyFile = process.env.GSC_SERVICE_ACCOUNT_FILE;
  if (keyFile) return serviceAccountToken(fs.readFileSync(keyFile, "utf8"));
  const secrets = JSON.parse(fs.readFileSync(SECRETS_FILE, "utf8"));
  const { client_id, client_secret } = secrets.installed ?? secrets.web;
  const { refresh_token } = JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));
  return oauthToken({ client_id, client_secret, refresh_token });
}

async function query(token, property, period, dimensions) {
  const rows = [];
  for (let startRow = 0; ; startRow += 25000) {
    const res = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ startDate: period.start, endDate: period.end, dimensions, rowLimit: 25000, startRow }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) throw new Error(`Search Console ${property}: HTTP ${res.status}`);
    const batch = (await res.json()).rows ?? [];
    rows.push(...batch);
    if (batch.length < 25000) return rows;
  }
}

const EMPTY = { clicks: 0, impressions: 0, ctr: 0, position: 0 };

/** Everything the report needs for one property. Totals are queried without
 *  dimensions so they match the Search Console UI (query rows omit anonymised queries). */
export async function fetchSiteData(token, property, periods) {
  const totals = async (p) => (await query(token, property, p, []))[0] ?? EMPTY;
  const pages = async (p) =>
    (await query(token, property, p, ["page"])).map((r) => ({ page: r.keys[0], clicks: r.clicks, impressions: r.impressions }));
  const [curTotals, prevTotals, curPages, prevPages, queryPages] = await Promise.all([
    totals(periods.current),
    totals(periods.previous),
    pages(periods.current),
    pages(periods.previous),
    query(token, property, periods.current, ["query", "page"]),
  ]);
  return {
    totals: { current: curTotals, previous: prevTotals },
    pages: { current: curPages, previous: prevPages },
    queryPages: queryPages.map((r) => ({
      query: r.keys[0],
      page: r.keys[1],
      clicks: r.clicks,
      impressions: r.impressions,
      position: r.position,
    })),
  };
}
