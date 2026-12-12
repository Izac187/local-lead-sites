// Pure helpers for the off-site brief: read an agent's JSON answer, keep what is new,
// and render the vault notes. No network, no files.

/** The JSON array inside an agent's final message, or [] when there is none. */
export function parseList(text) {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end <= start) return [];
  try {
    const list = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** A page's identity for history: host without www, plus path without a trailing slash. */
export function pageKey(url) {
  try {
    const u = new URL(url);
    return u.host.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

/** Up to `limit` opportunities that have a real link and a drafted message and were not offered before. */
export function pickNew(found, seenKeys, limit) {
  const seen = new Set(seenKeys);
  const kept = [];
  for (const item of found) {
    const key = item?.url && pageKey(item.url);
    if (!key || !item.message || seen.has(key)) continue;
    seen.add(key);
    kept.push(item);
    if (kept.length === limit) break;
  }
  return kept;
}

const quote = (text) => String(text).split("\n").map((l) => `> ${l}`).join("\n");
const cell = (v) => String(v ?? "").replace(/\|/g, "/").replace(/\s+/g, " ").trim();

export function renderLinkBrief(date, sites) {
  const sections = sites.map(({ name, items }) => {
    if (items.length === 0) return `## ${name}\n\nNothing new this month.`;
    const blocks = items.map(
      (it, i) => `### ${i + 1}. ${it.name}\n\n- Page: ${it.url}\n- Why it fits: ${it.why}\n- What to offer: ${it.offer}\n\nDraft message:\n\n${quote(it.message)}`,
    );
    return `## ${name}\n\n${blocks.join("\n\n")}`;
  });
  return [
    `# Lead sites off-site brief: ${date}`,
    "Link opportunities found this month, each with a drafted message. Nothing has been sent: read the page, edit the message, and send it yourself. Pages offered here are not offered again.",
    ...sections,
  ].join("\n\n") + "\n";
}

export function renderProspects(date, siteName, classification, contractors, pitch) {
  const rows = contractors.map((c) => `| ${[c.name, c.license, c.city, c.phone, c.website, c.note].map(cell).join(" | ")} |`);
  return [
    `# Contractor prospects for ${siteName}: ${date}`,
    `Found by web research, not verified. Check every ${classification} licence at https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx (active, right classification, no open discipline) before you contact anyone. Nothing has been sent.`,
    ["| Contractor | Licence | City | Phone | Website | Note |", "|---|---|---|---|---|---|", ...rows].join("\n"),
    "---",
    pitch,
  ].join("\n\n") + "\n";
}
