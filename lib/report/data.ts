// Assembles the live report shown at /report: Search Console numbers, form leads and
// calls for every site, plus ranked search opportunities. The analysis itself is the
// tested code in scripts/report/; this file only gathers the inputs and makes sure one
// failing source never hides the others.
import {
  buried,
  cannibalized,
  decaying,
  parseSitemap,
  periods as makePeriods,
  scorecard,
  strikingDistance,
  unseenPages,
} from "@/scripts/report/analyze.mjs";
import { fetchSiteData, oauthToken } from "@/scripts/report/gsc.mjs";
import { countFormLeads, countInPeriod, fetchCallDates, fetchCallLog, fetchSentEmails } from "@/scripts/report/leads.mjs";
import { serviceAccountToken } from "@/scripts/report/serviceAccount.mjs";

export interface Period {
  start: string;
  end: string;
}
export interface Periods {
  current: Period;
  previous: Period;
}
export interface Totals {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}
export interface SiteData {
  totals: { current: Totals; previous: Totals };
  pages: { current: PageRow[]; previous: PageRow[] };
  queryPages: { query: string; page: string; clicks: number; impressions: number; position: number }[];
}
interface PageRow {
  page: string;
  clicks: number;
  impressions: number;
}
export interface SentEmail {
  id: string;
  subject?: string;
  created_at: string;
}
export interface SiteInput {
  slug: string;
  name: string;
  property: string | null;
  sitemap: string | null;
  twilioNumber: string | null;
}

/** A lead count for both periods, or why it could not be read. */
export type Count = { current: number; previous: number } | { unavailable: string };

export interface Search {
  scorecard: {
    current: Totals;
    previous: Totals;
    change: { clicks: number; impressions: number; impressionsPct: number | null; position: number | null };
  };
  opportunities: {
    strikingDistance: QueryRow[];
    buried: QueryRow[];
    cannibalized: { query: string; impressions: number; pages: { page: string; share: number }[] }[];
    decaying: { page: string; previous: number; current: number; drop: number }[];
    unseenPages: string[];
  };
}
export interface QueryRow {
  query: string;
  clicks: number;
  impressions: number;
  position: number;
  page: string;
}

/** One inbound call to a site's tracking number. */
export interface CallEntry {
  start: string;
  from: string;
  seconds: number;
  outcome: string;
}

export type SiteReport =
  | { slug: string; name: string; status: "not-live" }
  | {
      slug: string;
      name: string;
      status: "live";
      search: Search | { error: string };
      forms: Count;
      calls: Count;
      recentCalls: CallEntry[] | { unavailable: string };
    };

export interface Report {
  date: string;
  fetchedAt: string;
  periods: Periods;
  sites: SiteReport[];
}

