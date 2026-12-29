import type { Report } from "./data";

const num = (n: number) => n.toLocaleString("en-US");

/** The one-line Monday notification: headline numbers per live site. */
export function pushText(report: Report): string {
  return report.sites
    .flatMap((s) => {
      if (s.status !== "live") return [];
      const parts =
        "error" in s.search
          ? ["search not available"]
          : [`${num(s.search.scorecard.current.clicks)} clicks`, `${num(s.search.scorecard.current.impressions)} impressions`];
      if ("current" in s.forms) parts.push(`${s.forms.current} form leads`);
      if ("current" in s.calls) parts.push(`${s.calls.current} calls`);
      return [`${s.name}: ${parts.join(", ")}`];
    })
    .join(" · ");
}
