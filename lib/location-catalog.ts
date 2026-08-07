import { getLocationPreviewManifestEntry } from "./location-preview-manifest";
import { MIAMI_DADE_CITIES } from "./miami-dade-locations";
import {
  CURATED_CITY_PRIORITY_SLUGS_BY_COUNTRY,
  CURATED_FEATURED_NEIGHBORHOOD_SLUGS_BY_CITY,
  CURATED_FEATURED_SPOT_SLUGS_BY_CITY,
  CURATED_NORTH_AMERICA_CITIES,
} from "./north-america-locations";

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
  softReferenceStrength?: "soft" | "medium" | "high" | "high_75" | "high_85" | "very_high" | "max";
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

type ParsedCustomLocation = {
  id: string;
  countrySlug: string;
  countryName: string;
  citySlug: string;
  cityName: string;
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

export const CUSTOM_LOCATION_ID_PREFIX = "custom_city:";

export const POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY: Record<string, readonly string[]> = {
  usa: ["miami", "miami-beach", "coral-gables", ...CURATED_CITY_PRIORITY_SLUGS_BY_COUNTRY.usa],
  canada: CURATED_CITY_PRIORITY_SLUGS_BY_COUNTRY.canada,
};

const FEATURED_SPOT_SLUGS_BY_CITY: Record<string, readonly string[]> = {
  miami: ["wynwood-walls", "brickell-bay-drive", "bill-baggs-lighthouse", "bayside-marketplace"],
  "miami-beach": ["ocean-drive", "lummus-park", "miami-beach-boardwalk"],
  "coral-gables": ["old-cutler-banyan-tunnel", "miracle-mile-shops-cafes"],
  ...CURATED_FEATURED_SPOT_SLUGS_BY_CITY,
};

const FEATURED_NEIGHBORHOOD_SLUGS_BY_CURATED_CITY: Record<string, readonly string[]> =
  CURATED_FEATURED_NEIGHBORHOOD_SLUGS_BY_CITY;

const LOCATION_SLUG_OVERRIDES: Record<string, string> = {
  // Miami (legacy compat)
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
  // Miami Beach (multi-city)
  miami_beach_south_beach: "south-beach",
  miami_beach_south_beach_ocean_drive: "ocean-drive",
  miami_beach_south_beach_lummus_park: "lummus-park",
  miami_beach_mid_beach: "mid-beach",
  miami_beach_north_beach: "north-beach",
  // Coral Gables
  coral_gables_old_cutler_road: "old-cutler-road",
  coral_gables_old_cutler_road_old_cutler_banyan_tunnel: "old-cutler-banyan-tunnel",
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

function buildRegionalSearchTerms(options: {
  label: string;
  description: string;
  groupName: string;
  tags: readonly LocationFilter[];
  countryName: string;
  stateName: string;
  cityName: string;
  extra?: readonly string[];
}) {
  return [
    options.label,
    options.description,
    options.groupName,
    options.cityName,
    options.stateName,
    options.countryName,
    ...options.tags,
    ...(options.extra ?? []),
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

function decodeCustomLocationPart(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function getCountryNameFromSlug(countrySlug: string) {
  return countrySlug === "canada" ? "Canada" : "USA";
}

export function isCustomLocationId(id: string | null | undefined) {
  return Boolean(id && id.startsWith(CUSTOM_LOCATION_ID_PREFIX));
}

export function buildCustomLocationId(countrySlug: string, cityName: string) {
  const normalizedCountry = countrySlug === "canada" ? "canada" : "usa";
  return `${CUSTOM_LOCATION_ID_PREFIX}${normalizedCountry}:${encodeURIComponent(cityName.trim())}`;
}

export function parseCustomLocationId(id: string | null | undefined): ParsedCustomLocation | null {
  if (typeof id !== "string" || !id.startsWith(CUSTOM_LOCATION_ID_PREFIX)) return null;
  const raw = id.slice(CUSTOM_LOCATION_ID_PREFIX.length);
  const separatorIndex = raw.indexOf(":");
  if (separatorIndex === -1) return null;
  const countrySlug = raw.slice(0, separatorIndex) || "usa";
  const encodedCityName = raw.slice(separatorIndex + 1);
  const cityName = decodeCustomLocationPart(encodedCityName).trim();
  if (!cityName) return null;
  return {
    id,
    countrySlug,
    countryName: getCountryNameFromSlug(countrySlug),
    citySlug: slugifyLocationName(cityName),
    cityName,
  };
}

export function buildCustomLocationPrompt(id: string | null | undefined) {
  const parsed = parseCustomLocationId(id);
  if (!parsed) return null;
  return `${parsed.cityName}, ${parsed.countryName}. Professional automotive photography backdrop, clean premium streets, believable local skyline or neighborhood cues, tidy pavement, realistic North American architecture, listing-ready environment, and a polished but natural city context without readable signs or crowds.`;
}

export function getLocationCityPriority(countrySlug: string | null | undefined, citySlug: string | null | undefined) {
  if (!countrySlug || !citySlug) return Number.POSITIVE_INFINITY;
  const ordered = POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[countrySlug];
  if (!ordered) return Number.POSITIVE_INFINITY;
  const index = ordered.indexOf(citySlug);
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

export function getFeaturedSpotPriority(citySlug: string | null | undefined, spotSlug: string | null | undefined) {
  if (!citySlug || !spotSlug) return Number.POSITIVE_INFINITY;
  const ordered = FEATURED_SPOT_SLUGS_BY_CITY[citySlug];
  if (!ordered) return Number.POSITIVE_INFINITY;
  const index = ordered.indexOf(spotSlug);
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

/** Infer tags for LOCATION_GROUPS / turo-enhance based on location name */
function inferMiamiTags(name: string): LocationFilter[] {
  const low = name.toLowerCase();
  if (/\b(bridge|causeway)\b/.test(low)) return ["bridge", "urban"];
  if (/\b(bay|waterfront|marina|beach|island|key)\b/.test(low)) return ["ocean", "urban"];
  if (/\b(park|garden|hammock|canopy)\b/.test(low)) return ["nature", "urban"];
  return ["urban"];
}

function inferRegionalTags(name: string): LocationFilter[] {
  const low = name.toLowerCase();
  const tags = new Set<LocationFilter>();
  if (/\b(bridge|causeway|viaduct)\b/.test(low)) tags.add("bridge");
  if (/\b(marina|harbor|harbour|port)\b/.test(low)) tags.add("marina");
  if (/\b(beach|coast|coastal|ocean|bay|waterfront|shore|shoreline|pier|seawall|canal|lake|river|quay|quays)\b/.test(low)) {
    tags.add("ocean");
  }
  if (/\b(park|garden|gardens|trail|mount|mountain|canyon|cliff|cliffs|grove|lagoon|ravine|valley|green)\b/.test(low)) {
    tags.add("nature");
  }
  if (
    tags.size === 0 ||
    /\b(downtown|midtown|uptown|district|quarter|market|avenue|boulevard|street|village|yards|loop|arts|core|plaza|square|promenade|skyline)\b/.test(
      low
    )
  ) {
    tags.add("urban");
  }
  if (tags.has("bridge")) tags.add("urban");
  if (tags.has("marina")) tags.add("ocean");
  return Array.from(tags);
}

const FEATURED_NEIGHBORHOOD_SLUGS_BY_CITY: Record<string, Set<string>> = {
  miami: new Set([
    "wynwood",
    "brickell",
    "coconut-grove",
    "design-district",
    "little-havana",
    "downtown-miami",
    "key-biscayne",
    "virginia-key",
  ]),
  "miami-beach": new Set(["south-beach", "mid-beach", "north-beach"]),
  "coral-gables": new Set(["miracle-mile", "old-cutler-road"]),
};

function isCuratedFeaturedNeighborhood(citySlug: string, neighborhoodSlug: string) {
  const curated = FEATURED_NEIGHBORHOOD_SLUGS_BY_CURATED_CITY[citySlug];
  return curated ? curated.includes(neighborhoodSlug) : false;
}

function isFeaturedSpotForCity(citySlug: string, spotSlug: string) {
  const curated = FEATURED_SPOT_SLUGS_BY_CITY[citySlug];
  return curated ? curated.includes(spotSlug) : false;
}

function getGroupDisplay(groupSlug: LocationFilter) {
  return groupSlug === "urban" ? "Urban" : groupSlug === "ocean" ? "Ocean" : groupSlug === "nature" ? "Nature" : groupSlug === "bridge" ? "Bridge" : groupSlug === "marina" ? "Marina" : "Urban";
}

function getPrimaryGroup(tags: readonly LocationFilter[]) {
  if (tags.includes("marina")) return "marina";
  if (tags.includes("bridge")) return "bridge";
  if (tags.includes("ocean")) return "ocean";
  if (tags.includes("nature")) return "nature";
  return "urban";
}

function getGroupVisuals(groupSlug: LocationFilter) {
  return {
    emoji:
      groupSlug === "ocean"
        ? "🌊"
        : groupSlug === "nature"
        ? "🌴"
        : groupSlug === "bridge"
        ? "🌉"
        : groupSlug === "marina"
        ? "⛵"
        : "🏙️",
    gradient:
      groupSlug === "ocean"
        ? "from-cyan-400 to-blue-500"
        : groupSlug === "nature"
        ? "from-emerald-500 to-teal-500"
        : groupSlug === "bridge"
        ? "from-sky-500 to-blue-600"
        : "from-slate-600 to-indigo-700",
  };
}

function buildMiamiDadeLocationSeeds(): LocationSeed[] {
  const seeds: LocationSeed[] = [];
  for (const cityData of MIAMI_DADE_CITIES) {
    const citySlug = cityData.slug;
    const cityName = cityData.name;
    const cityPrefix = citySlug.replaceAll("-", "_");
    const isMiami = citySlug === "miami";

    for (const n of cityData.neighborhoods) {
      const nSlugUnderscore = n.slug.replaceAll("-", "_");
      const nId = isMiami ? nSlugUnderscore : `${cityPrefix}_${nSlugUnderscore}`;
      const nTags = inferMiamiTags(n.name);
      const primaryTag = nTags[0] ?? "urban";
      const groupSlug = primaryTag as LocationFilter;
      const groupName = getGroupDisplay(groupSlug);
      const emoji = groupSlug === "ocean" ? "🌊" : groupSlug === "nature" ? "🌴" : groupSlug === "bridge" ? "🌉" : groupSlug === "marina" ? "⛵" : "🏙️";
      const gradient = groupSlug === "ocean" ? "from-cyan-400 to-blue-500" : groupSlug === "nature" ? "from-emerald-500 to-teal-500" : groupSlug === "bridge" ? "from-sky-500 to-blue-600" : "from-slate-600 to-indigo-700";
      const featuredSet = FEATURED_NEIGHBORHOOD_SLUGS_BY_CITY[citySlug];
      const isFeatured = featuredSet?.has(n.slug) ?? false;

      seeds.push({
        id: nId,
        slug: n.slug,
        label: n.name,
        description: `${n.name} in ${cityName}`,
        prompt: `${n.name} in ${cityName}, Florida. Professional automotive photography backdrop, realistic neighborhood context, listing-ready, believable ${cityName} environment.`,
        emoji,
        gradient,
        countrySlug: DEFAULT_COUNTRY.slug,
        countryName: DEFAULT_COUNTRY.name,
        stateSlug: DEFAULT_STATE.slug,
        stateName: DEFAULT_STATE.name,
        citySlug,
        cityName,
        groupSlug,
        groupName,
        tags: nTags,
        featured: isFeatured,
        searchTerms: buildSearchTerms(n.name, `${n.name} in ${cityName}`, groupName, nTags, [cityName.toLowerCase(), "florida"]),
        status: "active",
        kind: "neighborhood",
        neighborhoodSlug: n.slug,
        neighborhoodName: n.name,
        seoEnabled: true,
      });

      for (let i = 0; i < n.spots.length; i++) {
        const s = n.spots[i]!;
        const sSlugUnderscore = s.slug.replaceAll("-", "_");
        const sId = `${nId}_${sSlugUnderscore}`;
        const sTags = inferMiamiTags(s.name);
        const sPrimary = (sTags[0] ?? "urban") as LocationFilter;
        const sGroupName = getGroupDisplay(sPrimary);
        const sEmoji = sPrimary === "ocean" ? "🌊" : sPrimary === "nature" ? "🌴" : sPrimary === "bridge" ? "🌉" : sPrimary === "marina" ? "⛵" : "🏙️";
        const sGradient = sPrimary === "ocean" ? "from-cyan-400 to-blue-500" : sPrimary === "nature" ? "from-emerald-500 to-teal-500" : sPrimary === "bridge" ? "from-sky-500 to-blue-600" : "from-slate-600 to-indigo-700";

        seeds.push({
          id: sId,
          slug: s.slug,
          label: s.name,
          description: `${s.name} in ${n.name}`,
          prompt: `${s.name} in ${n.name}, ${cityName}, Florida. Professional automotive photography backdrop, realistic neighborhood context, listing-ready, believable ${cityName} environment.`,
          emoji: sEmoji,
          gradient: sGradient,
          countrySlug: DEFAULT_COUNTRY.slug,
          countryName: DEFAULT_COUNTRY.name,
          stateSlug: DEFAULT_STATE.slug,
          stateName: DEFAULT_STATE.name,
          citySlug,
          cityName,
          groupSlug: sPrimary,
          groupName: sGroupName,
          tags: sTags,
          featured: isFeaturedSpotForCity(citySlug, s.slug) || (i === 0 && isFeatured),
          searchTerms: buildSearchTerms(s.name, `${s.name} in ${n.name}`, sGroupName, sTags, [n.name, cityName.toLowerCase()]),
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
  }
  return seeds;
}

const MIAMI_DADE_LOCATION_SEEDS = buildMiamiDadeLocationSeeds();

function buildCuratedNorthAmericaLocationSeeds(): LocationSeed[] {
  const seeds: LocationSeed[] = [];
  for (const cityData of CURATED_NORTH_AMERICA_CITIES) {
    for (let neighborhoodIndex = 0; neighborhoodIndex < cityData.neighborhoods.length; neighborhoodIndex += 1) {
      const neighborhood = cityData.neighborhoods[neighborhoodIndex]!;
      const neighborhoodId = `${cityData.slug.replaceAll("-", "_")}_${neighborhood.slug.replaceAll("-", "_")}`;
      const neighborhoodTags = inferRegionalTags(`${neighborhood.name} ${cityData.name}`);
      const groupSlug = getPrimaryGroup(neighborhoodTags);
      const groupName = getGroupDisplay(groupSlug);
      const visuals = getGroupVisuals(groupSlug);

      seeds.push({
        id: neighborhoodId,
        slug: neighborhood.slug,
        label: neighborhood.name,
        description: `${neighborhood.name} in ${cityData.name}`,
        prompt: `${neighborhood.name} in ${cityData.name}, ${cityData.stateName}, ${cityData.countryName}. Professional automotive photography backdrop, realistic local context, listing-ready, believable ${cityData.name} environment.`,
        emoji: visuals.emoji,
        gradient: visuals.gradient,
        countrySlug: cityData.countrySlug,
        countryName: cityData.countryName,
        stateSlug: cityData.stateSlug,
        stateName: cityData.stateName,
        citySlug: cityData.slug,
        cityName: cityData.name,
        groupSlug,
        groupName,
        tags: neighborhoodTags,
        featured: isCuratedFeaturedNeighborhood(cityData.slug, neighborhood.slug) || neighborhoodIndex === 0,
        searchTerms: buildRegionalSearchTerms({
          label: neighborhood.name,
          description: `${neighborhood.name} in ${cityData.name}`,
          groupName,
          tags: neighborhoodTags,
          countryName: cityData.countryName,
          stateName: cityData.stateName,
          cityName: cityData.name,
          extra: [cityData.slug, cityData.stateSlug],
        }),
        status: "active",
        kind: "neighborhood",
        neighborhoodSlug: neighborhood.slug,
        neighborhoodName: neighborhood.name,
        seoEnabled: true,
      });

      for (let spotIndex = 0; spotIndex < neighborhood.spots.length; spotIndex += 1) {
        const spot = neighborhood.spots[spotIndex]!;
        const spotId = `${neighborhoodId}_${spot.slug.replaceAll("-", "_")}`;
        const spotTags = inferRegionalTags(`${spot.name} ${neighborhood.name} ${cityData.name}`);
        const spotGroup = getPrimaryGroup(spotTags);
        const spotGroupName = getGroupDisplay(spotGroup);
        const spotVisuals = getGroupVisuals(spotGroup);

        seeds.push({
          id: spotId,
          slug: spot.slug,
          label: spot.name,
          description: `${spot.name} in ${neighborhood.name}`,
          prompt: `${spot.name} in ${neighborhood.name}, ${cityData.name}, ${cityData.stateName}, ${cityData.countryName}. Professional automotive photography backdrop, realistic local context, listing-ready, believable ${cityData.name} environment.`,
          emoji: spotVisuals.emoji,
          gradient: spotVisuals.gradient,
          countrySlug: cityData.countrySlug,
          countryName: cityData.countryName,
          stateSlug: cityData.stateSlug,
          stateName: cityData.stateName,
          citySlug: cityData.slug,
          cityName: cityData.name,
          groupSlug: spotGroup,
          groupName: spotGroupName,
          tags: spotTags,
          featured:
            isFeaturedSpotForCity(cityData.slug, spot.slug) || (neighborhoodIndex === 0 && spotIndex === 0),
          searchTerms: buildRegionalSearchTerms({
            label: spot.name,
            description: `${spot.name} in ${neighborhood.name}`,
            groupName: spotGroupName,
            tags: spotTags,
            countryName: cityData.countryName,
            stateName: cityData.stateName,
            cityName: cityData.name,
            extra: [neighborhood.name, neighborhood.slug, cityData.slug, cityData.stateSlug],
          }),
          status: "active",
          kind: "spot",
          parentId: neighborhoodId,
          neighborhoodSlug: neighborhood.slug,
          neighborhoodName: neighborhood.name,
          spotSlug: spot.slug,
          spotName: spot.name,
          iconic: spotIndex === 0,
          seoEnabled: true,
        });
      }
    }
  }
  return seeds;
}

const CURATED_NORTH_AMERICA_LOCATION_SEEDS = buildCuratedNorthAmericaLocationSeeds();

export const OFFICIAL_MIAMI_DADE_NEIGHBORHOOD_IDS = new Set(
  MIAMI_DADE_CITIES.flatMap((c) =>
    c.neighborhoods.map((n) => {
      const cityPrefix = c.slug.replaceAll("-", "_");
      const nSlugUnderscore = n.slug.replaceAll("-", "_");
      return c.slug === "miami" ? nSlugUnderscore : `${cityPrefix}_${nSlugUnderscore}`;
    })
  )
);

/** @deprecated Use OFFICIAL_MIAMI_DADE_NEIGHBORHOOD_IDS */
export const OFFICIAL_MIAMI_NEIGHBORHOOD_IDS = OFFICIAL_MIAMI_DADE_NEIGHBORHOOD_IDS;

const SYSTEM_LOCATION_SEEDS: LocationSeed[] = [
  {
    id: "none",
    label: "Keep same",
    description: "Enhance original photo",
    prompt:
      "Enhance the uploaded photo while keeping the same car, the same location, and the same base lighting. Improve clarity, reduce noise, sharpen carefully, keep a neutral white balance with clean whites, and remove distracting background elements that do not help the scene. Keep the location identity the same and do not add warm yellow/orange grading or reinterpret the scene.",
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
    searchTerms: ["original", "no background change", "same background", "improve only", "enhance original", "cleanup background"],
    status: "active",
  },
  {
    id: "studio",
    label: "White studio",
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
    searchTerms: buildSearchTerms("White studio", "White clean", "Studio", ["studio"], ["indoor", "white seamless"]),
    status: "active",
  },
  {
    id: "studio_black",
    label: "Black studio",
    description: "Black premium",
    prompt:
      "Professional studio pure black seamless background, premium high-contrast automotive product shot, soft rim light, natural ground contact shadow.",
    emoji: "⬛",
    gradient: "from-neutral-800 to-neutral-950",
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
    searchTerms: buildSearchTerms("Black studio", "Black premium", "Studio", ["studio"], ["indoor", "black seamless", "black"]),
    status: "active",
  },
];

const LOCATION_HIERARCHY_OVERRIDES: Record<string, Partial<LocationCatalogEntry>> = {
  coconut_grove: {
    prompt:
      "Coconut Grove in Miami, Florida. Keep the image feeling like the real location: an upscale tropical residential entrance with mature banyans and tall palms, elegant Mediterranean-style homes or estate facades, low coral-stone walls, a broad clean driveway or roadway, and a calm bay view visible in the distance. The scene should feel lush, refined, and residential-coastal rather than urban village or causeway overlook, with no downtown skyline, no bridge barriers, no cobblestone lookout, and no retail storefront street scene. Palms, banyans, stone walls, and distant anchored boats are supporting cues only and must never force an exact copied composition. Professional automotive photography backdrop, realistic Coconut Grove waterfront-residential atmosphere, listing-ready.",
    editorialContext:
      "Treat Coconut Grove as prompt-only guidance. Generate a location-similar tropical residential waterfront entrance around the uploaded vehicle, but do not force an exact copied composition if it would change the car.",
    previewImage: "/locations/coconut-grove.png",
    softReferenceImage: "/locations/coconut-grove.png",
    softReferenceStrength: "high_85",
    sceneFingerprint: {
      horizonBand: "low and partially open, with bay water visible in the distance beyond a landscaped entrance framed by palms and banyans",
      skylineBand: "none; do not introduce downtown towers, city skyline clusters, or bridge structures",
      waterZones: "distant calm bay water only in the far background, with small anchored boats possible near the horizon",
      shorelineBand: "subtle lawn or landscaped edge before the distant bay; avoid seawalls, causeway rails, or urban waterfront barriers",
      dryVehiclePlatform: "broad clean dry driveway or smooth roadway in the foreground where the vehicle sits fully grounded",
      puddleZones: "none or minimal; the foreground should read as dry, clean, and upscale",
      forbiddenForegroundZones: "do not create causeway cobblestones, parking-deck concrete, downtown bay overlook geometry, or low traffic barriers from the upload",
      vegetationAnchors: "tall palms and large banyan canopies framing both sides of the scene, with estate landscaping and low coral-stone walls near the entrance",
      placementRules: [
        "Keep all tires fully on dry driveway or roadway ground.",
        "Do not introduce downtown skyline towers, causeway barriers, or retail storefront facades.",
        "Palms, stone walls, estate facades, and distant bay cues stay as mid-ground and background context; the vehicle remains the hero in the foreground.",
      ],
    },
  },
  coconut_grove_biscayne_bay_waterfront: {
    prompt:
      "Biscayne Bay Waterfront in Coconut Grove, Miami, Florida. Match the Pick-location preview identity: a paved waterfront plaza with a grey-and-white starburst / compass-rose pattern in the stone, calm Biscayne Bay with white sailboats and yachts, the Miami downtown skyline across the water, bright blue sky with soft white clouds, and a tall palm with coastal greenery at the edge. The scene should feel like Peacock Park / bayfront Coconut Grove overlook — open waterfront plaza + bay + skyline — not a generic marina parking lot, not Key Biscayne residential streets, and not Brickell Avenue canyon. Professional automotive photography backdrop, listing-ready.",
    editorialContext:
      "Treat Biscayne Bay Waterfront as place-identity guidance from the Pick-location preview. Match plaza compass-rose pavement, bay, boats, and distant Miami skyline cues without forcing an exact copied composition if it would change the vehicle.",
    previewImage: "/locations/biscayne-bay-waterfront-preview.png",
    softReferenceImage: "/locations/biscayne-bay-waterfront-preview.png",
    softReferenceStrength: "high_85",
  },
  brickell: {
    previewImage: "/locations/brickell-preview.png",
    softReferenceImage: "/locations/brickell-preview.png",
    softReferenceStrength: "high_75",
  },
  brickell_brickell_avenue_skyline: {
    previewImage: "/locations/brickell-avenue-skyline-preview.png",
    softReferenceImage: "/locations/brickell-avenue-skyline-preview.png",
    softReferenceStrength: "high_75",
  },
  design_district: {
    previewImage: "/locations/design-district-preview.png",
    softReferenceImage: "/locations/design-district-preview.png",
    softReferenceStrength: "high_75",
  },
  design_district_ne_2nd_avenue_luxury_row: {
    previewImage: "/locations/design-district-ne-2nd-luxury-row-preview.png",
    softReferenceImage: "/locations/design-district-ne-2nd-luxury-row-preview.png",
    softReferenceStrength: "high_75",
  },
  wynwood: {
    previewImage: "/locations/wynwood-preview.png",
    softReferenceImage: "/locations/wynwood-preview.png",
    softReferenceStrength: "high_75",
  },
  wynwood_wynwood_walls: {
    previewImage: "/locations/wynwood-walls-preview.png",
    softReferenceImage: "/locations/wynwood-walls-preview.png",
    softReferenceStrength: "high_75",
  },
  key_biscayne: {
    prompt:
      "Key Biscayne in Miami, Florida. Match the Pick-location preview identity: an upscale tropical residential street lined with tall slender palm trees on both sides, light stone or concrete pavement, white Mediterranean-style two-story homes with brown tile roofs and lush landscaping, and a calm water view visible at the far end of the street under a bright blue sky. The scene should feel quiet, residential, and island-like — palm-lined Key Biscayne neighborhood — not downtown Brickell towers, not a causeway overlook with compass-rose plaza, and not a crowded beach parking lot. Professional automotive photography backdrop, listing-ready.",
    editorialContext:
      "Treat Key Biscayne as place-identity guidance from the Pick-location preview. Match palm-lined residential street, Mediterranean homes, and distant water cues without forcing an exact copied composition if it would change the vehicle.",
    previewImage: "/locations/key-biscayne-preview.png",
    softReferenceImage: "/locations/key-biscayne-preview.png",
    softReferenceStrength: "high_85",
  },
  key_biscayne_bill_baggs_lighthouse: {
    previewImage: "/locations/key-biscayne-bill-baggs-preview.png",
    softReferenceImage: "/locations/key-biscayne-bill-baggs-preview.png",
    softReferenceStrength: "high_75",
  },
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
    previewImage: "/locations/matheson-hammock-park-marina.webp",
    softReferenceImage: "/locations/matheson-hammock-park-marina.webp",
    softReferenceStrength: "high_75",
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
  rickenbacker_causeway: {
    prompt:
      "Rickenbacker Causeway in Miami, Florida. Keep the image feeling like the real location: a paved cobblestone or paver viewpoint overlooking Biscayne Bay, bright green tropical shrubs and palm trees framing the scene, the Miami downtown skyline visible in the background. Lighting and sky must follow the selected lighting preset and stay consistent with the directional light already on the vehicle—for sunset or golden hour, show low warm sun, a colored sky gradient, and sunlit foliage (not flat grey overcast). The scene should stay open, spacious, and uncluttered with no traffic, pedestrians, or dramatic staging. Palm trees, shrubs, and skyline are supporting cues only and must never dominate. Professional automotive photography backdrop, realistic Miami causeway overlook, listing-ready.",
    editorialContext:
      "Treat Rickenbacker Causeway as prompt-only guidance. Generate a location-similar paved overlook scene around the uploaded vehicle, but do not force an exact copied composition if it would change the car.",
    groupSlug: "bridge",
    groupName: "Bridge",
    tags: ["bridge", "urban"],
    emoji: "🌉",
    gradient: "from-sky-500 to-blue-600",
    previewImage: "/locations/rickenbacker-causeway.webp",
    softReferenceImage: "/locations/rickenbacker-causeway.webp",
    softReferenceStrength: "high_75",
    sceneFingerprint: {
      horizonBand: "mid to low, with Miami skyline and open sky meeting in the upper frame",
      skylineBand: "dense Miami downtown skyline clustered in the center-upper background, glass and concrete towers",
      waterZones: "optional distant bay visible beyond or beside the foliage; foreground is paved",
      shorelineBand: "dense green shrubs and palms as lateral barrier; metal guardrail hint in mid-ground",
      dryVehiclePlatform: "flat cobblestone or interlocking paver surface in the foreground where the vehicle sits; may have a white parking line",
      puddleZones: "none or minimal unless the upload implies wet ground; avoid mirror puddles under the car",
      forbiddenForegroundZones: "do not create a mirror-like puddle under the car",
      vegetationAnchors: "green bushes and 2-3 palm trees framing left and right; foliage reads as tropical coastal",
      placementRules: [
        "Keep all tires fully on the paved cobblestone/paver surface.",
        "Do not let water or vegetation overlap tire contact patches.",
        "Shrubs and palms stay in mid-ground; vehicle remains hero in foreground.",
      ],
    },
  },
  rickenbacker_causeway_rickenbacker_bridge: {
    prompt:
      "Rickenbacker Causeway in Miami, Florida. Keep the image feeling like the real location: a paved cobblestone or paver viewpoint overlooking Biscayne Bay, bright green tropical shrubs and palm trees framing the scene, the Miami downtown skyline visible in the background. Lighting and sky must follow the selected lighting preset and stay consistent with the directional light already on the vehicle—for sunset or golden hour, show low warm sun, a colored sky gradient, and sunlit foliage (not flat grey overcast). The scene should stay open, spacious, and uncluttered with no traffic, pedestrians, or dramatic staging. Palm trees, shrubs, and skyline are supporting cues only and must never dominate. Professional automotive photography backdrop, realistic Miami causeway overlook, listing-ready.",
    editorialContext:
      "Treat Rickenbacker Causeway as prompt-only guidance. Generate a location-similar paved overlook scene around the uploaded vehicle, but do not force an exact copied composition if it would change the car.",
    groupSlug: "bridge",
    groupName: "Bridge",
    tags: ["bridge", "urban"],
    emoji: "🌉",
    gradient: "from-sky-500 to-blue-600",
    previewImage: "/locations/rickenbacker-causeway-bridge-preview.png",
    softReferenceImage: "/locations/rickenbacker-causeway-bridge-preview.png",
    softReferenceStrength: "high_75",
    sceneFingerprint: {
      horizonBand: "mid to low, with Miami skyline and open sky meeting in the upper frame",
      skylineBand: "dense Miami downtown skyline clustered in the center-upper background, glass and concrete towers",
      waterZones: "optional distant bay visible beyond or beside the foliage; foreground is paved",
      shorelineBand: "dense green shrubs and palms as lateral barrier; metal guardrail hint in mid-ground",
      dryVehiclePlatform: "flat cobblestone or interlocking paver surface in the foreground where the vehicle sits; may have a white parking line",
      puddleZones: "none or minimal unless the upload implies wet ground; avoid mirror puddles under the car",
      forbiddenForegroundZones: "do not create a mirror-like puddle under the car",
      vegetationAnchors: "green bushes and 2-3 palm trees framing left and right; foliage reads as tropical coastal",
      placementRules: [
        "Keep all tires fully on the paved cobblestone/paver surface.",
        "Do not let water or vegetation overlap tire contact patches.",
        "Shrubs and palms stay in mid-ground; vehicle remains hero in foreground.",
      ],
    },
  },
};


export const LOCATION_CATALOG: readonly LocationCatalogEntry[] = [
  ...SYSTEM_LOCATION_SEEDS,
  ...MIAMI_DADE_LOCATION_SEEDS,
  ...CURATED_NORTH_AMERICA_LOCATION_SEEDS,
].map((entry) => ({
  ...entry,
  slug: entry.slug ?? buildLocationSlug(entry.id),
  ...getLocationPreviewManifestEntry(entry.id),
  ...LOCATION_HIERARCHY_OVERRIDES[entry.id],
}));

export const LOCATION_CATALOG_BY_ID = new Map(LOCATION_CATALOG.map((entry) => [entry.id, entry]));

/**
 * Picker thumbnail only when the catalog entry has an explicit `previewImage` (e.g. LOCATION_HIERARCHY_OVERRIDES),
 * or inherits one from a parent neighborhood. No generic stock fallbacks.
 */
export function hasNativeLocationPreview(entryId: string): boolean {
  return Boolean(LOCATION_HIERARCHY_OVERRIDES[entryId]?.previewImage);
}

export function getLocationPickerPreviewImage(entry: LocationCatalogEntry): string | undefined {
  if (entry.previewImage) return entry.previewImage;
  if (entry.parentId) {
    const parent = LOCATION_CATALOG_BY_ID.get(entry.parentId);
    if (parent) return getLocationPickerPreviewImage(parent);
  }
  return undefined;
}

/**
 * Image used as fal location soft-reference: explicit softReference, else the same preview
 * shown in Pick location (so generation matches what the user selected).
 */
export function getLocationSoftReferenceImage(entry: LocationCatalogEntry | null | undefined): string | undefined {
  if (!entry) return undefined;
  if (entry.softReferenceImage) return entry.softReferenceImage;
  if (entry.previewImage) return entry.previewImage;
  if (entry.parentId) {
    const parent = LOCATION_CATALOG_BY_ID.get(entry.parentId);
    if (parent) return getLocationSoftReferenceImage(parent);
  }
  return undefined;
}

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
  const custom = parseCustomLocationId(id);
  if (custom) return custom.cityName;
  return getLocationCatalogEntry(id)?.label ?? id;
}

export function getLocationBreadcrumbLabel(id: string | null | undefined) {
  if (!id || id === AUTO_LOCATION_ID) return "Keep same";
  if (id === "transparent") return "Transparent PNG";
  if (typeof id === "string" && id.startsWith("color:")) {
    const hex = id.slice("color:".length);
    return hex ? `Color ${hex.toUpperCase()}` : "Custom color";
  }
  const custom = parseCustomLocationId(id);
  if (custom) return `${custom.countryName} / ${custom.cityName}`;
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
  const custom = parseCustomLocationId(id);
  if (custom) {
    const segments: string[] = [];
    if (options?.includeCountry) segments.push(custom.countryName);
    if (options?.includeCity !== false) segments.push(custom.cityName);
    return segments.join(" / ");
  }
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
  if (!id || id === AUTO_LOCATION_ID) return false;
  if (id === "transparent") return true;
  if (id.startsWith("color:") && /^color:#[0-9A-Fa-f]{6}$/.test(id)) return true;
  return LOCATION_CATALOG_BY_ID.has(id) || isCustomLocationId(id);
}

export function getLocationSlug(id: string) {
  return LOCATION_SLUG_OVERRIDES[id] ?? id.replaceAll("_", "-");
}