/** Where the numbers come from. A source that is not set up is null. */
export interface Deps {
  token: () => Promise<string>;
  siteData: (token: string, property: string, periods: Periods) => Promise<SiteData>;
  sitemap: (url: string) => Promise<string>;
  sentEmails: ((since: string) => Promise<SentEmail[]>) | null;
  callDates: ((number: string, since: string) => Promise<string[]>) | null;
  callLog: ((number: string, since: string) => Promise<CallEntry[]>) | null;
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

export async function buildReport(sites: SiteInput[], today: Date, deps: Deps): Promise<Report> {
  const periods: Periods = makePeriods(today);
  const since = periods.previous.start;
  const names = sites.map((s) => s.name);

  // One Google token and one Resend listing serve every site.
  const token = deps.token();
  token.catch(() => {}); // each site reports the failure itself
  const emails = deps.sentEmails ? deps.sentEmails(since).then((e) => ({ emails: e }), (err) => ({ error: message(err) })) : null;

  async function search(site: SiteInput & { property: string; sitemap: string | null }): Promise<Search | { error: string }> {
    try {
      const [data, xml] = await Promise.all([
        deps.siteData(await token, site.property, periods),
        site.sitemap ? deps.sitemap(site.sitemap) : Promise.resolve(""),
      ]);
      return {
        scorecard: scorecard(data.totals.current, data.totals.previous),
        opportunities: {
          strikingDistance: strikingDistance(data.queryPages),
          buried: buried(data.queryPages),
          cannibalized: cannibalized(data.queryPages),
          decaying: decaying(data.pages.current, data.pages.previous),
          unseenPages: unseenPages(parseSitemap(xml), data.pages.current),
        },
      };
    } catch (err) {
      return { error: message(err) };
    }
  }

  async function forms(site: SiteInput): Promise<Count> {
    if (!emails) return { unavailable: "not set up" };
    const listed = await emails;
    if ("error" in listed) return { unavailable: listed.error };
    return {
      current: countFormLeads(listed.emails, names, periods.current)[site.name],
      previous: countFormLeads(listed.emails, names, periods.previous)[site.name],
    };
  }

  async function calls(site: SiteInput): Promise<Count> {
    if (!site.twilioNumber) return { unavailable: "no tracked number" };
    if (!deps.callDates) return { unavailable: "not set up" };
    try {
      const dates = await deps.callDates(site.twilioNumber, since);
      return { current: countInPeriod(dates, periods.current), previous: countInPeriod(dates, periods.previous) };
    } catch (err) {
      return { unavailable: message(err) };
    }
  }

  async function recentCalls(site: SiteInput): Promise<CallEntry[] | { unavailable: string }> {
    if (!site.twilioNumber) return { unavailable: "no tracked number" };
    if (!deps.callLog) return { unavailable: "not set up" };
    try {
      return await deps.callLog(site.twilioNumber, since);
    } catch (err) {
      return { unavailable: message(err) };
    }
  }

  const reports = await Promise.all(
    sites.map(async (site): Promise<SiteReport> => {
      const { slug, name, property } = site;
      if (!property) return { slug, name, status: "not-live" };
      const [s, f, c, r] = await Promise.all([search({ ...site, property }), forms(site), calls(site), recentCalls(site)]);
      return { slug, name, status: "live", search: s, forms: f, calls: c, recentCalls: r };
    }),
  );

  return { date: today.toISOString().slice(0, 10), fetchedAt: new Date().toISOString(), periods, sites: reports };
}

type Env = Record<string, string | undefined>;

/**
 * How the page signs in to Google: the owner's OAuth login (three settings), or a
 * service-account key when one is set. Throws when neither is configured.
 */
export function googleToken(env: Env, sources = { oauthToken, serviceAccountToken }): Promise<string> {
  const { GSC_SERVICE_ACCOUNT_JSON: key, GSC_OAUTH_CLIENT_ID: client_id, GSC_OAUTH_CLIENT_SECRET: client_secret, GSC_OAUTH_REFRESH_TOKEN: refresh_token } = env;
  if (key) return sources.serviceAccountToken(key);
  if (client_id && client_secret && refresh_token) return sources.oauthToken({ client_id, client_secret, refresh_token });
  return Promise.reject(new Error("Search Console access is not set up"));
}

/** Real sources, from the Vercel project's settings. Missing keys leave that source "not set up". */
export function depsFromEnv(env: Env): Deps {
  const { RESEND_REPORT_API_KEY: resend, TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: twilio } = env;
  return {
    token: () => googleToken(env),
    siteData: fetchSiteData,
    sitemap: async (url) => {
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`sitemap HTTP ${res.status}`);
      return res.text();
    },
    sentEmails: resend ? (since) => fetchSentEmails(resend, since) : null,
    callDates: sid && twilio ? (number, since) => fetchCallDates(sid, twilio, number, since) : null,
    callLog: sid && twilio ? (number, since) => fetchCallLog(sid, twilio, number, since) : null,
  };
}

/** Today's date in California, as the Monday report used. */
export function pacificToday(now = new Date()): Date {
  return new Date(now.toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }));
}
