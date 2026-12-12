// Report-side facts for each site in config/sites/registry.ts.
// property: Search Console property (null = not live yet). hanfordhvac.com is a
// domain property; the URL-prefix form is refused by the API.
// twilioNumber: the site's tracked phone line, when calls go through Twilio.
// contentFiles: the only files the content pipeline may edit for the site; the
// first is the blog file.
export const REPORT_SITES = {
  merced: {
    name: "Merced Roofing Pros",
    property: "https://mercedroofingpro.com/",
    sitemap: "https://mercedroofingpro.com/sitemap.xml",
    twilioNumber: null,
    contentFiles: ["lib/blogPosts.data.ts", "lib/servicePages.data.ts", "lib/cities.data.ts", "lib/config.data.ts"],
  },
  "hanford-hvac": {
    name: "Hanford HVAC Pros",
    property: "sc-domain:hanfordhvac.com",
    sitemap: "https://hanfordhvac.com/sitemap.xml",
    twilioNumber: "+15597961710",
    contentFiles: ["blog", "services", "cities", "site"].map((f) => `config/sites/hanford-hvac/${f}.ts`),
  },
};
