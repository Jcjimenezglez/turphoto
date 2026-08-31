/**
 * Options for the create flow - backgrounds, lighting, styles.
 * Used by both wizard UI and enhancement.
 */

import {
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Waves,
  Building2,
  TreePine,
  Route,
  Sailboat,
  LayoutGrid,
  ImageIcon,
  type LucideIcon,
} from "lucide-react";
import {
  AUTO_LOCATION_ID,
  type LocationFilter,
  LOCATION_CATALOG,
  LOCATION_PROMPTS,
  getLocationBreadcrumbLabel,
  getLocationPickerPreviewImage,
  LOCATION_FILTER_LABELS,
  type LocationCatalogStatus,
} from "./location-catalog";
import { getPublicNeighborhoodPages, getPublicSpotPages } from "./locations/public-pages";
import { MIAMI_DADE_CITY_SLUGS } from "./miami-dade-locations";
import { LIGHTING } from "./turo-enhance";

/** Phase 1 expansion: Miami-Dade + Search Console traffic cities. */
export const TURO_PHASE1_TRAFFIC_CITY_SLUGS = [
  "montreal",
  "ottawa",
  "edmonton",
  "indianapolis",
  "phoenix",
] as const;

export const TURO_PHASE1_CITY_SLUGS = new Set<string>([
  ...MIAMI_DADE_CITY_SLUGS,
  ...TURO_PHASE1_TRAFFIC_CITY_SLUGS,
]);

const TURO_MARKETING_ENTRY_IDS = new Set([
  ...getPublicNeighborhoodPages().map((entry) => entry.id),
  ...getPublicSpotPages().map((entry) => entry.id),
]);

export type BackgroundOption = {
  id: string;
  label: string;
  desc: string;
  icon: string;
  gradient: string;
  group?: string;
  tags?: string[];
};

export type LocationPickerOption = {
  id: string;
  label: string;
  desc?: string;
  icon: LucideIcon;
  tags?: string[];
  countrySlug?: string;
  countryName?: string;
  stateSlug?: string;
  stateName?: string;
  citySlug?: string;
  cityName?: string;
  groupSlug?: string;
  groupName?: string;
  kind?: "system" | "neighborhood" | "spot";
  neighborhoodSlug?: string;
  neighborhoodName?: string;
  spotSlug?: string;
  spotName?: string;
  parentId?: string;
  iconic?: boolean;
  seoEnabled?: boolean;
  editorialContext?: string;
  featured?: boolean;
  status?: LocationCatalogStatus;
  searchTerms?: string[];
  breadcrumbLabel?: string;
  previewImage?: string;
};

export type LightingOption = {
  id: string;
  label: string;
  icon: LucideIcon;
};

export const BACKGROUND_OPTIONS: BackgroundOption[] = LOCATION_CATALOG
  .filter((entry) => LOCATION_PROMPTS[entry.id] != null)
  .map((entry) => ({
    id: entry.id,
    label: entry.label,
    desc: entry.description,
    icon: entry.emoji,
    gradient: entry.gradient,
    group: entry.groupSlug,
    tags: entry.tags,
  }));

function getLocationIcon(entry: (typeof LOCATION_CATALOG)[number]): LucideIcon {
  if (entry.id === "none") return ImageIcon;
  if (entry.id.startsWith("studio") || entry.groupSlug === "studio") return LayoutGrid;
  if (entry.groupSlug === "bridge" || entry.tags.includes("bridge")) return Route;
  if (entry.groupSlug === "marina" || entry.tags.includes("marina")) return Sailboat;
  if (entry.groupSlug === "nature" || entry.tags.includes("nature")) return TreePine;
  if (entry.groupSlug === "ocean" || entry.tags.includes("ocean")) return Waves;
  return Building2;
}

const KEEP_BACKGROUND_ID = "none";

/** Cities whose picker options may show photo thumbnails when a previewImage exists. */
const TURO_PICKER_PREVIEW_CITY_SLUGS = TURO_PHASE1_CITY_SLUGS;

const TURO_STRICT_CURATION_CITY_SLUGS = new Set(["miami", "miami-beach", "coral-gables"]);

const TURO_CURATED_SOUTH_FLORIDA_ENTRY_IDS = new Set([
  "wynwood",
  "wynwood_wynwood_walls",
  "brickell",
  "brickell_brickell_avenue_skyline",
  "coconut_grove",
  "coconut_grove_biscayne_bay_waterfront",
  "design_district",
  "design_district_ne_2nd_avenue_luxury_row",
  "key_biscayne",
  "key_biscayne_bill_baggs_lighthouse",
  "rickenbacker_causeway",
  "rickenbacker_causeway_rickenbacker_bridge",
  "miami_beach_south_beach",
  "miami_beach_south_beach_ocean_drive",
  "miami_beach_south_beach_lummus_park",
  "miami_beach_mid_beach",
  "miami_beach_mid_beach_collins_avenue_waterfront",
  "miami_beach_north_beach",
  "miami_beach_north_beach_miami_beach_boardwalk",
  "coral_gables_miracle_mile",
  "coral_gables_miracle_mile_miracle_mile_shops_cafes",
  "coral_gables_old_cutler_road",
  "coral_gables_old_cutler_road_old_cutler_banyan_tunnel",
  "coral_gables_old_cutler_road_old_cutler_road_canopy",
]);

