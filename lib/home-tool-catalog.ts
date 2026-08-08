import { KEEP_BACKGROUND_ID, KEEP_LIGHTING_ID } from "@/lib/create-options";
import { buildColorBackgroundId, TRANSPARENT_BACKGROUND_ID } from "@/lib/background-modes";
import { getLocationCatalogEntry, type LocationSelectionMeta } from "@/lib/location-catalog";
import { getToolPreviewImage } from "@/lib/seo/page-visuals";

export type HomeToolFilter = "all" | "background" | "enhance" | "studio" | "export";

export type HomeToolCategory = "background" | "enhance" | "studio" | "export";

export type HomeToolSlug =
  | "background-remover"
  | "add-background"
  | "customize-background"
  | "change-background-color"
  | "blur-background"
  | "transparent-background"
  | "white-background"
  | "black-background"
  | "virtual-car-photo-studio"
  | "instant-shadows"
  | "photo-enhancer"
  | "image-brightener"
  | "car-photo-beautifier"
  | "edit-with-ai"
  | "batch-mode"
  | "image-resizer"
  | "bulk-resize-images";

export type HomeToolDefinition = {
  slug: HomeToolSlug;
  label: string;
  description: string;
  category: HomeToolCategory;
  filters: HomeToolFilter[];
  enabled: boolean;
  featured?: boolean;
  quickAction?: boolean;
  image: string;
  imageAlt: string;
};

export type HomeToolEditSelection = {
  background: string;
  lighting: string;
  locationSelectionMeta: LocationSelectionMeta;
};

const DEFAULT_SCENE_ID = "brickell";
const DEFAULT_LIGHTING_ID = "daytime";

