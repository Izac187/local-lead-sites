// Report-side facts for each site in config/sites/registry.ts.
// property: Search Console property (null = not live yet). hanfordhvac.com is a
// domain property; the URL-prefix form is refused by the API.
// twilioNumber: the site's tracked phone line, when calls go through Twilio.
export const REPORT_SITES = {
  merced: {
    name: "Merced Roofing Pros",
    property: "https://mercedroofingpro.com/",
    sitemap: "https://mercedroofingpro.com/sitemap.xml",
    twilioNumber: null,
  },
  "hanford-hvac": {
    name: "Hanford HVAC Pros",
    property: "sc-domain:hanfordhvac.com",
    sitemap: "https://hanfordhvac.com/sitemap.xml",
    twilioNumber: "+15597961710",
  },
};
