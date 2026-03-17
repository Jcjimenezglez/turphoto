/**
 * Options for the create flow - backgrounds, lighting, styles.
 * Used by both wizard UI and enhancement.
 */

import {
  Sun,
  Lamp,
  Moon,
  Cloud,
  Sunrise,
  Sunset,
  Sparkles,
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
  LOCATION_FILTER_LABELS,
  type LocationCatalogStatus,
} from "./location-catalog";
import { LIGHTING } from "./turo-enhance";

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

export const TURO_BACKGROUND_OPTIONS: LocationPickerOption[] = [
  { id: AUTO_LOCATION_ID, label: "Pick for me", icon: Sparkles, tags: [] },
  ...LOCATION_CATALOG.filter((entry) => LOCATION_PROMPTS[entry.id] != null).map((entry) => ({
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
  })),
];

// Lighting - must exist in LIGHTING
// Turo recommends: sunrise, sunset, or total shade
export const LIGHTING_OPTIONS: LightingOption[] = [
  { id: "sunset", label: "Sunset", icon: Sunset },
  { id: "daytime", label: "Day", icon: Sun },
  { id: "golden_hour", label: "Golden", icon: Sun },
  { id: "blue_hour", label: "Blue hour", icon: Moon },
  { id: "overcast", label: "Cloudy", icon: Cloud },
  { id: "night", label: "Night", icon: Moon },
  { id: "dawn", label: "Sunrise", icon: Sunrise },
  { id: "studio", label: "Indoor", icon: Lamp },
].filter((o) => LIGHTING[o.id] != null);

// Turo-recommended lighting: auto first, then manual options (left-to-right, top-to-bottom)
export const AUTO_LIGHTING_ID = "auto";

export const TURO_LIGHTING_OPTIONS: LightingOption[] = [
  { id: AUTO_LIGHTING_ID, label: "Pick for me", icon: Sparkles },
  ...(["dawn", "daytime", "sunset", "overcast", "studio"] as const)
    .map((id) => LIGHTING_OPTIONS.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => o != null),
];

const LIGHTING_DISPLAY_ID_MAP: Record<string, string> = {
  dawn: "dawn",
  daytime: "daytime",
  sunset: "sunset",
  overcast: "overcast",
  studio: "studio",
};

export function getLightingDisplayLabel(lightingId: string | null | undefined): string {
  if (!lightingId || lightingId === AUTO_LIGHTING_ID) return "Pick for me";
  const normalizedId = LIGHTING_DISPLAY_ID_MAP[lightingId] ?? lightingId;
  const opt =
    TURO_LIGHTING_OPTIONS.find((o) => o.id === normalizedId) ??
    LIGHTING_OPTIONS.find((o) => o.id === normalizedId);
  return opt?.label ?? "Sunset";
}

export { AUTO_LOCATION_ID, LOCATION_FILTER_LABELS };
export type { LocationFilter };

