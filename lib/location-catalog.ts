import { MIAMI_NEIGHBORHOODS } from "./miami-locations";

export const AUTO_LOCATION_ID = "auto";

export const LOCATION_FILTERS = ["ocean", "urban", "nature", "bridge", "marina", "studio"] as const;
export type LocationFilter = (typeof LOCATION_FILTERS)[number];

export const LOCATION_FILTER_LABELS: Record<LocationFilter, string> = {
  ocean: "Ocean view",
  urban: "Urban",
  nature: "Nature",
  bridge: "Bridge",
  marina: "Marina",
  studio: "Studio",
};

export type LocationCatalogStatus = "active" | "coming_soon" | "hidden";
export type LocationKind = "system" | "neighborhood" | "spot";
export type LocationSceneFingerprint = {
  horizonBand?: string;
  skylineBand?: string;
  waterZones?: string;
  shorelineBand?: string;
  dryVehiclePlatform?: string;
  puddleZones?: string;
  forbiddenForegroundZones?: string;
  vegetationAnchors?: string;
  placementRules?: string[];
};

export type LocationCatalogEntry = {
  id: string;
  slug: string;
  label: string;
  description: string;
  prompt: string;
  emoji: string;
  gradient: string;
  countrySlug: string;
  countryName: string;
  stateSlug: string;
  stateName: string;
  citySlug: string;
  cityName: string;
  groupSlug: string;
  groupName: string;
  tags: LocationFilter[];
  featured: boolean;
  searchTerms: string[];
  status: LocationCatalogStatus;
  kind?: LocationKind;
  neighborhoodSlug?: string;
  neighborhoodName?: string;
  spotSlug?: string;
  spotName?: string;
  parentId?: string;
  iconic?: boolean;
  seoEnabled?: boolean;
  editorialContext?: string;
  previewImage?: string;
  softReferenceImage?: string;
  softReferenceStrength?: "soft" | "medium" | "high" | "very_high" | "max";
  sceneFingerprint?: LocationSceneFingerprint;
};

export type LocationCountry = {
  slug: string;
  name: string;
};

export type LocationCity = {
  countrySlug: string;
  countryName: string;
  stateSlug: string;
  stateName: string;
  slug: string;
  name: string;
};

export type LocationSelectionMeta = {
  countrySlug: string | null;
  citySlug: string | null;
  groupSlug: string | null;
  tagSlugs: string[];
  query: string | null;
  sort: string | null;
  usedSearch: boolean;
  usedFilters: boolean;
  usedSort: boolean;
  selectionSource: "manual" | "auto";
};

type LocationSeed = Omit<LocationCatalogEntry, "slug"> & {
  slug?: string;
};

const DEFAULT_COUNTRY = {
  slug: "usa",
  name: "USA",
} as const;

const DEFAULT_STATE = {
  slug: "florida",
  name: "Florida",
} as const;

const DEFAULT_CITY = {
  slug: "miami",
  name: "Miami",
} as const;

const FEATURED_LOCATION_IDS = new Set([
  "rickenbacker",
  "macarthur",
  "key_biscayne",
  "old_cutler",
  "miami_beach",
  "wynwood",
  "design_district",
]);

const LOCATION_SLUG_OVERRIDES: Record<string, string> = {
  south_beach: "south-beach",
  south_beach_ocean_drive: "ocean-drive",
  south_beach_beachfront: "lummus-park",
  rickenbacker: "rickenbacker-causeway",
  rickenbacker_skyline: "rickenbacker-bridge",
  rickenbacker_water: "hobie-beach",
  brickell: "brickell",
  brickell_skyline: "brickell-bay-drive",
  brickell_street: "brickell-avenue",
  venetian: "venetian-causeway",
  venetian_waterfront: "venetian-islands",
  old_cutler: "old-cutler-road",
  old_cutler_tunnel: "old-cutler-banyan-tunnel",
  miami_beach: "miami-beach",
  miami_beach_palms: "north-beach",
  miami_beach_boardwalk: "miami-beach-boardwalk",
  wynwood: "wynwood",
  wynwood_mural: "wynwood-walls",
  key_biscayne: "key-biscayne",
  key_biscayne_lighthouse: "bill-baggs-lighthouse",
  coconut_grove: "coconut-grove",
  coconut_grove_marina: "dinner-key-marina",
  macarthur: "macarthur-causeway",
  macarthur_skyline: "watson-island",
  design_district: "design-district",
  little_havana: "little-havana",
  bayside: "bayside-marketplace",
  museum_park: "museum-park",
  brickell_key: "brickell-key",
  virginia_key: "virginia-key",
  collins_ave: "collins-avenue",
  downtown_miami: "downtown-miami",
};

