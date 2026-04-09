import { LOCATION_CITIES } from "@/lib/location-catalog";

export type PublicLocationPageMode = "static" | "isr" | "dynamic" | "disabled";

export type PublicCountryRoadmap = {
  enabled: boolean;
  countryPageMode: PublicLocationPageMode;
  cityPageMode: PublicLocationPageMode;
  neighborhoodPageMode: PublicLocationPageMode;
  spotPageMode: PublicLocationPageMode;
  legacyLightingPageMode?: PublicLocationPageMode;
  legacyEvergreenPageMode?: PublicLocationPageMode;
  includedCitySlugs: readonly string[];
  excludedCitySlugs?: readonly string[];
  excludedNeighborhoodSlugsByCity?: Readonly<Record<string, readonly string[]>>;
  excludedSpotSlugsByCity?: Readonly<Record<string, readonly string[]>>;
};

function getCitySlugs(countrySlug: string) {
  return LOCATION_CITIES.filter((city) => city.countrySlug === countrySlug).map((city) => city.slug);
}

const USA_CITY_SLUGS = getCitySlugs("usa");
const CANADA_CITY_SLUGS = getCitySlugs("canada");

/**
 * Source of truth for the upcoming geo migration.
 *
 * Rules:
 * - Remove cities/locations/spots from this roadmap before deleting old route code.
 * - Keep route rendering strategy here so build cost stays explicit.
 * - Legacy USA-only page families stay disabled by default in the new model.
 */
export const LOCATION_PUBLIC_ROADMAP: Readonly<Record<string, PublicCountryRoadmap>> = {
  usa: {
    enabled: true,
    countryPageMode: "static",
    cityPageMode: "static",
    neighborhoodPageMode: "dynamic",
    spotPageMode: "dynamic",
    legacyLightingPageMode: "disabled",
    legacyEvergreenPageMode: "disabled",
    includedCitySlugs: USA_CITY_SLUGS,
    excludedCitySlugs: [],
    excludedNeighborhoodSlugsByCity: {},
    excludedSpotSlugsByCity: {},
  },
  canada: {
    enabled: true,
    countryPageMode: "static",
    cityPageMode: "static",
    neighborhoodPageMode: "dynamic",
    spotPageMode: "dynamic",
    includedCitySlugs: CANADA_CITY_SLUGS,
    excludedCitySlugs: [],
    excludedNeighborhoodSlugsByCity: {},
    excludedSpotSlugsByCity: {},
  },
} as const;

export function getPublicCountryRoadmap(countrySlug: string) {
  return LOCATION_PUBLIC_ROADMAP[countrySlug] ?? null;
}

export function getRoadmapCitySlugs(countrySlug: string) {
  const roadmap = getPublicCountryRoadmap(countrySlug);
  if (!roadmap || !roadmap.enabled) return [];

  const excluded = new Set(roadmap.excludedCitySlugs ?? []);
  return roadmap.includedCitySlugs.filter((slug) => !excluded.has(slug));
}

export function isRoadmapCityEnabled(countrySlug: string, citySlug: string) {
  return getRoadmapCitySlugs(countrySlug).includes(citySlug);
}

export function isRoadmapNeighborhoodEnabled(
  countrySlug: string,
  citySlug: string,
  neighborhoodSlug: string
) {
  if (!isRoadmapCityEnabled(countrySlug, citySlug)) return false;
  const roadmap = getPublicCountryRoadmap(countrySlug);
  const excluded = new Set(roadmap?.excludedNeighborhoodSlugsByCity?.[citySlug] ?? []);
  return !excluded.has(neighborhoodSlug);
}

export function isRoadmapSpotEnabled(countrySlug: string, citySlug: string, spotSlug: string) {
  if (!isRoadmapCityEnabled(countrySlug, citySlug)) return false;
  const roadmap = getPublicCountryRoadmap(countrySlug);
  const excluded = new Set(roadmap?.excludedSpotSlugsByCity?.[citySlug] ?? []);
  return !excluded.has(spotSlug);
}
