import {
  getLocationCatalogEntryBySlug,
} from "@/lib/location-catalog";
import {
  getLocationNeighborhoodHref,
  getLocationSpotHref,
} from "@/lib/locations/public-pages";

/**
 * Resolve legacy location slugs to their current public URLs.
 * Add explicit legacy mappings here when catalog slugs change.
 */
export function getLocationLegacyRedirect(countrySlug: string, citySlug: string, legacySlug: string) {
  const legacyEntry = getLocationCatalogEntryBySlug(citySlug, legacySlug, countrySlug);
  if (!legacyEntry) return null;
  if (legacyEntry.kind === "spot" && legacyEntry.neighborhoodSlug) {
    return getLocationSpotHref({
      countrySlug,
      citySlug,
      neighborhoodSlug: legacyEntry.neighborhoodSlug,
      slug: legacyEntry.slug,
    });
  }
  if (legacyEntry.kind === "neighborhood") {
    return getLocationNeighborhoodHref({
      countrySlug,
      citySlug,
      slug: legacyEntry.slug,
    });
  }
  return null;
}