function buildLocationSlug(id: string) {
  return LOCATION_SLUG_OVERRIDES[id] ?? id.replaceAll("_", "-");
}

function buildSearchTerms(
  label: string,
  description: string,
  groupName: string,
  tags: readonly LocationFilter[],
  extra: readonly string[] = []
) {
  return [
    label,
    description,
    groupName,
    DEFAULT_CITY.name,
    DEFAULT_STATE.name,
    DEFAULT_COUNTRY.name,
    ...tags,
    ...extra,
  ]
    .map((value) => value.trim())
    .filter(Boolean);
}

function slugifyLocationName(value: string) {
  return value
    .toLowerCase()
    .replaceAll("&", " and ")
    .replaceAll("/", " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Infer tags for LOCATION_GROUPS / turo-enhance based on location name */
function inferMiamiTags(name: string): LocationFilter[] {
  const low = name.toLowerCase();
  if (/\b(bridge|causeway)\b/.test(low)) return ["bridge", "urban"];
  if (/\b(bay|waterfront|marina|beach|island|key)\b/.test(low)) return ["ocean", "urban"];
  if (/\b(park|garden|hammock|canopy)\b/.test(low)) return ["nature", "urban"];
  return ["urban"];
}

const FEATURED_MIAMI_NEIGHBORHOOD_SLUGS = new Set([
  "wynwood",
  "brickell",
  "coconut-grove",
  "design-district",
  "little-havana",
  "downtown-miami",
  "key-biscayne",
  "virginia-key",
]);

function buildMiamiLocationSeeds(): LocationSeed[] {
  const seeds: LocationSeed[] = [];
  for (const n of MIAMI_NEIGHBORHOODS) {
    const nId = n.slug.replaceAll("-", "_");
    const nTags = inferMiamiTags(n.name);
    const primaryTag = nTags[0] ?? "urban";
    const groupSlug = primaryTag as LocationFilter;
    const groupName = groupSlug === "urban" ? "Urban" : groupSlug === "ocean" ? "Ocean" : groupSlug === "nature" ? "Nature" : groupSlug === "bridge" ? "Bridge" : groupSlug === "marina" ? "Marina" : "Urban";
    const emoji = groupSlug === "ocean" ? "🌊" : groupSlug === "nature" ? "🌴" : groupSlug === "bridge" ? "🌉" : groupSlug === "marina" ? "⛵" : "🏙️";
    const gradient = groupSlug === "ocean" ? "from-cyan-400 to-blue-500" : groupSlug === "nature" ? "from-emerald-500 to-teal-500" : groupSlug === "bridge" ? "from-sky-500 to-blue-600" : "from-slate-600 to-indigo-700";

    seeds.push({
      id: nId,
      slug: n.slug,
      label: n.name,
      description: `${n.name} in Miami`,
      prompt: `${n.name} in Miami, Florida. Professional automotive photography backdrop, realistic neighborhood context, listing-ready, believable Miami environment.`,
      emoji,
      gradient,
      countrySlug: DEFAULT_COUNTRY.slug,
      countryName: DEFAULT_COUNTRY.name,
      stateSlug: DEFAULT_STATE.slug,
      stateName: DEFAULT_STATE.name,
      citySlug: DEFAULT_CITY.slug,
      cityName: DEFAULT_CITY.name,
      groupSlug,
      groupName,
      tags: nTags,
      featured: FEATURED_MIAMI_NEIGHBORHOOD_SLUGS.has(n.slug),
      searchTerms: buildSearchTerms(n.name, `${n.name} in Miami`, groupName, nTags, ["miami", "florida"]),
      status: "active",
      kind: "neighborhood",
      neighborhoodSlug: n.slug,
      neighborhoodName: n.name,
      seoEnabled: true,
    });

    for (let i = 0; i < n.spots.length; i++) {
      const s = n.spots[i]!;
      const sId = `${nId}_${s.slug.replaceAll("-", "_")}`;
      const sTags = inferMiamiTags(s.name);
      const sPrimary = (sTags[0] ?? "urban") as LocationFilter;
      const sGroup = sPrimary;
      const sGroupName = sGroup === "urban" ? "Urban" : sGroup === "ocean" ? "Ocean" : sGroup === "nature" ? "Nature" : sGroup === "bridge" ? "Bridge" : sGroup === "marina" ? "Marina" : "Urban";
      const sEmoji = sGroup === "ocean" ? "🌊" : sGroup === "nature" ? "🌴" : sGroup === "bridge" ? "🌉" : sGroup === "marina" ? "⛵" : "🏙️";
      const sGradient = sGroup === "ocean" ? "from-cyan-400 to-blue-500" : sGroup === "nature" ? "from-emerald-500 to-teal-500" : sGroup === "bridge" ? "from-sky-500 to-blue-600" : "from-slate-600 to-indigo-700";

      seeds.push({
        id: sId,
        slug: s.slug,
        label: s.name,
        description: `${s.name} in ${n.name}`,
        prompt: `${s.name} in ${n.name}, Miami, Florida. Professional automotive photography backdrop, realistic neighborhood context, listing-ready, believable Miami environment.`,
        emoji: sEmoji,
        gradient: sGradient,
        countrySlug: DEFAULT_COUNTRY.slug,
        countryName: DEFAULT_COUNTRY.name,
        stateSlug: DEFAULT_STATE.slug,
        stateName: DEFAULT_STATE.name,
        citySlug: DEFAULT_CITY.slug,
        cityName: DEFAULT_CITY.name,
        groupSlug: sGroup,
        groupName: sGroupName,
        tags: sTags,
        featured: i === 0 && FEATURED_MIAMI_NEIGHBORHOOD_SLUGS.has(n.slug),
        searchTerms: buildSearchTerms(s.name, `${s.name} in ${n.name}`, sGroupName, sTags, [n.name, "miami"]),
        status: "active",
        kind: "spot",
        parentId: nId,
        neighborhoodSlug: n.slug,
        neighborhoodName: n.name,
        spotSlug: s.slug,
        spotName: s.name,
        iconic: i === 0,
        seoEnabled: true,
      });
    }
  }
  return seeds;
}

const MIAMI_LOCATION_SEEDS = buildMiamiLocationSeeds();

export const OFFICIAL_MIAMI_NEIGHBORHOOD_IDS = new Set(
  MIAMI_NEIGHBORHOODS.map((n) => n.slug.replaceAll("-", "_"))
);

const SYSTEM_LOCATION_SEEDS: LocationSeed[] = [
  {
    id: "none",
    label: "Keep same",
    description: "Just improve",
    prompt: "Keep the existing background. Only improve: remove noise, sharpen, warm color grading. Do not change the location.",
    emoji: "📷",
    gradient: "from-slate-500 to-slate-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "quick_picks",
    groupName: "Quick picks",
    tags: [],
    featured: true,
    searchTerms: ["original", "no background change", "same background", "improve only"],
    status: "active",
  },
  {
    id: "studio",
    label: "Studio",
    description: "White clean",
    prompt: "Professional studio white background, clean automotive product shot.",
    emoji: "⬜",
    gradient: "from-neutral-200 to-neutral-300",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "studio",
    groupName: "Studio",
    tags: ["studio"],
    featured: true,
    searchTerms: buildSearchTerms("Studio", "White clean", "Studio", ["studio"], ["indoor", "white seamless"]),
    status: "active",
  },
];

const LOCATION_HIERARCHY_OVERRIDES: Record<string, Partial<LocationCatalogEntry>> = {
  southwest_coconut_grove_matheson_hammock_park_marina: {
    prompt:
      "Matheson Hammock Park & Marina in Miami, Florida. Keep the image feeling like the real location: a calm bay, very low flat horizon, faint distant skyline, pale blue sky with soft white cloud streaks, light tan wet sand and weathered asphalt, a shallow reflective waterfront edge, and sparse shoreline vegetation in the distance. The scene should stay open, minimal, quiet, and uncluttered with no extra docks, boats, people, buildings, barriers, or dramatic tropical exaggeration. Background objects like the palm tree, shrub, skyline, shoreline curve, or puddle reflections are supporting cues only and must never dominate the composition or force a copied framing. Professional automotive photography backdrop, realistic Miami marina and park environment, listing-ready.",
    editorialContext:
      "Treat Matheson as prompt-only guidance. Generate a location-similar calm bayfront scene around the uploaded vehicle, but do not force an exact copied composition if it would change the car.",
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["ocean", "urban"],
    emoji: "⛵",
    gradient: "from-sky-500 to-blue-600",
    previewImage: "/locations/matheson-hammock-park-marina.png",
    softReferenceImage: "/locations/matheson-hammock-park-marina.png",
    softReferenceStrength: "very_high",
    sceneFingerprint: {
      horizonBand: "very low and flat, with open sky taking most of the frame",
      skylineBand: "faint distant skyline clustered low on the horizon, slightly right of center",
      waterZones: "broad calm bay on the left and center background, plus a reflective still-water pool on the right side near the palm and mangrove area",
      shorelineBand: "thin uneven shoreline strip running laterally across the mid-ground, separating open bay from exposed wet foreground",
      dryVehiclePlatform: "continuous exposed weathered asphalt and compact wet sand pad in the center-right foreground where the vehicle should sit fully grounded",
      puddleZones: "small irregular reflective patches near the far right edge and optional shallow patches near the shoreline, but not a dominant puddle directly in front of the vehicle",
      forbiddenForegroundZones: "do not create a mirror-like puddle centered under the front bumper, between the axles, or across the tire path",
      vegetationAnchors: "single palm and low mangrove cluster on the far right edge, with the rest of the scene open and sparse",
      placementRules: [
        "Keep all tires fully on exposed solid ground.",
        "Do not let bay water or puddles overlap the tire sidewalls, wheel centers, or tire contact patches.",
        "Do not place a large reflective puddle directly in front of the car just to echo the sky or body.",
        "Water belongs beside the vehicle or farther behind it, not under the wheel footprint."
      ],
    },
  },
};


export const LOCATION_CATALOG: readonly LocationCatalogEntry[] = [
  ...SYSTEM_LOCATION_SEEDS,
  ...MIAMI_LOCATION_SEEDS,
].map((entry) => ({
  ...entry,
  slug: entry.slug ?? buildLocationSlug(entry.id),
  ...LOCATION_HIERARCHY_OVERRIDES[entry.id],
}));

export const LOCATION_CATALOG_BY_ID = new Map(LOCATION_CATALOG.map((entry) => [entry.id, entry]));
export const LOCATION_CATALOG_BY_CITY_AND_SLUG = new Map(
  LOCATION_CATALOG.map((entry) => [`${entry.countrySlug}:${entry.citySlug}:${entry.slug}`, entry])
);
export const LOCATION_COUNTRIES: readonly LocationCountry[] = [
  ...new Map(
    LOCATION_CATALOG.map((entry) => [
      entry.countrySlug,
      { slug: entry.countrySlug, name: entry.countryName },
    ])
  ).values(),
];

export const LOCATION_CITIES: readonly LocationCity[] = [
  ...new Map(
    LOCATION_CATALOG.map((entry) => [
      `${entry.countrySlug}:${entry.citySlug}`,
      {
        countrySlug: entry.countrySlug,
        countryName: entry.countryName,
        stateSlug: entry.stateSlug,
        stateName: entry.stateName,
        slug: entry.citySlug,
        name: entry.cityName,
      },
    ])
  ).values(),
];

export const SELECTABLE_LOCATION_CATALOG = LOCATION_CATALOG.filter((entry) => entry.status === "active");
export const SELECTABLE_LOCATION_NEIGHBORHOODS = SELECTABLE_LOCATION_CATALOG.filter(
  (entry) => entry.kind === "neighborhood" && entry.seoEnabled
);
export const SELECTABLE_LOCATION_SPOTS = SELECTABLE_LOCATION_CATALOG.filter(
  (entry) => entry.kind === "spot" && entry.seoEnabled
);

export const LOCATION_PROMPTS: Record<string, string> = Object.fromEntries(
  LOCATION_CATALOG.map((entry) => [entry.id, entry.prompt])
);

export const LOCATION_GROUPS = LOCATION_FILTERS.reduce<Record<LocationFilter, string[]>>((acc, filter) => {
  acc[filter] = LOCATION_CATALOG.filter(
    (entry) =>
      entry.status === "active" &&
      entry.tags.includes(filter) &&
      entry.id !== "none"
  ).map((entry) => entry.id);
  return acc;
}, {} as Record<LocationFilter, string[]>);

export function getLocationCatalogEntry(id: string | null | undefined) {
  if (!id) return null;
  return LOCATION_CATALOG_BY_ID.get(id) ?? null;
}

export function getLocationCatalogForCity(citySlug: string, countrySlug?: string) {
  return SELECTABLE_LOCATION_CATALOG.filter(
    (entry) =>
      entry.citySlug === citySlug &&
      (!countrySlug || entry.countrySlug === countrySlug)
  );
}

export function getFeaturedLocationsForCity(citySlug: string, countrySlug?: string) {
  return getLocationCatalogForCity(citySlug, countrySlug).filter((entry) => entry.featured);
}

export function getLocationCatalogEntryBySlug(citySlug: string, slug: string, countrySlug?: string) {
  return (
    LOCATION_CATALOG_BY_CITY_AND_SLUG.get(`${countrySlug ?? DEFAULT_COUNTRY.slug}:${citySlug}:${slug}`) ??
    null
  );
}

export function getLocationNeighborhoodsForCity(citySlug: string, countrySlug?: string) {
  return SELECTABLE_LOCATION_NEIGHBORHOODS.filter(
    (entry) =>
      entry.citySlug === citySlug &&
      (!countrySlug || entry.countrySlug === countrySlug)
  );
}

export function getLocationSpotsForNeighborhood(
  citySlug: string,
  neighborhoodSlug: string,
  countrySlug?: string
) {
  return SELECTABLE_LOCATION_SPOTS.filter(
    (entry) =>
      entry.citySlug === citySlug &&
      entry.neighborhoodSlug === neighborhoodSlug &&
      (!countrySlug || entry.countrySlug === countrySlug)
  );
}

export function getLocationCities(countrySlug?: string) {
  return LOCATION_CITIES.filter((city) => !countrySlug || city.countrySlug === countrySlug);
}

export function getLocationLabel(id: string | null | undefined) {
  if (!id || id === AUTO_LOCATION_ID) return "Keep same";
  return getLocationCatalogEntry(id)?.label ?? id;
}

export function getLocationBreadcrumbLabel(id: string | null | undefined) {
  if (!id || id === AUTO_LOCATION_ID) return "Keep same";
  const entry = getLocationCatalogEntry(id);
  if (!entry) return id;
  if (id === "none") return entry.label;
  if (entry.kind === "spot" && entry.neighborhoodName) {
    return `${entry.countryName} / ${entry.cityName} / ${entry.neighborhoodName} / ${entry.spotName ?? entry.label}`;
  }
  if (entry.kind === "neighborhood" && entry.neighborhoodName) {
    return `${entry.countryName} / ${entry.cityName} / ${entry.neighborhoodName}`;
  }
  return `${entry.countryName} / ${entry.cityName} / ${entry.label}`;
}

export function getLocationDisplayPath(
  id: string | null | undefined,
  options?: { includeCountry?: boolean; includeCity?: boolean }
) {
  if (!id || id === AUTO_LOCATION_ID) return "Keep same";
  const entry = getLocationCatalogEntry(id);
  if (!entry) return id;
  if (id === "none") return entry.label;

  const segments: string[] = [];
  if (options?.includeCountry) segments.push(entry.countryName);
  if (options?.includeCity !== false) segments.push(entry.cityName);
  if (entry.kind === "spot" && entry.neighborhoodName) {
    segments.push(entry.neighborhoodName, entry.spotName ?? entry.label);
    return segments.join(" / ");
  }
  if (entry.kind === "neighborhood" && entry.neighborhoodName) {
    segments.push(entry.neighborhoodName);
    return segments.join(" / ");
  }
  segments.push(entry.label);
  return segments.join(" / ");
}

export function getResolvedLocationDisplayLabel(
  preset: string | null | undefined,
  resolvedId?: string | null
) {
  const toUse = preset && preset !== AUTO_LOCATION_ID ? preset : resolvedId;
  return getLocationBreadcrumbLabel(toUse ?? "none");
}

export function isSelectableLocationId(id: string | null | undefined) {
  return Boolean(id && id !== AUTO_LOCATION_ID && LOCATION_CATALOG_BY_ID.has(id));
}

export function getLocationSlug(id: string) {
  return LOCATION_SLUG_OVERRIDES[id] ?? id.replaceAll("_", "-");
}
