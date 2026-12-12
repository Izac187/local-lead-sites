import { describe, expect, it } from "vitest";
import { renderKit } from "./kit.mjs";

const site = { name: "Merced Roofing Pros", sitemap: "https://mercedroofingpro.com/sitemap.xml", trade: "roofing" };
const partner = {
  name: "Acme Roofing Inc.",
  licenseNumber: "123456",
  classification: "C-39",
  address: "100 Main St, Merced, CA 95340",
  phone: "(209) 555-0100",
  reviewUrl: "https://reviews.example/acme",
};

describe("renderKit", () => {
  it("refuses to render for a site with no contractor", () => {
    expect(() => renderKit({ ...site, partner: null })).toThrow(/no partner/);
    expect(() => renderKit(site)).toThrow(/no partner/);
  });

  it("names every missing detail instead of rendering a kit with gaps", () => {
    expect(() => renderKit({ ...site, partner: { name: "Acme" } })).toThrow(/licenseNumber, classification, address, phone/);
  });

  const md = renderKit({ ...site, partner });

  it("gives the contractor's exact name, address and phone to paste into listings", () => {
    expect(md).toContain("Acme Roofing Inc.\n100 Main St, Merced, CA 95340\n(209) 555-0100");
    expect(md).toContain("CSLB licence C-39 #123456");
  });

  it("lists directories in priority order and has no Google Business Profile section", () => {
    expect(md.indexOf("Bing Places")).toBeLessThan(md.indexOf("Yelp"));
    expect(md).not.toMatch(/google business profile/i);
  });

  it("includes a review request that points at the contractor's own review link", () => {
    expect(md).toContain("https://reviews.example/acme");
    expect(md).toMatch(/only to customers whose job is finished/i);
  });

  it("leaves the review section out when the contractor has no review link yet", () => {
    const { reviewUrl, ...noLink } = partner;
    expect(renderKit({ ...site, partner: noLink })).toContain("No review link on file yet");
  });
});
