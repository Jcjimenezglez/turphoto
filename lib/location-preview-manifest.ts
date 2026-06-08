/**
 * Placeholder and generated preview thumbnails for location picker entries.
 * Native Miami overrides in LOCATION_HIERARCHY_OVERRIDES take precedence at merge time.
 * Regenerate with: npx tsx scripts/assign-location-preview-placeholders.ts
 */

export type LocationPreviewEntry = {
  previewImage: string;
  source: "native" | "placeholder" | "generated";
  placeholderFrom?: string;
};

/** Catalog entry id → preview thumbnail metadata. */
export const LOCATION_PREVIEW_MANIFEST: Record<string, LocationPreviewEntry> = {
  "aventura_aventura_mall_area": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "coral_gables_miracle_mile": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "coral_gables_old_cutler_road": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "doral_downtown_doral": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "edmonton_ice_district": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "edmonton_old_strathcona": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "edmonton_river_valley": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "florida_city_florida_city_downtown": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "hialeah_downtown_hialeah": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "hialeah_gardens_hialeah_gardens": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "homestead_downtown_homestead": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "indianapolis_fletcher_place": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "indianapolis_mass_ave": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "miami_beach_mid_beach": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "miami_beach_north_beach": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "miami_beach_south_beach": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "miami_gardens_miami_gardens": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "miami_springs_miami_springs": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "montreal_griffintown": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "montreal_mount_royal_edge": {
    previewImage: "/locations/coconut-grove.png",
    source: "placeholder",
    placeholderFrom: "coconut_grove",
  },
  "montreal_old_montreal": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "north_bay_village_north_bay_village": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "north_miami_beach_north_miami_beach": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "north_miami_downtown_north_miami": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "opa_locka_opa_locka": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "ottawa_byward_market": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "ottawa_parliament_waterfront": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "ottawa_rideau_canal": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "south_miami_downtown_south_miami": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "sunny_isles_beach_sunny_isles_beach": {
    previewImage: "/locations/miami-beach-original.webp",
    source: "placeholder",
    placeholderFrom: "key_biscayne",
  },
  "sweetwater_sweetwater": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
  "west_miami_west_miami": {
    previewImage: "/locations/wynwood-preview.png",
    source: "placeholder",
    placeholderFrom: "wynwood",
  },
};

export function getLocationPreviewManifestEntry(
  entryId: string
): Pick<LocationPreviewEntry, "previewImage"> | undefined {
  const entry = LOCATION_PREVIEW_MANIFEST[entryId];
  return entry ? { previewImage: entry.previewImage } : undefined;
}
