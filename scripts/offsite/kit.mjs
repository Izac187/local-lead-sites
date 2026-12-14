// Listing and review kit for a site's contractor partner. Pure. Everything in it is
// about the contractor's own business and real customers, so it refuses to render
// until the partner's details are filled in (scripts/report/sites.mjs → partner).
// Google Business Profile is deliberately not covered (owner decision 2026-12-11).

const REQUIRED = ["name", "licenseNumber", "classification", "address", "phone"];

// Priority order: search engines' own listings first, then the directories homeowners use.
const DIRECTORIES = [
  ["Bing Places", "https://www.bingplaces.com"],
  ["Apple Business Connect", "https://businessconnect.apple.com"],
  ["Yelp", "https://biz.yelp.com"],
  ["Nextdoor", "https://business.nextdoor.com"],
  ["Better Business Bureau", "https://www.bbb.org/get-listed"],
  ["Angi", "https://www.angi.com/pro"],
  ["Local chamber of commerce", "the chamber for the contractor's home city"],
];

export function renderKit(site) {
  const partner = site.partner;
  if (!partner) throw new Error(`${site.name} has no partner; add one in scripts/report/sites.mjs first`);
  const missing = REQUIRED.filter((k) => !partner[k]);
  if (missing.length) throw new Error(`partner for ${site.name} is missing: ${missing.join(", ")}`);

  const domain = new URL(site.sitemap).host;
  const reviews = partner.reviewUrl
    ? [
        "Send only to customers whose job is finished and paid, once each. Do not offer anything in return, and do not ask only the happy ones.",
        `Text:\n\n> Hi, this is ${partner.name}. Thanks for having us out. If you have a minute, an honest review helps other homeowners find us: ${partner.reviewUrl}`,
        `Email:\n\n> Subject: How did we do?\n>\n> Thank you for choosing ${partner.name} for your ${site.trade} work. If you can spare a minute, we would be grateful for an honest review here: ${partner.reviewUrl}\n>\n> If anything was not right, reply to this email and we will fix it.`,
      ].join("\n\n")
    : "No review link on file yet. Add `reviewUrl` to the partner details to get the review-request messages.";

  return [
    `# Listing and review kit: ${partner.name}`,
    `For the contractor who takes the enquiries from ${domain}. These listings and reviews are the contractor's own; create each from the contractor's account.`,
    "## Business details to paste, exactly the same everywhere",
    `${partner.name}\n${partner.address}\n${partner.phone}\n\nCSLB licence ${partner.classification} #${partner.licenseNumber}\nWebsite: https://${domain}/`,
    "The same spelling, address format and phone number on every listing is what makes them count. California requires the licence number in a contractor's advertising, listings included.",
    "## Listings, in this order",
    DIRECTORIES.map(([name, where], i) => `${i + 1}. ${name}: ${where}`).join("\n"),
    "## Asking for reviews",
    reviews,
  ].join("\n\n") + "\n";
}
