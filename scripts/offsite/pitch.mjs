// One-page pitch to a contractor, built only from the weekly report's figures.
// Pure. A source the report could not measure is shown as "not measured", never zero,
// and nothing here promises future results.

const num = (n) => n.toLocaleString("en-US");
const leadCell = (count) => (count ? num(count.current) : "not measured");

export function renderPitch(site, siteReport, periods) {
  if (siteReport?.status !== "ok") throw new Error(`no report data for ${site.name}; run the weekly report first`);
  const domain = new URL(site.sitemap).host;
  const { current } = siteReport.scorecard;
  const queries = [...siteReport.opportunities.strikingDistance, ...siteReport.opportunities.buried]
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 8)
    .map((q) => `- "${q.query}": ${num(q.impressions)} times, average position ${q.position.toFixed(1)}`);

  return [
    `# ${domain}: ${site.trade} leads in ${site.area}`,
    `${domain} is a local ${site.trade} website that homeowners in ${site.area} find through Google. Enquiries from its form and phone line can go to one contractor.`,
    `## The last 28 days (${periods.current.start} to ${periods.current.end})`,
    [
      "| Measure | Figure |",
      "|---|---|",
      `| Times shown in Google search | ${num(current.impressions)} |`,
      `| Visits from Google search | ${num(current.clicks)} |`,
      `| Average position | ${current.impressions ? current.position.toFixed(1) : "–"} |`,
      `| Form enquiries | ${leadCell(siteReport.leads.forms)} |`,
      `| Phone calls | ${leadCell(siteReport.leads.calls)} |`,
    ].join("\n"),
    "Figures are from Google Search Console and the site's own enquiry records for that period. They describe the past; they are not a forecast.",
    "## Searches the site shows for",
    queries.length ? queries.join("\n") : "No search with enough volume to list yet.",
    "## What renting the site includes",
    "- Every form enquiry emailed to you as it arrives, and calls forwarded to your phone.\n- One contractor per site: enquiries are not shared or resold.\n- The site is maintained and improved each week at no extra cost to you.",
  ].join("\n\n") + "\n";
}
