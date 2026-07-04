import {
  getLocationCatalogEntryBySlug,
} from "@/lib/location-catalog";
import {
  getLocationNeighborhoodHref,
  getLocationSpotHref,
} from "@/lib/locations/public-pages";

/**
 * Flat legacy paths from the old 2-segment scheme `/usa/miami/{slug}` before
 * multi-city URLs (`/usa/miami-beach/north-beach/...`, etc.).
 */
const USA_MIAMI_FLAT_LEGACY_REDIRECTS: Record<string, string> = {
  "miami-beach-boardwalk": "/usa/miami-beach/north-beach/miami-beach-boardwalk",
  "brickell-bay-drive": "/usa/miami/brickell/brickell-avenue-skyline",
  "north-beach": "/usa/miami-beach/north-beach",
  "old-cutler-banyan-tunnel": "/usa/coral-gables/old-cutler-road/old-cutler-banyan-tunnel",
  "brickell-avenue": "/usa/miami/brickell/brickell-avenue-skyline",
  "collins-avenue": "/usa/miami-beach/mid-beach/collins-avenue-waterfront",
};

/**
 * Resolve legacy location slugs to their current public URLs.
 * Add explicit legacy mappings here when catalog slugs change.
 */
export function getLocationLegacyRedirect(countrySlug: string, citySlug: string, legacySlug: string) {
  if (countrySlug === "usa" && citySlug === "miami") {
    const flatLegacy = USA_MIAMI_FLAT_LEGACY_REDIRECTS[legacySlug];
    if (flatLegacy) return flatLegacy;
  }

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
