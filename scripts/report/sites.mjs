// Report-side facts for each site in config/sites/registry.ts.
// property: Search Console property (null = not live yet). hanfordhvac.com is a
// domain property; the URL-prefix form is refused by the API.
// twilioNumber: the site's tracked phone line, when calls go through Twilio.
// contentFiles: the only files the content pipeline may edit for the site; the
// first is the blog file.
// vercelHost, keyPages: for the watchdog. The *.vercel.app host must redirect to the
// real domain; the key pages (home, a service, a city, a post, the calculator) must load.
// trade, classification, area: for the off-site brief (contractor prospects and pitch).
// partner: the contractor who takes the site's enquiries, once one has signed:
//   { name, licenseNumber, classification, address, phone, reviewUrl? }. null until then.
// reportPage: true on the one site that hosts the private report at /report; the
// watchdog checks it is there and locked.
export const REPORT_SITES = {
  merced: {
    name: "Merced Roofing Pros",
    property: "https://mercedroofingpro.com/",
    sitemap: "https://mercedroofingpro.com/sitemap.xml",
    twilioNumber: "+12097216269",
    contentFiles: ["lib/blogPosts.data.ts", "lib/servicePages.data.ts", "lib/cities.data.ts", "lib/config.data.ts"],
    vercelHost: "merced-roofing-pros.vercel.app",
    reportPage: true,
    trade: "roofing",
    classification: "C-39",
    area: "Merced County, CA (Merced, Atwater, Los Banos, Livingston, Chowchilla, Winton)",
    partner: null,
    keyPages: ["/", "/services/roof-repair", "/locations/atwater", "/blog/cost-of-roof-replacement-merced-ca-2026", "/calculator"],
  },
  "hanford-hvac": {
    name: "Hanford HVAC Pros",
    property: "sc-domain:hanfordhvac.com",
    sitemap: "https://hanfordhvac.com/sitemap.xml",
    twilioNumber: "+15597961710",
    contentFiles: ["blog", "services", "cities", "site"].map((f) => `config/sites/hanford-hvac/${f}.ts`),
    vercelHost: "hanford-hvac-pros.vercel.app",
    trade: "heating and air conditioning",
    classification: "C-20",
    area: "Kings County, CA (Hanford, Lemoore, Corcoran, Armona, Stratford, Kettleman City)",
    partner: null,
    keyPages: ["/", "/services/ac-repair", "/locations/hanford", "/blog/cost-of-ac-installation-hanford-ca-2026", "/calculator"],
  },
  "hanford-welding": {
    name: "Hanford Welding Pros",
    property: null,
    sitemap: null,
    twilioNumber: null,
  },
};