function shouldIncludeTuroPickerLocation(entry: (typeof LOCATION_CATALOG)[number]) {
  if (LOCATION_PROMPTS[entry.id] == null || entry.id === "studio" || entry.id === "studio_black") return false;
  if (entry.id === KEEP_BACKGROUND_ID) return true;

  if (!entry.citySlug || !TURO_PHASE1_CITY_SLUGS.has(entry.citySlug)) return false;
  if (entry.kind !== "neighborhood" && entry.kind !== "spot") return false;
  if (!TURO_MARKETING_ENTRY_IDS.has(entry.id)) return false;

  if (MIAMI_DADE_CITY_SLUGS.has(entry.citySlug) && TURO_STRICT_CURATION_CITY_SLUGS.has(entry.citySlug)) {
    return TURO_CURATED_SOUTH_FLORIDA_ENTRY_IDS.has(entry.id);
  }

  return true;
}

export const TURO_BACKGROUND_OPTIONS: LocationPickerOption[] = [
  ...LOCATION_CATALOG.filter(shouldIncludeTuroPickerLocation).map((entry) => ({
    id: entry.id,
    label: entry.label,
    desc: entry.description,
    icon: getLocationIcon(entry) as LucideIcon,
    tags: entry.tags ?? [],
    countrySlug: entry.countrySlug,
    countryName: entry.countryName,
    stateSlug: entry.stateSlug,
    stateName: entry.stateName,
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    groupSlug: entry.groupSlug,
    groupName: entry.groupName,
    kind: entry.kind,
    neighborhoodSlug: entry.neighborhoodSlug,
    neighborhoodName: entry.neighborhoodName,
    spotSlug: entry.spotSlug,
    spotName: entry.spotName,
    parentId: entry.parentId,
    iconic: entry.iconic,
    seoEnabled: entry.seoEnabled,
    editorialContext: entry.editorialContext,
    featured: entry.featured,
    status: entry.status,
    searchTerms: entry.searchTerms,
    breadcrumbLabel: getLocationBreadcrumbLabel(entry.id),
    previewImage: (() => {
      const src = getLocationPickerPreviewImage(entry);
      if (!src || !entry.citySlug || !TURO_PICKER_PREVIEW_CITY_SLUGS.has(entry.citySlug)) {
        return undefined;
      }
      return src;
    })(),
  })),
];

/** Location SEO examples aligned with Pick location thumbnails (previewImage only). */
export function getLocationPickerExamplesForCity(
  citySlug: string,
  countrySlug = "usa",
  limit = 6
) {
  return TURO_BACKGROUND_OPTIONS.filter(
    (option) =>
      option.citySlug === citySlug &&
      option.countrySlug === countrySlug &&
      option.previewImage &&
      option.id !== KEEP_BACKGROUND_ID
  )
    .slice(0, limit)
    .map((option) => ({
      title: option.label,
      description: option.desc ?? option.label,
      afterImage: option.previewImage!,
      alt: `${option.label} listing background in ${option.cityName ?? option.label}`,
    }));
}

// Lighting - must exist in LIGHTING
// Turo recommends: keep same, sunrise, sunset, day (no cloudy, no indoor)
export const LIGHTING_OPTIONS: LightingOption[] = [
  { id: "keep_same", label: "Keep same", icon: ImageIcon },
  { id: "sunset", label: "Sunset", icon: Sunset },
  { id: "daytime", label: "Day", icon: Sun },
  { id: "golden_hour", label: "Golden", icon: Sun },
  { id: "blue_hour", label: "Blue hour", icon: Moon },
  { id: "night", label: "Night", icon: Moon },
  { id: "dawn", label: "Sunrise", icon: Sunrise },
].filter((o) => LIGHTING[o.id] != null);

const KEEP_LIGHTING_ID = "keep_same";

export const TURO_LIGHTING_OPTIONS: LightingOption[] = [
  { id: KEEP_LIGHTING_ID, label: "Keep same", icon: ImageIcon },
  ...(["dawn", "daytime", "sunset", "golden_hour", "night"] as const)
    .map((id) => LIGHTING_OPTIONS.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => o != null),
];

const LIGHTING_DISPLAY_ID_MAP: Record<string, string> = {
  keep_same: "keep_same",
  dawn: "dawn",
  daytime: "daytime",
  sunset: "sunset",
  golden_hour: "golden_hour",
  night: "night",
};

export function getLightingDisplayLabel(lightingId: string | null | undefined): string {
  if (!lightingId || lightingId === KEEP_LIGHTING_ID) return "Keep same";
  const normalizedId = LIGHTING_DISPLAY_ID_MAP[lightingId] ?? lightingId;
  const opt =
    TURO_LIGHTING_OPTIONS.find((o) => o.id === normalizedId) ??
    LIGHTING_OPTIONS.find((o) => o.id === normalizedId);
  return opt?.label ?? "Sunset";
}

export { AUTO_LOCATION_ID, KEEP_BACKGROUND_ID, KEEP_LIGHTING_ID, LOCATION_FILTER_LABELS };
export type { LocationFilter };