function buildKeepSameSelectionMeta(): LocationSelectionMeta {
  return {
    countrySlug: null,
    citySlug: null,
    groupSlug: null,
    tagSlugs: [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

function buildSceneSelectionMeta(locationId: string): LocationSelectionMeta {
  const entry = getLocationCatalogEntry(locationId);
  return {
    countrySlug: entry?.countrySlug ?? "usa",
    citySlug: entry?.citySlug ?? "miami",
    groupSlug: entry?.groupSlug ?? null,
    tagSlugs: entry?.tags ? [...entry.tags] : [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

function buildStudioSelectionMeta(locationId: string = "studio"): LocationSelectionMeta {
  const entry = getLocationCatalogEntry(locationId);
  return {
    countrySlug: entry?.countrySlug ?? "usa",
    citySlug: entry?.citySlug ?? "miami",
    groupSlug: entry?.groupSlug ?? "studio",
    tagSlugs: entry?.tags ? [...entry.tags] : [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

function sceneSelection(): HomeToolEditSelection {
  return {
    background: DEFAULT_SCENE_ID,
    lighting: DEFAULT_LIGHTING_ID,
    locationSelectionMeta: buildSceneSelectionMeta(DEFAULT_SCENE_ID),
  };
}

function keepSameSelection(lighting: string = KEEP_LIGHTING_ID): HomeToolEditSelection {
  return {
    background: KEEP_BACKGROUND_ID,
    lighting,
    locationSelectionMeta: buildKeepSameSelectionMeta(),
  };
}

function studioSelection(locationId: string = "studio"): HomeToolEditSelection {
  return {
    background: locationId,
    lighting: KEEP_LIGHTING_ID,
    locationSelectionMeta: buildStudioSelectionMeta(locationId),
  };
}

const TOOL_EDIT_SELECTIONS: Partial<Record<HomeToolSlug, HomeToolEditSelection>> = {
  "background-remover": {
    background: TRANSPARENT_BACKGROUND_ID,
    lighting: KEEP_LIGHTING_ID, // unused for cutout; Improve unlocks without a lighting pick
    locationSelectionMeta: {
      countrySlug: null,
      citySlug: null,
      groupSlug: "transparent",
      tagSlugs: ["transparent", "png"],
      query: null,
      sort: null,
      usedSearch: false,
      usedFilters: false,
      usedSort: false,
      selectionSource: "manual",
    },
  },
  "transparent-background": {
    background: TRANSPARENT_BACKGROUND_ID,
    lighting: KEEP_LIGHTING_ID,
    locationSelectionMeta: {
      countrySlug: null,
      citySlug: null,
      groupSlug: "transparent",
      tagSlugs: ["transparent", "png"],
      query: null,
      sort: null,
      usedSearch: false,
      usedFilters: false,
      usedSort: false,
      selectionSource: "manual",
    },
  },
  "add-background": sceneSelection(),
  "customize-background": sceneSelection(),
  "change-background-color": {
    background: buildColorBackgroundId("#F5F5F5"),
    lighting: KEEP_LIGHTING_ID,
    locationSelectionMeta: {
      countrySlug: null,
      citySlug: null,
      groupSlug: "color",
      tagSlugs: ["color", "#f5f5f5"],
      query: null,
      sort: null,
      usedSearch: false,
      usedFilters: false,
      usedSort: false,
      selectionSource: "manual",
    },
  },
  "white-background": studioSelection("studio"),
  "black-background": studioSelection("studio_black"),
  "virtual-car-photo-studio": studioSelection("studio"),
  "instant-shadows": studioSelection("studio"),
  "photo-enhancer": keepSameSelection(),
  "image-brightener": keepSameSelection(),
  "car-photo-beautifier": keepSameSelection(),
  "edit-with-ai": sceneSelection(),
  "batch-mode": sceneSelection(),
};

function preview(slug: string) {
  const image = getToolPreviewImage(slug);
  return { image: image.src, imageAlt: image.alt };
}

const TOOL_DEFINITIONS: Omit<HomeToolDefinition, "image" | "imageAlt">[] = [
  {
    slug: "background-remover",
    label: "Background remover",
    description: "Isolate the car as a transparent PNG cutout.",
    category: "background",
    filters: ["all", "background"],
    enabled: true,
    featured: true,
    quickAction: true,
  },
  {
    slug: "add-background",
    label: "Add background",
    description: "Place the car in a listing-ready scene.",
    category: "background",
    filters: ["all", "background"],
    enabled: true,
    featured: true,
    quickAction: true,
  },
  {
    slug: "customize-background",
    label: "Customize background",
    description: "Pick scenes that match your brand.",
    category: "background",
    filters: ["all", "background"],
    enabled: true,
    quickAction: true,
  },
  {
    slug: "change-background-color",
    label: "Change background color",
    description: "Swap weak lot colors for a cleaner palette.",
    category: "background",
    filters: ["all", "background"],
    enabled: true,
  },
  {
    slug: "blur-background",
    label: "Blur background",
    description: "Soften distractions while keeping the car sharp.",
    category: "background",
    filters: ["all", "background"],
    enabled: false,
  },
  {
    slug: "transparent-background",
    label: "Transparent background",
    description: "PNG cutouts for ads and overlays.",
    category: "background",
    filters: ["all", "background"],
    enabled: true,
  },
  {
    slug: "white-background",
    label: "White studio",
    description: "Marketplace-ready white seamless backgrounds.",
    category: "studio",
    filters: ["all", "studio"],
    enabled: true,
    featured: true,
    quickAction: true,
  },
  {
    slug: "black-background",
    label: "Black studio",
    description: "Premium high-contrast black studio heroes.",
    category: "studio",
    filters: ["all", "studio"],
    enabled: true,
  },
  {
    slug: "virtual-car-photo-studio",
    label: "Virtual studio",
    description: "Consistent gallery scenes across angles.",
    category: "studio",
    filters: ["all", "studio"],
    enabled: true,
  },
  {
    slug: "instant-shadows",
    label: "Instant shadows",
    description: "Ground the car in the new scene.",
    category: "studio",
    filters: ["all", "studio"],
    enabled: true,
  },
  {
    slug: "photo-enhancer",
    label: "Photo enhancer",
    description: "Fix flat light and dull contrast.",
    category: "enhance",
    filters: ["all", "enhance"],
    enabled: true,
    featured: true,
    quickAction: true,
  },
  {
    slug: "image-brightener",
    label: "Image brightener",
    description: "Lift dark driveway and garage shots.",
    category: "enhance",
    filters: ["all", "enhance"],
    enabled: true,
    quickAction: true,
  },
  {
    slug: "car-photo-beautifier",
    label: "Car photo beautifier",
    description: "Polish scene, light, and clarity in one pass.",
    category: "enhance",
    filters: ["all", "enhance"],
    enabled: true,
    quickAction: true,
  },
  {
    slug: "edit-with-ai",
    label: "Edit with AI",
    description: "Background and lighting in one flow.",
    category: "enhance",
    filters: ["all", "enhance"],
    enabled: true,
    quickAction: true,
  },
  {
    slug: "batch-mode",
    label: "Batch mode",
    description: "Edit multiple angles in one session.",
    category: "export",
    filters: ["all", "export"],
    enabled: true,
    featured: true,
    quickAction: true,
  },
  {
    slug: "image-resizer",
    label: "Image resizer",
    description: "Export Turo and marketplace dimensions.",
    category: "export",
    filters: ["all", "export"],
    enabled: true,
  },
  {
    slug: "bulk-resize-images",
    label: "Bulk resize",
    description: "Resize a full gallery to one spec.",
    category: "export",
    filters: ["all", "export"],
    enabled: true,
  },
];

export const HOME_TOOL_CATALOG: HomeToolDefinition[] = TOOL_DEFINITIONS.map((tool) => {
  const { src, alt } = getToolPreviewImage(tool.slug);
  return { ...tool, image: src, imageAlt: alt };
});

export const HOME_TOOL_FILTERS: { id: HomeToolFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "background", label: "Background" },
  { id: "enhance", label: "Enhance" },
  { id: "studio", label: "Studio" },
  { id: "export", label: "Export" },
];

export const HOME_TOOL_SECTIONS: { id: HomeToolCategory; title: string; subtitle: string }[] = [
  {
    id: "background",
    title: "Background & scenes",
    subtitle: "Remove clutter, add scenes, or match your brand.",
  },
  {
    id: "studio",
    title: "Studio styles",
    subtitle: "White, black, and virtual studio presentation.",
  },
  {
    id: "enhance",
    title: "Enhance & polish",
    subtitle: "Fix light, clarity, and overall listing presentation.",
  },
  {
    id: "export",
    title: "Batch & export",
    subtitle: "Work across a full gallery and export for platforms.",
  },
];

export function getHomeToolEditSelection(slug: HomeToolSlug): HomeToolEditSelection | null {
  return TOOL_EDIT_SELECTIONS[slug] ?? null;
}

export function parseHomeToolSlug(value: string | null | undefined): HomeToolSlug | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  const match = HOME_TOOL_CATALOG.find((tool) => tool.slug === normalized);
  return match?.slug ?? null;
}

export function buildHomeToolHref(slug: HomeToolSlug): string {
  return `/home?tool=${encodeURIComponent(slug)}`;
}

export function getHomeToolsByFilter(filter: HomeToolFilter): HomeToolDefinition[] {
  if (filter === "all") return HOME_TOOL_CATALOG;
  return HOME_TOOL_CATALOG.filter((tool) => tool.filters.includes(filter));
}

export function getHomeFeaturedTools(): HomeToolDefinition[] {
  return HOME_TOOL_CATALOG.filter((tool) => tool.featured && tool.enabled);
}

export function getHomeQuickActionTools(): HomeToolDefinition[] {
  return HOME_TOOL_CATALOG.filter((tool) => tool.quickAction);
}

export function getHomeToolsByCategory(category: HomeToolCategory): HomeToolDefinition[] {
  return HOME_TOOL_CATALOG.filter((tool) => tool.category === category);
}
