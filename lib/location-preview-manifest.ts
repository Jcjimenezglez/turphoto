/**
 * Placeholder and generated preview thumbnails for location picker entries.
 * Native Miami overrides in LOCATION_HIERARCHY_OVERRIDES take precedence at merge time.
 * Regenerate placeholders with: npx tsx scripts/assign-location-preview-placeholders.ts
 * Generate images with: npx tsx scripts/generate-location-previews.ts
 */

export type LocationPreviewEntry = {
  previewImage: string;
  source: "native" | "placeholder" | "generated";
  placeholderFrom?: string;
};

/** Catalog entry id → preview thumbnail metadata. */
export const LOCATION_PREVIEW_MANIFEST: Record<string, LocationPreviewEntry> = {
  "aventura_aventura_mall_area": {
    previewImage: "/locations/previews/aventura_aventura_mall_area.webp",
    source: "generated",
  },
  "coral_gables_miracle_mile": {
    previewImage: "/locations/previews/coral_gables_miracle_mile.webp",
    source: "generated",
  },
  "coral_gables_old_cutler_road": {
    previewImage: "/locations/previews/coral_gables_old_cutler_road.webp",
    source: "generated",
  },
  "doral_downtown_doral": {
    previewImage: "/locations/previews/doral_downtown_doral.webp",
    source: "generated",
  },
  "edmonton_ice_district": {
    previewImage: "/locations/previews/edmonton_ice_district.webp",
    source: "generated",
  },
  "edmonton_old_strathcona": {
    previewImage: "/locations/previews/edmonton_old_strathcona.webp",
    source: "generated",
  },
  "edmonton_river_valley": {
    previewImage: "/locations/previews/edmonton_river_valley.webp",
    source: "generated",
  },
  "florida_city_florida_city_downtown": {
    previewImage: "/locations/previews/florida_city_florida_city_downtown.webp",
    source: "generated",
  },
  "hialeah_downtown_hialeah": {
    previewImage: "/locations/previews/hialeah_downtown_hialeah.webp",
    source: "generated",
  },
  "hialeah_gardens_hialeah_gardens": {
    previewImage: "/locations/previews/hialeah_gardens_hialeah_gardens.webp",
    source: "generated",
  },
  "homestead_downtown_homestead": {
    previewImage: "/locations/previews/homestead_downtown_homestead.webp",
    source: "generated",
  },
  "indianapolis_fletcher_place": {
    previewImage: "/locations/previews/indianapolis_fletcher_place.webp",
    source: "generated",
  },
  "indianapolis_mass_ave": {
    previewImage: "/locations/previews/indianapolis_mass_ave.webp",
    source: "generated",
  },
  "miami_beach_mid_beach": {
    previewImage: "/locations/previews/miami_beach_mid_beach.webp",
    source: "generated",
  },
  "miami_beach_north_beach": {
    previewImage: "/locations/previews/miami_beach_north_beach.webp",
    source: "generated",
  },
  "miami_beach_south_beach": {
    previewImage: "/locations/previews/miami_beach_south_beach.webp",
    source: "generated",
  },
  "miami_gardens_miami_gardens": {
    previewImage: "/locations/previews/miami_gardens_miami_gardens.webp",
    source: "generated",
  },
  "miami_springs_miami_springs": {
    previewImage: "/locations/previews/miami_springs_miami_springs.webp",
    source: "generated",
  },
  "montreal_griffintown": {
    previewImage: "/locations/previews/montreal_griffintown.webp",
    source: "generated",
  },
  "montreal_mount_royal_edge": {
    previewImage: "/locations/previews/montreal_mount_royal_edge.webp",
    source: "generated",
  },
  "montreal_old_montreal": {
    previewImage: "/locations/previews/montreal_old_montreal.webp",
    source: "generated",
  },
  "north_bay_village_north_bay_village": {
    previewImage: "/locations/previews/north_bay_village_north_bay_village.webp",
    source: "generated",
  },
  "north_miami_beach_north_miami_beach": {
    previewImage: "/locations/previews/north_miami_beach_north_miami_beach.webp",
    source: "generated",
  },
  "north_miami_downtown_north_miami": {
    previewImage: "/locations/previews/north_miami_downtown_north_miami.webp",
    source: "generated",
  },
  "opa_locka_opa_locka": {
    previewImage: "/locations/previews/opa_locka_opa_locka.webp",
    source: "generated",
  },
  "ottawa_byward_market": {
    previewImage: "/locations/previews/ottawa_byward_market.webp",
    source: "generated",
  },
  "ottawa_parliament_waterfront": {
    previewImage: "/locations/previews/ottawa_parliament_waterfront.webp",
    source: "generated",
  },
  "ottawa_rideau_canal": {
    previewImage: "/locations/previews/ottawa_rideau_canal.webp",
    source: "generated",
  },
  "south_miami_downtown_south_miami": {
    previewImage: "/locations/previews/south_miami_downtown_south_miami.webp",
    source: "generated",
  },
  "sunny_isles_beach_sunny_isles_beach": {
    previewImage: "/locations/previews/sunny_isles_beach_sunny_isles_beach.webp",
    source: "generated",
  },
  "sweetwater_sweetwater": {
    previewImage: "/locations/previews/sweetwater_sweetwater.webp",
    source: "generated",
  },
  "west_miami_west_miami": {
    previewImage: "/locations/previews/west_miami_west_miami.webp",
    source: "generated",
  },
};

export function getLocationPreviewManifestEntry(
  entryId: string
): Pick<LocationPreviewEntry, "previewImage"> | undefined {
  const entry = LOCATION_PREVIEW_MANIFEST[entryId];
  return entry ? { previewImage: entry.previewImage } : undefined;
}
