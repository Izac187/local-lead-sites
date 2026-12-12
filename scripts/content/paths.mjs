// The only files a content draft may touch, per site. Enforced against the diff
// after the agent runs, so a draft cannot change code or another site.
import { REPORT_SITES } from "../report/sites.mjs";

export const allowedPaths = (slug) => REPORT_SITES[slug]?.contentFiles ?? [];

/** Returns the changed files that are outside the site's content files (empty = ok). */
export function checkDiff(changedFiles, slug) {
  const allowed = new Set(allowedPaths(slug));
  return changedFiles.filter((f) => !allowed.has(f));
}
