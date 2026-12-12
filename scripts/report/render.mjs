// Turns the analysed report into the vault note (Markdown) and the push line.

const num = (n) => n.toLocaleString("en-US");
const signed = (n, digits = 0) => (n > 0 ? "+" : "") + n.toFixed(digits);
const pathOf = (url) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

const withChange = (value, change) => (change === null ? value : `${value} (${change})`);

function leadCell(count) {
  if (!count) return "not measured";
  return `${count.current} (${signed(count.current - count.previous)})`;
}

function summaryRow(site) {
  if (site.status === "not-live") return `| ${site.name} | not live | | | | | |`;
  if (site.status === "error") return `| ${site.name} | failed: ${site.error} | | | | | |`;
  const { current, change } = site.scorecard;
  return [
    "",
    site.name,
    `${num(current.clicks)} (${signed(change.clicks)})`,
    withChange(num(current.impressions), change.impressionsPct === null ? null : `${signed(change.impressionsPct * 100)}%`),
    `${(current.ctr * 100).toFixed(1)}%`,
    current.impressions === 0
      ? "–"
      : withChange(current.position.toFixed(1), change.position === null ? null : signed(change.position, 1)),
    leadCell(site.leads.forms),
    leadCell(site.leads.calls),
    "",
  ]
    .join(" | ")
    .trim();
}

const MAX_UNSEEN = 10;

function siteSection(site) {
  const o = site.opportunities;
  const blocks = [
    ["Close to page one (position 5–20)", o.strikingDistance.map(queryLine)],
    ["Buried past position 20", o.buried.map(queryLine)],
    [
      "Competing pages for one query",
      o.cannibalized.map(
        (q) =>
          `- "${q.query}": ${num(q.impressions)} impressions split across ` +
          q.pages.map((p) => `${pathOf(p.page)} (${Math.round(p.share * 100)}%)`).join(", "),
      ),
    ],
    ["Losing impressions", o.decaying.map((p) => `- ${pathOf(p.page)}: ${num(p.previous)} → ${num(p.current)} impressions`)],
    [
      "Sitemap pages with no impressions",
      [
        ...o.unseenPages.slice(0, MAX_UNSEEN).map((u) => `- ${pathOf(u)}`),
        ...(o.unseenPages.length > MAX_UNSEEN ? [`- and ${o.unseenPages.length - MAX_UNSEEN} more`] : []),
      ],
    ],
  ].filter(([, lines]) => lines.length > 0);

  const body = blocks.length
    ? blocks.map(([title, lines]) => `### ${title}\n\n${lines.join("\n")}`).join("\n\n")
    : "Nothing above the thresholds this period.";
  return `## ${site.name}\n\n${healthLine(site.health)}${body}`;
}

/** From the watchdog's state (scripts/watchdog.mjs); absent when it has not run. */
function healthLine(health) {
  if (!health) return "";
  const problems = health.problems.length ? `Open problems: ${health.problems.join("; ")}.` : "No open problems.";
  return `Indexed: ${health.indexed} of ${health.total} sitemap pages. ${problems}\n\n`;
}

const queryLine = (q) =>
  `- "${q.query}": position ${q.position.toFixed(1)}, ${num(q.impressions)} impressions, ${pathOf(q.page)}`;

export function renderReport(report) {
  const { current, previous } = report.periods;
  return [
    `# Lead sites report: ${report.date}`,
    `Period ${current.start} to ${current.end}, change against ${previous.start} to ${previous.end}. A lower position number is better.`,
    [
      "| Site | Clicks | Impressions | CTR | Avg position | Form leads | Calls |",
      "|---|---|---|---|---|---|---|",
      ...report.sites.map(summaryRow),
    ].join("\n"),
    ...report.sites.filter((s) => s.status === "ok").map(siteSection),
  ].join("\n\n") + "\n";
}

export function pushBody(report) {
  return report.sites
    .filter((s) => s.status !== "not-live")
    .map((s) => {
      if (s.status === "error") return `${s.name}: failed`;
      const c = s.scorecard.current;
      const parts = [`${num(c.clicks)} clicks`, `${num(c.impressions)} impressions`];
      if (s.leads.forms) parts.push(`${s.leads.forms.current} form leads`);
      if (s.leads.calls) parts.push(`${s.leads.calls.current} calls`);
      return `${s.name}: ${parts.join(", ")}`;
    })
    .join(" · ");
}
