// Pure analysis for the weekly report. No network, no clock: everything is passed in.
// Row shapes: query×page rows { query, page, clicks, impressions, position },
// page rows { page, clicks, impressions }.

const DAY = 86_400_000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Two adjacent windows of `days`, the newer ending `lag` days before `today` (Search Console lags 2-3 days). */
export function periods(today, { days = 28, lag = 3 } = {}) {
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - lag * DAY;
  const start = end - (days - 1) * DAY;
  return {
    current: { start: iso(start), end: iso(end) },
    previous: { start: iso(start - days * DAY), end: iso(start - DAY) },
  };
}

export function scorecard(current, previous) {
  const both = current.impressions > 0 && previous.impressions > 0;
  return {
    current,
    previous,
    change: {
      clicks: current.clicks - previous.clicks,
      impressions: current.impressions - previous.impressions,
      impressionsPct: previous.impressions > 0 ? (current.impressions - previous.impressions) / previous.impressions : null,
      position: both ? current.position - previous.position : null,
    },
  };
}

/** Roll query×page rows up to one entry per query, pages biggest first. */
function byQuery(rows) {
  const map = new Map();
  for (const r of rows) {
    const q = map.get(r.query) ?? { query: r.query, clicks: 0, impressions: 0, weighted: 0, pages: [] };
    q.clicks += r.clicks;
    q.impressions += r.impressions;
    q.weighted += r.position * r.impressions;
    q.pages.push({ page: r.page, impressions: r.impressions, position: r.position });
    map.set(r.query, q);
  }
  return [...map.values()].map(({ weighted, ...q }) => ({
    ...q,
    position: q.impressions > 0 ? weighted / q.impressions : 0,
    pages: q.pages.sort((a, b) => b.impressions - a.impressions),
  }));
}

function queriesInRange(rows, inRange, { minImpressions = 10, limit = 5 } = {}) {
  return byQuery(rows)
    .filter((q) => q.impressions >= minImpressions && inRange(q.position))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit)
    .map(({ pages, ...q }) => ({ ...q, page: pages[0].page }));
}

/** Queries averaging position 5-20: closest to page-one traffic. */
export const strikingDistance = (rows, opts) => queriesInRange(rows, (p) => p >= 5 && p <= 20, opts);

/** Queries with demand where the site sits past position 20: a page is missing or weak. */
export const buried = (rows, opts) => queriesInRange(rows, (p) => p > 20, opts);

/** Queries where two or more pages each take at least `minShare` of the impressions. */
export function cannibalized(rows, { minImpressions = 10, minShare = 0.2, limit = 5 } = {}) {
  return byQuery(rows)
    .filter((q) => q.impressions >= minImpressions)
    .map((q) => ({
      query: q.query,
      impressions: q.impressions,
      pages: q.pages
        .map((p) => ({ page: p.page, share: p.impressions / q.impressions }))
        .filter((p) => p.share >= minShare),
    }))
    .filter((q) => q.pages.length >= 2)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit);
}

/** Pages whose impressions fell by at least `minDrop` against the prior period, worst first. */
export function decaying(currentPages, previousPages, { minPrevImpressions = 20, minDrop = 0.3, limit = 5 } = {}) {
  const now = new Map(currentPages.map((p) => [p.page, p.impressions]));
  return previousPages
    .filter((p) => p.impressions >= minPrevImpressions)
    .map((p) => {
      const current = now.get(p.page) ?? 0;
      return { page: p.page, previous: p.impressions, current, drop: (p.impressions - current) / p.impressions };
    })
    .filter((p) => p.drop >= minDrop)
    .sort((a, b) => b.drop - a.drop)
    .slice(0, limit);
}

export function parseSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}

const bare = (url) => url.replace(/\/+$/, "");

/** Sitemap URLs that drew no impressions in the period: most likely not indexed. */
export function unseenPages(sitemapUrls, currentPages) {
  const seen = new Set(currentPages.filter((p) => p.impressions > 0).map((p) => bare(p.page)));
  return sitemapUrls.filter((url) => !seen.has(bare(url)));
}
