// Turns raw probe results into verdicts. Pure: no network, no clock.
// A response is { status, headers, body } or { error } when nothing answered.
// Each function returns { ok: true | false | null, detail }; null = could not tell.

const DAY = 86_400_000;
const PASS = { ok: true, detail: "" };
const bad = (detail) => ({ ok: false, detail });
const unreachable = (res) => (res.error ? bad(`no answer (${res.error})`) : res.status !== 200 ? bad(`HTTP ${res.status}`) : null);
const pathOf = (url) => new URL(url).pathname;

export function page(res) {
  const down = unreachable(res);
  if (down) return down;
  const header = (res.headers["x-robots-tag"] ?? "").toLowerCase();
  const meta = /<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(res.body);
  return header.includes("noindex") || meta ? bad("marked noindex") : PASS;
}

/** Also returns the URL count, which the caller stores for the next run's comparison. */
export function sitemap(res, previousCount) {
  const down = unreachable(res);
  if (down) return down;
  const count = (res.body.match(/<loc>/g) ?? []).length;
  if (count === 0) return { ...bad("sitemap is empty"), count };
  if (previousCount && count < previousCount * 0.8) return { ...bad(`${count} URLs, down from ${previousCount}`), count };
  return { ...PASS, count };
}

export function robots(res) {
  const down = unreachable(res);
  if (down) return down;
  return /^\s*disallow:\s*\/\s*$/im.test(res.body) ? bad("blocks the whole site") : PASS;
}

export function redirect(res, domain) {
  if (res.error) return bad(`no answer (${res.error})`);
  if (res.status < 300 || res.status >= 400) return bad(`serves a page instead of redirecting (HTTP ${res.status})`);
  const target = res.headers.location ?? "";
  return target.startsWith(`https://${domain}/`) ? PASS : bad(`redirects to ${target || "nowhere"}`);
}

/** POST with a malformed body: 400 proves the lead route is deployed, without creating a lead. */
export function lead(res) {
  if (res.error) return bad(`no answer (${res.error})`);
  return res.status === 400 ? PASS : bad(`lead form endpoint answered HTTP ${res.status}`);
}

/** Unsigned POST: 403 proves the webhook is configured and checking signatures. */
export function voice(res) {
  if (res.error) return bad(`no answer (${res.error})`);
  if (res.status === 403) return PASS;
  return bad(res.status === 404 ? "phone webhook is not configured" : `phone webhook answered HTTP ${res.status}`);
}

/** The private report page must exist and refuse a caller with no password. */
export function locked(res) {
  if (res.error) return bad(`no answer (${res.error})`);
  if (res.status === 401) return PASS;
  return bad(res.status === 200 ? "open without a password" : `HTTP ${res.status}`);
}

export function health(res) {
  if (res.error) return bad(`no answer (${res.error})`);
  if (res.status === 404) return bad("health endpoint not answering (token unset or wrong)");
  if (res.status !== 200 || !res.json) return bad(`health endpoint answered HTTP ${res.status}`);
  if (res.json.email === "missing") return bad("email key is not set: leads are not being sent");
  if (res.json.email === "rejected") return bad("email key is rejected: leads are not being sent");
  if (!res.json.leadEmail) return bad("no lead address is set: leads go to the site's default inbox");
  return PASS;
}

/**
 * pages: [{ url, indexed: true | false | null }] from URL Inspection (null = could not inspect).
 * known: { url: { firstSeen, wasIndexed } } from earlier runs; the updated map is returned.
 * A page fails when it dropped out after being indexed, or is still out after `graceDays`.
 */
export function indexing(pages, known, now, graceDays = 14) {
  const nextKnown = { ...known };
  const dropped = [];
  const late = [];
  let indexed = 0;
  let total = 0;
  for (const p of pages) {
    if (p.indexed === null) continue;
    total += 1;
    const before = known[p.url] ?? { firstSeen: now, wasIndexed: false };
    nextKnown[p.url] = { firstSeen: before.firstSeen, wasIndexed: before.wasIndexed || p.indexed };
    if (p.indexed) indexed += 1;
    else if (before.wasIndexed) dropped.push(pathOf(p.url));
    else if (now - before.firstSeen >= graceDays * DAY) late.push(pathOf(p.url));
  }
  const list = (paths) => `(${paths.slice(0, 5).join(", ")}${paths.length > 5 ? ", …" : ""})`;
  const parts = [
    dropped.length && `${dropped.length} page${dropped.length > 1 ? "s" : ""} dropped out of Google ${list(dropped)}`,
    late.length && `${late.length} not indexed after ${graceDays} days ${list(late)}`,
  ].filter(Boolean);
  return { ok: total === 0 ? null : parts.length === 0, detail: parts.join("; "), indexed, total, known: nextKnown };
}

export function domain(expiryIso, now) {
  if (!expiryIso) return { ok: null, detail: "" };
  const days = Math.floor((Date.parse(expiryIso) - now) / DAY);
  return days < 30 ? bad(`domain expires in ${days} days`) : PASS;
}

/** GitHub's combined commit status for main, which Vercel reports each production deploy to. */
export const deploy = (state) => (state === "failure" || state === "error" ? bad("latest production deployment failed") : PASS);

export function job(lastRunMs, now, maxDays = 8) {
  if (!lastRunMs) return bad("has never run");
  const days = Math.floor((now - lastRunMs) / DAY);
  return days > maxDays ? bad(`last ran ${days} days ago`) : PASS;
}
