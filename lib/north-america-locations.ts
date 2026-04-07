import { CANADA_CITIES } from "./location-regions/canada";
import { US_MIDWEST_CITIES } from "./location-regions/us-midwest";
import { US_NORTHEAST_CITIES } from "./location-regions/us-northeast";
import { US_SOUTH_CITIES } from "./location-regions/us-south";
import { US_WEST_CITIES } from "./location-regions/us-west";
import type { CuratedLocationCity } from "./location-regions/shared";

export type {
  CuratedLocationCity,
  CuratedLocationNeighborhood,
  CuratedLocationSpot,
} from "./location-regions/shared";

export const CURATED_NORTH_AMERICA_CITIES: CuratedLocationCity[] = [
  ...US_NORTHEAST_CITIES,
  ...US_SOUTH_CITIES,
  ...US_MIDWEST_CITIES,
  ...US_WEST_CITIES,
  ...CANADA_CITIES,
];

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

function buildPrioritySlugs(countrySlug: CuratedLocationCity["countrySlug"]) {
  return unique(
    CURATED_NORTH_AMERICA_CITIES.filter((city) => city.countrySlug === countrySlug).map((city) => city.slug)
  );
}

export const CURATED_CITY_PRIORITY_SLUGS_BY_COUNTRY = {
  usa: buildPrioritySlugs("usa"),
  canada: buildPrioritySlugs("canada"),
} as const;

export const CURATED_FEATURED_NEIGHBORHOOD_SLUGS_BY_CITY = Object.fromEntries(
  CURATED_NORTH_AMERICA_CITIES.map((curatedCity) => [
    curatedCity.slug,
    curatedCity.neighborhoods.slice(0, 2).map((entry) => entry.slug),
  ])
) as Record<string, readonly string[]>;

export const CURATED_FEATURED_SPOT_SLUGS_BY_CITY = Object.fromEntries(
  CURATED_NORTH_AMERICA_CITIES.map((curatedCity) => [
    curatedCity.slug,
    curatedCity.neighborhoods.flatMap((entry) => entry.spots.slice(0, 2).map((spot) => spot.slug)).slice(0, 4),
  ])
) as Record<string, readonly string[]>;
