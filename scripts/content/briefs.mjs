// Picks this week's one content change for a site. Pure: report data, existing post
// titles, history (brief keys of past pull requests) and the backlog are passed in.
//
// Order: 1. refresh the page behind the biggest query at position 5-20
//        2. new post for the biggest buried question no existing post targets
//        3. next unused backlog topic

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Branch-safe id for a brief; pull-request branches carry it so history can be read back. */
export const briefKey = (kind, query) => `${kind === "refresh" ? "refresh" : "post"}-${slugify(query)}`;

/** Branch a draft is pushed on; siteHistory reads the key back out of it. */
export const branchName = (slug, date, key) => `content/${slug}/${date}-${key}`;

/** From `gh pr list` rows: the keys already proposed for a site and the open pull request's URL, if any. */
export function siteHistory(prs, slug) {
  const prefix = `content/${slug}/`;
  const mine = prs.filter((pr) => pr.headRefName.startsWith(prefix));
  return {
    keys: mine.map((pr) => pr.headRefName.slice(prefix.length).replace(/^\d{4}-\d{2}-\d{2}-/, "")),
    open: mine.find((pr) => pr.state === "OPEN")?.url ?? null,
  };
}

const pathOf = (url) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

// A blog post answers a question; "roofers near me" is answered by the home page.
const QUESTION = /\b(how|what|why|when|which|cost|costs|price|prices|vs|versus|best|signs|should|can|does|worth|difference|average|checklist|guide)\b/;
const SPANISH = /[^\x00-\x7f]|\b(de|cerca|para|techos|compania)\b/;
const STOPWORDS = new Set(["a", "an", "the", "in", "of", "for", "to", "is", "does", "do", "much", "ca", "near", "me"]);

const wordsOf = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !STOPWORDS.has(w));

function usable(query, siteName) {
  const q = query.toLowerCase();
  return !SPANISH.test(q) && !q.includes(siteName.toLowerCase()) && !q.replace(/\s/g, "").includes(slugify(siteName).replace(/-/g, ""));
}

function covered(query, postTitles) {
  const need = wordsOf(query);
  return postTitles.some((title) => {
    const have = new Set(wordsOf(title));
    return need.every((w) => have.has(w));
  });
}

export function pickBrief({ siteName, opportunities, postTitles, history, backlog }) {
  const done = new Set(history);
  const fresh = (kind) => (row) => usable(row.query, siteName) && !done.has(briefKey(kind, row.query));
  const fromRow = (kind, row) => ({
    kind,
    key: briefKey(kind, row.query),
    query: row.query,
    page: pathOf(row.page),
    position: row.position,
    impressions: row.impressions,
  });

  const near = (opportunities?.strikingDistance ?? []).find(fresh("refresh"));
  if (near) return fromRow("refresh", near);

  const question = (opportunities?.buried ?? []).find(
    (row) => QUESTION.test(row.query.toLowerCase()) && !covered(row.query, postTitles) && fresh("new-post")(row),
  );
  if (question) return fromRow("new-post", question);

  const topic = backlog.find((t) => !done.has(briefKey("backlog-post", t.query)) && !covered(t.query, postTitles));
  if (topic) return { kind: "backlog-post", key: briefKey("backlog-post", topic.query), query: topic.query, title: topic.title, angle: topic.angle };

  return null;
}
