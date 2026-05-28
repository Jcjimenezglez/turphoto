import {
  LOCATION_CITIES,
  LOCATION_COUNTRIES,
  SELECTABLE_LOCATION_CATALOG,
  type LocationCatalogEntry,
  type LocationCity,
  type LocationCountry,
} from "@/lib/location-catalog";
import {
  getPublicCountryRoadmap,
  getRoadmapCitySlugs,
  isRoadmapNeighborhoodEnabled,
  isRoadmapSpotEnabled,
  type PublicLocationPageMode,
} from "@/lib/locations/roadmap";

export type PublicCountryPage = LocationCountry & {
  href: string;
  pageMode: PublicLocationPageMode;
};

export type PublicCityPage = LocationCity & {
  href: string;
  pageMode: PublicLocationPageMode;
};

export type PublicNeighborhoodPage = LocationCatalogEntry & {
  kind: "neighborhood";
  href: string;
  pageMode: PublicLocationPageMode;
};

export type PublicSpotPage = LocationCatalogEntry & {
  kind: "spot";
  href: string;
  pageMode: PublicLocationPageMode;
};

export function getLocationCountryHref(countrySlug: string) {
  return `/${countrySlug}`;
}

export function getLocationCityHref(city: Pick<LocationCity, "countrySlug" | "slug">) {
  return `/${city.countrySlug}/${city.slug}`;
}

export function getLocationNeighborhoodHref(
  page: Pick<LocationCatalogEntry, "countrySlug" | "citySlug" | "slug">
) {
  return `/${page.countrySlug}/${page.citySlug}/${page.slug}`;
}

export function getLocationSpotHref(
  page: Pick<LocationCatalogEntry, "countrySlug" | "citySlug" | "neighborhoodSlug" | "slug">
) {
  return `/${page.countrySlug}/${page.citySlug}/${page.neighborhoodSlug}/${page.slug}`;
}

export function getPublicCountryPages(): PublicCountryPage[] {
  return LOCATION_COUNTRIES.flatMap((country) => {
    const roadmap = getPublicCountryRoadmap(country.slug);
    if (!roadmap || !roadmap.enabled || roadmap.countryPageMode === "disabled") return [];

    return [
      {
        ...country,
        href: getLocationCountryHref(country.slug),
        pageMode: roadmap.countryPageMode,
      },
    ];
  });
}

export function getPublicCityPages(countrySlug?: string): PublicCityPage[] {
  const countries = countrySlug ? [countrySlug] : getPublicCountryPages().map((country) => country.slug);

  return countries.flatMap((slug) => {
    const roadmap = getPublicCountryRoadmap(slug);
    if (!roadmap || !roadmap.enabled || roadmap.cityPageMode === "disabled") return [];

    const allowedCities = new Set(getRoadmapCitySlugs(slug));
    return LOCATION_CITIES.filter((city) => city.countrySlug === slug && allowedCities.has(city.slug)).map((city) => ({
      ...city,
      href: getLocationCityHref(city),
      pageMode: roadmap.cityPageMode,
    }));
  });
}

export function getPublicNeighborhoodPages(countrySlug?: string, citySlug?: string): PublicNeighborhoodPage[] {
  const countries = countrySlug ? [countrySlug] : getPublicCountryPages().map((country) => country.slug);

  return countries.flatMap((slug) => {
    const roadmap = getPublicCountryRoadmap(slug);
    if (!roadmap || !roadmap.enabled || roadmap.neighborhoodPageMode === "disabled") return [];

    return SELECTABLE_LOCATION_CATALOG.filter(
      (entry) =>
        entry.kind === "neighborhood" &&
        entry.countrySlug === slug &&
        (!citySlug || entry.citySlug === citySlug) &&
        isRoadmapNeighborhoodEnabled(slug, entry.citySlug, entry.slug)
    ).map((entry) => ({
      ...entry,
      kind: "neighborhood" as const,
      href: getLocationNeighborhoodHref(entry),
      pageMode: roadmap.neighborhoodPageMode,
    }));
  });
}

export function getPublicNeighborhoodPage(countrySlug: string, citySlug: string, neighborhoodSlug: string) {
  return (
    getPublicNeighborhoodPages(countrySlug, citySlug).find((entry) => entry.slug === neighborhoodSlug) ?? null
  );
}

export function getPublicSpotPages(
  countrySlug?: string,
  citySlug?: string,
  neighborhoodSlug?: string
): PublicSpotPage[] {
  const countries = countrySlug ? [countrySlug] : getPublicCountryPages().map((country) => country.slug);

  return countries.flatMap((slug) => {
    const roadmap = getPublicCountryRoadmap(slug);
    if (!roadmap || !roadmap.enabled || roadmap.spotPageMode === "disabled") return [];

    return SELECTABLE_LOCATION_CATALOG.filter(
      (entry) =>
        entry.kind === "spot" &&
        entry.countrySlug === slug &&
        (!citySlug || entry.citySlug === citySlug) &&
        (!neighborhoodSlug || entry.neighborhoodSlug === neighborhoodSlug) &&
        isRoadmapNeighborhoodEnabled(slug, entry.citySlug, entry.neighborhoodSlug ?? "") &&
        isRoadmapSpotEnabled(slug, entry.citySlug, entry.slug)
    ).map((entry) => ({
      ...entry,
      kind: "spot" as const,
      href: getLocationSpotHref(entry),
      pageMode: roadmap.spotPageMode,
    }));
  });
}

export function getPublicSpotPage(
  countrySlug: string,
  citySlug: string,
  neighborhoodSlug: string,
  spotSlug: string
) {
  return (
    getPublicSpotPages(countrySlug, citySlug, neighborhoodSlug).find((entry) => entry.slug === spotSlug) ?? null
  );
}

export function getPublicLocationBuildSummary() {
  const countries = getPublicCountryPages();
  const cities = getPublicCityPages();
  const neighborhoods = getPublicNeighborhoodPages();
  const spots = getPublicSpotPages();

  return {
    countryCount: countries.length,
    cityCount: cities.length,
    neighborhoodCount: neighborhoods.length,
    spotCount: spots.length,
    totalPageCount: countries.length + cities.length + neighborhoods.length + spots.length,
  };
}

export function getPublicNeighborhoodStaticParams(countrySlug?: string) {
  return getPublicNeighborhoodPages(countrySlug).map((entry) => ({
    city: entry.citySlug,
    neighborhood: entry.slug,
  }));
}

export function getPublicSpotStaticParams(countrySlug?: string) {
  return getPublicSpotPages(countrySlug).map((entry) => ({
    city: entry.citySlug,
    neighborhood: entry.neighborhoodSlug!,
    spot: entry.slug,
  }));
}
