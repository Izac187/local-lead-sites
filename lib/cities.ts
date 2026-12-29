// Public API — unchanged for all consumers. Cities come from the active site.
import { getActiveSite } from "@/lib/site";
import { siteConfig } from "@/lib/config";
import type { CityData } from "@/lib/cities.data";
export type { CityData } from "@/lib/cities.data";

export const cities: CityData[] = getActiveSite().cities;

export function getCityBySlug(slug: string): CityData | undefined {
  return cities.find((c) => c.citySlug === slug);
}

export function getAllCitySlugs(): string[] {
  return cities.map((c) => c.citySlug);
}

const homeCitySlug = (): string | undefined => siteConfig.homeCity?.slug;

/** Where a city's page lives. The home city has no page of its own: the homepage is it. */
export function cityPath(slug: string): string {
  return slug === homeCitySlug() ? "/" : `/locations/${slug}`;
}

/** Slugs that have a page under /locations: every city except the home city. */
export function getCityPageSlugs(): string[] {
  return getAllCitySlugs().filter((slug) => slug !== homeCitySlug());
}
