import { describe, expect, it } from "vitest";
import { cityPath, getAllCitySlugs, getCityPageSlugs } from "./cities";
import { siteConfig } from "./config";

// The default site (Merced) uses its homepage as the Merced city page.
describe("home city", () => {
  it("is configured for the default site and exists in its city list", () => {
    expect(siteConfig.homeCity?.slug).toBe("merced");
    expect(getAllCitySlugs()).toContain("merced");
  });
  it("sends links for the home city to the homepage and other cities to their pages", () => {
    expect(cityPath("merced")).toBe("/");
    expect(cityPath("atwater")).toBe("/locations/atwater");
  });
  it("gives every city but the home city a page", () => {
    expect(getCityPageSlugs()).not.toContain("merced");
    expect(getCityPageSlugs()).toContain("planada");
    expect(getCityPageSlugs().length).toBe(getAllCitySlugs().length - 1);
  });
  it("links from the home-city section point at routes that exist", () => {
    for (const { href } of siteConfig.homeCity?.links ?? []) expect(href).toMatch(/^\/(services(\/[a-z-]+)?|locations)$/);
  });
});
