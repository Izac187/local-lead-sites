// Cached loaders for the report page. Search Console data lags by days, so 15 minutes
// keeps the page quick without making it stale; indexing is cached for a day because
// URL Inspection has a daily quota.
import { unstable_cache } from "next/cache";
import { parseSitemap } from "@/scripts/report/analyze.mjs";
import { REPORT_SITES } from "@/scripts/report/sites.mjs";
import { buildReport, depsFromEnv, pacificToday, type Report, type SiteInput } from "./data";
import { indexedCount, type Indexed } from "./indexing";

export const reportSites = (): SiteInput[] =>
  Object.entries(REPORT_SITES as Record<string, Omit<SiteInput, "slug">>).map(([slug, s]) => ({
    slug,
    name: s.name,
    property: s.property,
    sitemap: s.sitemap,
    twilioNumber: s.twilioNumber,
  }));

export const freshReport = (): Promise<Report> => buildReport(reportSites(), pacificToday(), depsFromEnv(process.env));

export const cachedReport = unstable_cache(freshReport, ["lead-report"], { revalidate: 900 });

// Failures are thrown inside the cached function so they are never cached for a day.
const inspectSite = unstable_cache(
  async (slug: string): Promise<Indexed> => {
    const site = reportSites().find((s) => s.slug === slug);
    if (!site?.property || !site.sitemap) throw new Error("site is not live");
    const deps = depsFromEnv(process.env);
    const [token, xml] = await Promise.all([deps.token(), deps.sitemap(site.sitemap)]);
    const result = await indexedCount(token, site.property, parseSitemap(xml));
    if (result.total === 0) throw new Error("Google did not answer for any page");
    return result;
  },
  ["lead-report-indexed"],
  { revalidate: 86_400 },
);

export const cachedIndexed = (slug: string): Promise<Indexed | { error: string }> =>
  inspectSite(slug).catch((err) => ({ error: err instanceof Error ? err.message : String(err) }));
