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

type OfficialMiamiNeighborhoodProfile = {
  description: string;
  tags: LocationFilter[];
  groupSlug: LocationFilter;
  groupName: string;
  emoji: string;
  gradient: string;
  editorialContext: string;
};

const OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES = [
  "36th Street Strip",
  "79th Street",
  "Allapattah Industrial District",
  "Auburndale",
  "Bay Heights",
  "Bayfront",
  "Baypoint",
  "Bayside",
  "Belle Island",
  "Belle Meade",
  "Belle Meade West",
  "Bicentennial Park",
  "Bird Grove East",
  "Bird Grove West",
  "Biscayne Island",
  "Biscayne Plaza",
  "Brentwood",
  "Brickell Business District",
  "Brickell Key",
  "Brickell Residential District",
  "Brickell Village",
  "Buena Vista Heights",
  "Buena Vista West",
  "CBD",
  "Citrus Grove",
  "Civic Center",
  "Coral Gate",
  "Culmer",
  "Curtis Park",
  "Design District",
  "Douglas Park",
  "East Grove",
  "East Little Havana",
  "Edgewater",
  "Edison",
  "Fair Isle",
  "Fashion District",
  "Flagami",
  "Flora Park",
  "Government Center",
  "Grove Center",
  "Hadley Park",
  "Haynesworth",
  "Highland Park",
  "Historic Buena Vista East",
  "King Heights",
  "La Pastorita",
  "Latin Quarter",
  "Le Jeune Gardens",
  "Legion Park",
  "Lemon City/Little Haiti",
  "Liberty Square",
  "Little Managua",
  "Little River Central",
  "Little River Gardens",
  "Little River Industrial District",
  "Lummus Park",
  "Magnolia Park",
  "MDCC",
  "Media Art Entertainment",
  "Melrose",
  "Miami Avenue",
  "Midtown",
  "Morningside",
  "North Grapeland Heights",
  "North Grove",
  "North Sewell Park",
  "Northeast Overtown",
  "Northwestern Estates",
  "Oakland Grove",
  "Old San Juan",
  "Omni/PAC",
  "Orange Bowl",
  "Orchard Villa",
  "Palm Bay",
  "Palm Grove",
  "Parkdale North",
  "Parkdale South",
  "Parkwest",
  "Pelican Harbor",
  "Port of Miami",
  "Rainbow Village",
  "Riverfront",
  "Roads",
  "San Marco Island",
  "Santa Clara",
  "Shenandoah North",
  "Shenandoah South",
  "Shorecrest",
  "Silver Bluff",
  "South Grapeland Heights",
  "South Grove",
  "South Grove Bayside",
  "South Sewell Park",
  "Southeast Overtown",
  "Spring Garden",
  "Town Park",
  "Virginia Key",
  "Vizcaya",
  "Watson Island",
  "West Brickell",
  "West Grapeland Heights",
  "West Grove",
  "Wynwood Industrial District",
] as const;

const OFFICIAL_MIAMI_EXISTING_ID_BY_NAME: Partial<Record<(typeof OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES)[number], string>> = {
  "Design District": "design_district",
  "Virginia Key": "virginia_key",
};

const OFFICIAL_MIAMI_SLUG_OVERRIDES: Partial<Record<(typeof OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES)[number], string>> = {
  "Brickell Key": "brickell-key-neighborhood",
  "Lummus Park": "lummus-park-neighborhood",
  "Watson Island": "watson-island-neighborhood",
};

const OFFICIAL_MIAMI_FEATURED_NAMES = new Set<(typeof OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES)[number]>([
  "Bay Heights",
  "Brickell Business District",
  "Brickell Residential District",
  "Brickell Village",
  "Design District",
  "Edgewater",
  "Roads",
  "Shenandoah South",
  "South Grove",
  "Virginia Key",
  "West Brickell",
  "Wynwood Industrial District",
]);

const OFFICIAL_MIAMI_PROFILE_OVERRIDES: Partial<
  Record<(typeof OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES)[number], Partial<OfficialMiamiNeighborhoodProfile>>
> = {
  "36th Street Strip": {
    description: "Commercial corridor",
    editorialContext: "A denser retail stretch with more street energy than a broad residential district.",
  },
  "79th Street": {
    description: "Main east-west corridor",
    editorialContext: "A recognizable Miami roadway backdrop with neighborhood storefront rhythm and traffic depth.",
  },
  "Bay Heights": {
    description: "Leafy bayfront enclave",
    tags: ["nature", "ocean"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-400 to-cyan-500",
    editorialContext: "Quiet residential streets, greenery, and water-adjacent light with a more upscale feel.",
  },
  Bayfront: {
    description: "Downtown waterfront edge",
    tags: ["ocean", "urban"],
    groupSlug: "ocean",
    groupName: "Ocean",
    emoji: "🌊",
    gradient: "from-cyan-400 to-sky-500",
    editorialContext: "A downtown waterfront backdrop with open bay light and a more public civic feel.",
  },
  Bayside: {
    description: "Tourist waterfront core",
    tags: ["ocean", "urban"],
    groupSlug: "ocean",
    groupName: "Ocean",
    emoji: "🌊",
    gradient: "from-cyan-400 to-sky-500",
    editorialContext: "One of the clearest downtown waterfront signals, with boats, bay context, and pedestrian energy.",
  },
  "Brickell Business District": {
    description: "High-rise business core",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-indigo-600 to-slate-700",
    editorialContext: "Dense glass towers and a luxury business-district feel that reads immediately as central Miami.",
  },
  "Brickell Residential District": {
    description: "Residential high-rise zone",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-indigo-500 to-slate-700",
    editorialContext: "Tall residential towers, polished streets, and a slightly calmer Brickell look than the business core.",
  },
  "Brickell Village": {
    description: "Walkable Brickell core",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-violet-500 to-slate-700",
    editorialContext: "A more neighborhood-scaled Brickell backdrop with storefronts, sidewalks, and polished urban density.",
  },
  "Brickell Key": {
    description: "Island residential enclave",
    tags: ["ocean", "urban"],
    groupSlug: "ocean",
    groupName: "Ocean",
    emoji: "🌊",
    gradient: "from-cyan-400 to-blue-500",
    editorialContext: "A calmer island setting with water, skyline views, and more breathing room than the rest of Brickell.",
  },
  CBD: {
    description: "Central downtown core",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-slate-600 to-indigo-700",
    editorialContext: "The most central downtown signal, with towers, transit, and a true city-core backdrop.",
  },
  "Design District": {
    description: "Luxury retail district",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-stone-300 to-amber-300",
    editorialContext: "Modern facades, cleaner streets, and a curated luxury feel for premium inventory.",
  },
  "East Grove": {
    description: "Bay-adjacent Grove section",
    tags: ["nature", "ocean"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-400 to-cyan-500",
    editorialContext: "Tree cover, calmer streets, and soft bay-adjacent light that still feels unmistakably Miami.",
  },
  "Edgewater": {
    description: "Waterfront urban district",
    tags: ["urban", "ocean"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-sky-500 to-indigo-700",
    editorialContext: "High-rise frontage, Biscayne Bay proximity, and a cleaner waterfront skyline than the downtown core.",
  },
  "Grove Center": {
    description: "Village-style Grove core",
    tags: ["nature", "urban"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-500 to-teal-500",
    editorialContext: "A more walkable Grove center with mature trees, shops, and a laid-back upscale neighborhood feel.",
  },
  "Lemon City/Little Haiti": {
    description: "Historic north Miami district",
    tags: ["urban", "nature"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-orange-500 to-rose-500",
    editorialContext: "A more local, residential-urban part of Miami with cultural identity and less polished downtown energy.",
  },
  "Lummus Park": {
    description: "Historic park district",
    tags: ["nature", "urban"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-500 to-sky-400",
    editorialContext: "A greener civic setting with a more historic, downtown-adjacent feel than a generic park background.",
  },
  "Media Art Entertainment": {
    description: "Arts and events district",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-fuchsia-500 to-indigo-700",
    editorialContext: "An arts-led downtown area with more venue energy and contemporary city context than the CBD.",
  },
  "North Grove": {
    description: "Shaded Grove neighborhood",
    tags: ["nature", "urban"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-500 to-slate-600",
    editorialContext: "Leafy streets and heritage homes with a polished but more residential Coconut Grove signal.",
  },
  "Omni/PAC": {
    description: "Performing arts district",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-violet-500 to-indigo-700",
    editorialContext: "A downtown-adjacent arts corridor with a more civic and cultural skyline backdrop.",
  },
  "Port of Miami": {
    description: "Harbor and cruise terminal district",
    tags: ["marina", "ocean", "urban"],
    groupSlug: "marina",
    groupName: "Marina",
    emoji: "⛵",
    gradient: "from-sky-500 to-blue-600",
    editorialContext: "Open water, port infrastructure, and one of the strongest maritime signals in Miami.",
  },
  Riverfront: {
    description: "Miami River edge",
    tags: ["marina", "urban"],
    groupSlug: "marina",
    groupName: "Marina",
    emoji: "⛵",
    gradient: "from-cyan-500 to-blue-600",
    editorialContext: "A tighter waterfront backdrop along the Miami River with more boats, bridges, and urban context.",
  },
  Roads: {
    description: "Historic residential grid",
    tags: ["urban", "nature"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-slate-500 to-emerald-600",
    editorialContext: "A classic Miami residential grid with mature trees and cleaner streets than the downtown core.",
  },
  "Shenandoah South": {
    description: "Historic residential neighborhood",
    tags: ["nature", "urban"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-500 to-slate-600",
    editorialContext: "Quiet streets, mature trees, and a more lived-in residential Miami character than the core districts.",
  },
  "South Grove": {
    description: "Village-style coastal neighborhood",
    tags: ["nature", "ocean"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-400 to-cyan-500",
    editorialContext: "Tree-lined streets, upscale homes, and softer Biscayne Bay light without a heavy skyline backdrop.",
  },
  "South Grove Bayside": {
    description: "Bayfront Grove section",
    tags: ["nature", "ocean"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-400 to-cyan-500",
    editorialContext: "An especially bay-facing Grove variation with more water, palms, and open tropical light.",
  },
  "Virginia Key": {
    description: "Coastal natural island",
    tags: ["nature", "ocean"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-cyan-400 to-emerald-500",
    editorialContext: "A quieter, more natural coastal look with dunes, open sky, and less city clutter.",
  },
  Vizcaya: {
    description: "Historic bayfront estate area",
    tags: ["nature", "ocean"],
    groupSlug: "nature",
    groupName: "Nature",
    emoji: "🌴",
    gradient: "from-emerald-400 to-cyan-500",
    editorialContext: "Bayfront greenery and historic-estate context for listings that want a refined tropical signal.",
  },
  "Watson Island": {
    description: "Harbor-side island district",
    tags: ["marina", "ocean", "urban"],
    groupSlug: "marina",
    groupName: "Marina",
    emoji: "⛵",
    gradient: "from-sky-500 to-blue-700",
    editorialContext: "Island roads, harbor context, and a skyline-facing waterfront feel between downtown and the bay.",
  },
  "West Brickell": {
    description: "Residential Brickell edge",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-slate-600 to-indigo-700",
    editorialContext: "A slightly calmer Brickell edge with city access but less glass-and-water intensity than the waterfront side.",
  },
  "Wynwood Industrial District": {
    description: "Warehouse arts district",
    tags: ["urban"],
    groupSlug: "urban",
    groupName: "Urban",
    emoji: "🏙️",
    gradient: "from-fuchsia-500 to-indigo-700",
    editorialContext: "Warehouse texture, murals, and a more editorial street look than polished downtown districts.",
  },
};

function buildOfficialMiamiNeighborhoodId(name: string) {
  return `miami_${slugifyLocationName(name).replaceAll("-", "_")}`;
}

function buildOfficialMiamiNeighborhoodSlug(name: string) {
  return OFFICIAL_MIAMI_SLUG_OVERRIDES[name as keyof typeof OFFICIAL_MIAMI_SLUG_OVERRIDES] ?? slugifyLocationName(name);
}

function inferOfficialMiamiNeighborhoodProfile(name: string): OfficialMiamiNeighborhoodProfile {
  const lowerName = name.toLowerCase();

  let tags: LocationFilter[] = ["urban"];
  if (/harbor|port|riverfront|bayfront|bayside|waterfront/.test(lowerName)) {
    tags = ["marina", "ocean", "urban"];
  } else if (/bay|island|key|shore|pelican|vizcaya/.test(lowerName)) {
    tags = ["ocean", "nature"];
  } else if (/grove|park|garden|heights|palm|flora|magnolia|spring/.test(lowerName)) {
    tags = ["nature", "urban"];
  }

  const primaryTag = tags.includes("marina")
    ? "marina"
    : tags.includes("ocean")
      ? "ocean"
      : tags.includes("nature")
        ? "nature"
        : "urban";

  const defaults: Record<LocationFilter, Omit<OfficialMiamiNeighborhoodProfile, "tags">> = {
    ocean: {
      description: "Water-adjacent district",
      groupSlug: "ocean",
      groupName: "Ocean",
      emoji: "🌊",
      gradient: "from-cyan-400 to-blue-500",
      editorialContext: "Open sky, bay-adjacent light, and a stronger tropical waterfront signal than a generic city street.",
    },
    urban: {
      description: "City district",
      groupSlug: "urban",
      groupName: "Urban",
      emoji: "🏙️",
      gradient: "from-slate-600 to-indigo-700",
      editorialContext: "Miami street grid, neighborhood architecture, and an urban backdrop that stays believable for listing photos.",
    },
    nature: {
      description: "Leafy neighborhood",
      groupSlug: "nature",
      groupName: "Nature",
      emoji: "🌴",
      gradient: "from-emerald-500 to-teal-500",
      editorialContext: "More tree cover, softer streets, and a calmer residential look than the downtown core.",
    },
    bridge: {
      description: "Bridge district",
      groupSlug: "bridge",
      groupName: "Bridge",
      emoji: "🌉",
      gradient: "from-sky-500 to-blue-600",
      editorialContext: "Fast road lines, open water, and skyline depth that help hero shots feel dynamic.",
    },
    marina: {
      description: "Waterfront district",
      groupSlug: "marina",
      groupName: "Marina",
      emoji: "⛵",
      gradient: "from-sky-500 to-blue-600",
      editorialContext: "Marina edges, bay access, and waterfront context that reads as premium without forcing a beach look.",
    },
    studio: {
      description: "Studio district",
      groupSlug: "studio",
      groupName: "Studio",
      emoji: "⬜",
      gradient: "from-neutral-200 to-neutral-300",
      editorialContext: "A controlled, minimal background with fewer neighborhood cues than a real Miami exterior.",
    },
  };

  const override = OFFICIAL_MIAMI_PROFILE_OVERRIDES[name as keyof typeof OFFICIAL_MIAMI_PROFILE_OVERRIDES] ?? {};
  return {
    ...defaults[primaryTag],
    ...override,
    tags: override.tags ?? tags,
  };
}

function createOfficialMiamiNeighborhoodSeed(name: string): LocationSeed {
  const profile = inferOfficialMiamiNeighborhoodProfile(name);
  const slug = buildOfficialMiamiNeighborhoodSlug(name);
  return {
    id: buildOfficialMiamiNeighborhoodId(name),
    slug,
    label: name,
    description: profile.description,
    prompt: `${name} in Miami, Florida. ${profile.editorialContext} Professional automotive photography backdrop, realistic neighborhood context, listing-ready, believable Miami environment.`,
    emoji: profile.emoji,
    gradient: profile.gradient,
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: profile.groupSlug,
    groupName: profile.groupName,
    tags: profile.tags,
    featured: OFFICIAL_MIAMI_FEATURED_NAMES.has(name as (typeof OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES)[number]),
    searchTerms: buildSearchTerms(name, profile.description, profile.groupName, profile.tags, [
      "official miami neighborhood",
      "city of miami",
      "florida",
    ]),
    status: "active",
    kind: "neighborhood",
    neighborhoodSlug: slug,
    neighborhoodName: name,
    seoEnabled: true,
    editorialContext: profile.editorialContext,
  };
}

const OFFICIAL_MIAMI_NEIGHBORHOOD_SEED: LocationSeed[] = OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES
  .filter((name) => !OFFICIAL_MIAMI_EXISTING_ID_BY_NAME[name as keyof typeof OFFICIAL_MIAMI_EXISTING_ID_BY_NAME])
  .map((name) => createOfficialMiamiNeighborhoodSeed(name));

export const OFFICIAL_MIAMI_NEIGHBORHOOD_IDS = new Set<string>(
  OFFICIAL_MIAMI_NEIGHBORHOOD_NAMES.map(
    (name) =>
      OFFICIAL_MIAMI_EXISTING_ID_BY_NAME[name as keyof typeof OFFICIAL_MIAMI_EXISTING_ID_BY_NAME] ??
      buildOfficialMiamiNeighborhoodId(name)
  )
);

const OFFICIAL_MIAMI_GENERATED_NEIGHBORHOOD_IDS = new Set(
  OFFICIAL_MIAMI_NEIGHBORHOOD_SEED.map((entry) => entry.id)
);

const LOCATION_CATALOG_SEED: LocationSeed[] = [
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
    id: "south_beach",
    label: "South Beach",
    description: "Art Deco",
    prompt: "South Beach Miami Art Deco, Ocean Drive, pastel historic buildings, palm trees. Iconic Miami.",
    emoji: "🏛️",
    gradient: "from-pink-400 via-rose-300 to-amber-200",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean", "urban"],
    featured: FEATURED_LOCATION_IDS.has("south_beach"),
    searchTerms: buildSearchTerms("South Beach", "Art Deco", "Ocean", ["ocean", "urban"], ["Ocean Drive", "Miami Beach"]),
    status: "active",
  },
  {
    id: "south_beach_ocean_drive",
    label: "Ocean Drive",
    description: "Art Deco street",
    prompt: "South Beach Miami, Ocean Drive, Art Deco facades, pastel buildings, palm-lined street.",
    emoji: "🏛️",
    gradient: "from-pink-400 to-rose-400",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean", "urban"],
    featured: false,
    searchTerms: buildSearchTerms("Ocean Drive", "Art Deco street", "Ocean", ["ocean", "urban"], ["South Beach"]),
    status: "active",
  },
  {
    id: "south_beach_beachfront",
    label: "Lummus Park",
    description: "South Beach oceanfront",
    prompt: "South Beach Miami, beachfront, ocean and sand, palm trees, coastal vibe.",
    emoji: "🌊",
    gradient: "from-cyan-400 to-amber-300",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Lummus Park", "South Beach oceanfront", "Ocean", ["ocean"], ["South Beach", "beachfront"]),
    status: "active",
  },
  {
    id: "rickenbacker",
    label: "Rickenbacker Causeway",
    description: "Bridge to Key Biscayne",
    prompt: "Rickenbacker Causeway Miami, panoramic skyline over water, elevated bridge, Biscayne Bay.",
    emoji: "🌉",
    gradient: "from-sky-500 to-blue-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "bridge",
    groupName: "Bridge",
    tags: ["bridge", "ocean"],
    featured: true,
    searchTerms: buildSearchTerms("Rickenbacker Causeway", "Bridge to Key Biscayne", "Bridge", ["bridge", "ocean"], ["skyline", "bay"]),
    status: "active",
  },
  {
    id: "rickenbacker_skyline",
    label: "Rickenbacker Bridge",
    description: "Skyline from causeway",
    prompt: "Rickenbacker Causeway, Miami skyline from bridge, water below, dramatic urban view.",
    emoji: "🌉",
    gradient: "from-sky-600 to-blue-700",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "bridge",
    groupName: "Bridge",
    tags: ["bridge", "ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Rickenbacker Bridge", "Skyline from causeway", "Bridge", ["bridge", "ocean"], ["Rickenbacker", "Miami skyline"]),
    status: "active",
  },
  {
    id: "rickenbacker_water",
    label: "Hobie Beach",
    description: "Under Rickenbacker",
    prompt: "Rickenbacker area, calm water view, Biscayne Bay, Miami skyline in distance.",
    emoji: "🌊",
    gradient: "from-blue-500 to-cyan-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Hobie Beach", "Under Rickenbacker", "Ocean", ["ocean"], ["Rickenbacker", "Biscayne Bay"]),
    status: "active",
  },
  {
    id: "brickell",
    label: "Brickell",
    description: "Financial district",
    prompt: "Brickell Miami, modern high-rises, urban skyline. Downtown Miami.",
    emoji: "🏙️",
    gradient: "from-indigo-600 to-slate-700",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Brickell", "Financial district", "Urban", ["urban"], ["downtown", "skyline"]),
    status: "active",
  },
  {
    id: "brickell_skyline",
    label: "Brickell Bay Drive",
    description: "Waterfront skyline",
    prompt: "Brickell Miami, downtown towers, urban high-rises.",
    emoji: "🏙️",
    gradient: "from-indigo-700 to-slate-800",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Brickell Bay Drive", "Waterfront skyline", "Urban", ["urban"], ["Brickell", "bay drive"]),
    status: "active",
  },
  {
    id: "brickell_street",
    label: "Brickell Avenue",
    description: "Main boulevard",
    prompt: "Brickell Miami, street level, modern buildings, urban downtown feel.",
    emoji: "🛣️",
    gradient: "from-slate-600 to-indigo-700",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Brickell Avenue", "Main boulevard", "Urban", ["urban"], ["Brickell"]),
    status: "active",
  },
  {
    id: "venetian",
    label: "Venetian Causeway",
    description: "Islands, bay views",
    prompt: "Venetian Causeway Miami, waterfront estates, calm water views.",
    emoji: "🌊",
    gradient: "from-cyan-400 to-teal-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["ocean", "marina"],
    featured: false,
    searchTerms: buildSearchTerms("Venetian Causeway", "Islands, bay views", "Marina", ["ocean", "marina"], ["waterfront estates"]),
    status: "active",
  },
  {
    id: "venetian_waterfront",
    label: "Venetian Islands",
    description: "Waterfront estates",
    prompt: "Venetian Causeway, waterfront estate, calm water, luxury Miami feel.",
    emoji: "🌊",
    gradient: "from-teal-500 to-cyan-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["ocean", "marina"],
    featured: false,
    searchTerms: buildSearchTerms("Venetian Islands", "Waterfront estates", "Marina", ["ocean", "marina"], ["Venetian Causeway"]),
    status: "active",
  },
  {
    id: "old_cutler",
    label: "Old Cutler Road",
    description: "Coral Gables",
    prompt: "Old Cutler Road Miami, tunnel of ancient banyan trees, Coral Gables. Scenic nature.",
    emoji: "🌳",
    gradient: "from-emerald-600 to-green-800",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "nature",
    groupName: "Nature",
    tags: ["nature"],
    featured: true,
    searchTerms: buildSearchTerms("Old Cutler Road", "Coral Gables", "Nature", ["nature"], ["banyan trees", "greenery"]),
    status: "active",
  },
  {
    id: "old_cutler_tunnel",
    label: "Old Cutler Banyan Tunnel",
    description: "Tree canopy road",
    prompt: "Old Cutler Road, tunnel of banyan trees, lush green canopy, Coral Gables.",
    emoji: "🌳",
    gradient: "from-emerald-700 to-green-900",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "nature",
    groupName: "Nature",
    tags: ["nature"],
    featured: false,
    searchTerms: buildSearchTerms("Old Cutler Banyan Tunnel", "Tree canopy road", "Nature", ["nature"], ["Old Cutler", "Coral Gables"]),
    status: "active",
  },
  {
    id: "miami_beach",
    label: "Miami Beach",
    description: "Ocean, palms",
    prompt: "Miami Beach, palm trees, ocean. Classic tropical Florida.",
    emoji: "☀️",
    gradient: "from-amber-400 via-orange-300 to-rose-300",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: true,
    searchTerms: buildSearchTerms("Miami Beach", "Ocean, palms", "Ocean", ["ocean"], ["coastal", "tropical"]),
    status: "active",
  },
  {
    id: "miami_beach_palms",
    label: "North Beach",
    description: "Miami Beach north",
    prompt: "Miami Beach, palm trees, tropical ocean view.",
    emoji: "☀️",
    gradient: "from-amber-500 to-orange-400",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: false,
    searchTerms: buildSearchTerms("North Beach", "Miami Beach north", "Ocean", ["ocean"], ["Miami Beach"]),
    status: "active",
  },
  {
    id: "miami_beach_boardwalk",
    label: "Miami Beach Boardwalk",
    description: "Ocean Drive boardwalk",
    prompt: "Miami Beach, boardwalk, palms, ocean, classic Florida coastal.",
    emoji: "🪵",
    gradient: "from-rose-400 to-amber-400",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Miami Beach Boardwalk", "Ocean Drive boardwalk", "Ocean", ["ocean"], ["Miami Beach"]),
    status: "active",
  },
  {
    id: "wynwood",
    label: "Wynwood",
    description: "Arts district",
    prompt: "Wynwood Miami, colorful street art mural wall, urban graffiti backdrop. Iconic arts district.",
    emoji: "🎨",
    gradient: "from-fuchsia-500 via-pink-400 to-orange-400",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: true,
    searchTerms: buildSearchTerms("Wynwood", "Arts district", "Urban", ["urban"], ["murals", "street art"]),
    status: "active",
  },
  {
    id: "wynwood_mural",
    label: "Wynwood Walls",
    description: "Mural park",
    prompt: "Wynwood Miami, bold mural artwork, vibrant painted wall, street art background.",
    emoji: "🎨",
    gradient: "from-violet-500 to-pink-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Wynwood Walls", "Mural park", "Urban", ["urban"], ["Wynwood", "street art"]),
    status: "active",
  },
  {
    id: "key_biscayne",
    label: "Key Biscayne",
    description: "Island, Crandon Park",
    prompt: "Key Biscayne Miami, coastal road, palms, ocean view, Crandon Park vibe. Tropical island.",
    emoji: "🏝️",
    gradient: "from-cyan-500 to-teal-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: true,
    searchTerms: buildSearchTerms("Key Biscayne", "Island, Crandon Park", "Ocean", ["ocean"], ["coastal road", "Crandon Park"]),
    status: "active",
  },
  {
    id: "key_biscayne_lighthouse",
    label: "Bill Baggs Lighthouse",
    description: "Lighthouse park",
    prompt: "Key Biscayne, Bill Baggs lighthouse area, ocean, historic tower, coastal road.",
    emoji: "🗼",
    gradient: "from-cyan-600 to-blue-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Bill Baggs Lighthouse", "Lighthouse park", "Ocean", ["ocean"], ["Key Biscayne", "Cape Florida"]),
    status: "active",
  },
  {
    id: "coconut_grove",
    label: "Coconut Grove",
    description: "Marina village",
    prompt: "Coconut Grove Miami, marina, sailboats, waterfront, tropical greenery. Laid-back luxury.",
    emoji: "⛵",
    gradient: "from-blue-400 to-emerald-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["marina", "ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Coconut Grove", "Marina village", "Marina", ["marina", "ocean"], ["sailboats", "waterfront"]),
    status: "active",
  },
  {
    id: "coconut_grove_marina",
    label: "Dinner Key Marina",
    description: "Coconut Grove",
    prompt: "Coconut Grove, marina dock, boats, calm water, yacht club feel.",
    emoji: "⛵",
    gradient: "from-blue-500 to-teal-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["marina", "ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Dinner Key Marina", "Coconut Grove", "Marina", ["marina", "ocean"], ["boats", "Coconut Grove"]),
    status: "active",
  },
  {
    id: "macarthur",
    label: "MacArthur Causeway",
    description: "Bridge to Miami Beach",
    prompt: "MacArthur Causeway Miami, bridge over water, Miami skyline, Biscayne Bay. Urban causeway.",
    emoji: "🌉",
    gradient: "from-slate-500 to-blue-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "bridge",
    groupName: "Bridge",
    tags: ["bridge", "ocean"],
    featured: true,
    searchTerms: buildSearchTerms("MacArthur Causeway", "Bridge to Miami Beach", "Bridge", ["bridge", "ocean"], ["skyline", "Biscayne Bay"]),
    status: "active",
  },
  {
    id: "macarthur_skyline",
    label: "Watson Island",
    description: "MacArthur Causeway",
    prompt: "MacArthur Causeway, panoramic skyline from bridge, water, downtown view.",
    emoji: "🌉",
    gradient: "from-slate-600 to-indigo-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "bridge",
    groupName: "Bridge",
    tags: ["bridge", "ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Watson Island", "MacArthur Causeway", "Bridge", ["bridge", "ocean"], ["skyline", "MacArthur"]),
    status: "active",
  },
  {
    id: "design_district",
    label: "Design District",
    description: "Miami",
    prompt: "Miami Design District, modern architecture, luxury boutiques, clean lines. Contemporary urban.",
    emoji: "🏛️",
    gradient: "from-stone-400 to-neutral-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: true,
    searchTerms: buildSearchTerms("Design District", "Miami", "Urban", ["urban"], ["luxury boutiques", "modern architecture"]),
    status: "active",
  },
  {
    id: "little_havana",
    label: "Little Havana",
    description: "Calle Ocho",
    prompt: "Little Havana Miami, Calle Ocho, colorful Latin culture, palm trees, domino park vibe.",
    emoji: "🇨🇺",
    gradient: "from-amber-500 via-orange-400 to-rose-400",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Little Havana", "Calle Ocho", "Urban", ["urban"], ["Latin culture"]),
    status: "active",
  },
  {
    id: "bayside",
    label: "Bayside Marketplace",
    description: "Downtown marina",
    prompt: "Bayside Miami, marina, downtown skyline across water, boats. Waterfront marketplace.",
    emoji: "🛥️",
    gradient: "from-sky-500 to-blue-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["marina", "ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Bayside Marketplace", "Downtown marina", "Marina", ["marina", "ocean"], ["boats", "downtown"]),
    status: "active",
  },
  {
    id: "museum_park",
    label: "Museum Park",
    description: "Downtown waterfront",
    prompt: "Museum Park Miami, Pérez Art Museum area, modern waterfront, bay views. Cultural district.",
    emoji: "🏛️",
    gradient: "from-slate-500 to-cyan-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["ocean", "urban"],
    featured: false,
    searchTerms: buildSearchTerms("Museum Park", "Downtown waterfront", "Urban", ["ocean", "urban"], ["Perez Art Museum", "bay views"]),
    status: "active",
  },
  {
    id: "brickell_key",
    label: "Brickell Key",
    description: "Brickell island",
    prompt: "Brickell Key Miami, island, water views, skyline from island, luxury condo backdrop.",
    emoji: "🏝️",
    gradient: "from-indigo-500 to-cyan-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean"],
    featured: false,
    searchTerms: buildSearchTerms("Brickell Key", "Brickell island", "Ocean", ["ocean"], ["skyline", "water views"]),
    status: "active",
  },
  {
    id: "virginia_key",
    label: "Virginia Key",
    description: "Beach, park",
    prompt: "Virginia Key Miami, beach road, dunes, ocean, natural coast. Quiet tropical.",
    emoji: "🏖️",
    gradient: "from-amber-400 to-cyan-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "nature",
    groupName: "Nature",
    tags: ["ocean", "nature"],
    featured: false,
    searchTerms: buildSearchTerms("Virginia Key", "Beach, park", "Nature", ["ocean", "nature"], ["dunes", "natural coast"]),
    status: "active",
  },
  {
    id: "collins_ave",
    label: "Collins Avenue",
    description: "Miami Beach oceanfront",
    prompt: "Collins Avenue Miami Beach, palm-lined oceanfront boulevard, Art Deco hotels, classic Florida.",
    emoji: "🛣️",
    gradient: "from-rose-400 to-amber-400",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "ocean",
    groupName: "Ocean",
    tags: ["ocean", "urban"],
    featured: false,
    searchTerms: buildSearchTerms("Collins Avenue", "Miami Beach oceanfront", "Ocean", ["ocean", "urban"], ["Art Deco hotels"]),
    status: "active",
  },
  {
    id: "downtown_miami",
    label: "Downtown Miami",
    description: "Government Center",
    prompt: "Downtown Miami, government center, city hall area, urban towers. Different from Brickell.",
    emoji: "🏙️",
    gradient: "from-slate-600 to-indigo-700",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Downtown Miami", "Government Center", "Urban", ["urban"], ["city hall", "towers"]),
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

const EXTRA_LOCATION_CATALOG_SEED: LocationSeed[] = [
  {
    id: "coconut_grove_cocowalk",
    label: "CocoWalk",
    description: "Open-air village center",
    prompt: "Coconut Grove Miami, CocoWalk area, open-air shopping district, polished streets, palms, upscale neighborhood feel.",
    emoji: "🛍️",
    gradient: "from-emerald-500 to-teal-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban", "nature"],
    featured: true,
    searchTerms: buildSearchTerms("CocoWalk", "Open-air village center", "Urban", ["urban", "nature"], ["Coconut Grove", "shopping district"]),
    status: "active",
  },
  {
    id: "coconut_grove_peacock_park",
    label: "Peacock Park",
    description: "Bayfront park in the Grove",
    prompt: "Coconut Grove Miami, Peacock Park, Biscayne Bay waterfront, palms, lawn, tropical park setting with bay views.",
    emoji: "🌴",
    gradient: "from-emerald-400 to-cyan-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "nature",
    groupName: "Nature",
    tags: ["nature", "ocean"],
    featured: true,
    searchTerms: buildSearchTerms("Peacock Park", "Bayfront park", "Nature", ["nature", "ocean"], ["Coconut Grove", "Biscayne Bay"]),
    status: "active",
  },
  {
    id: "coconut_grove_main_highway",
    label: "Main Highway",
    description: "Tree-lined Grove streets",
    prompt: "Coconut Grove Miami, Main Highway, shaded tropical streets, leafy canopy, heritage homes, polished neighborhood road.",
    emoji: "🌳",
    gradient: "from-emerald-600 to-slate-600",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "nature",
    groupName: "Nature",
    tags: ["nature", "urban"],
    featured: false,
    searchTerms: buildSearchTerms("Main Highway", "Tree-lined Grove streets", "Nature", ["nature", "urban"], ["Coconut Grove", "shade"]),
    status: "active",
  },
  {
    id: "coconut_grove_biscayne_waterfront",
    label: "Biscayne Bay Waterfront",
    description: "Open waterfront in Coconut Grove",
    prompt: "Coconut Grove Miami, Biscayne Bay waterfront, sailboats, open bay, tropical luxury waterfront with Miami skyline hints.",
    emoji: "🌊",
    gradient: "from-cyan-500 to-blue-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "marina",
    groupName: "Marina",
    tags: ["ocean", "marina"],
    featured: false,
    searchTerms: buildSearchTerms("Biscayne Bay Waterfront", "Open waterfront in Coconut Grove", "Marina", ["ocean", "marina"], ["Coconut Grove", "Biscayne Bay"]),
    status: "active",
  },
  {
    id: "design_district_palm_court",
    label: "Palm Court",
    description: "Design District landmark court",
    prompt: "Miami Design District, Palm Court, luxury retail architecture, palms, polished public plaza, modern upscale backdrop.",
    emoji: "🌴",
    gradient: "from-stone-300 to-amber-300",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Palm Court", "Design District landmark court", "Urban", ["urban"], ["Design District", "luxury retail"]),
    status: "active",
  },
  {
    id: "little_havana_calle_ocho",
    label: "Calle Ocho",
    description: "Iconic Little Havana corridor",
    prompt: "Little Havana Miami, Calle Ocho, vibrant storefronts, palms, Latin culture, colorful urban neighborhood backdrop.",
    emoji: "🎺",
    gradient: "from-orange-500 to-rose-500",
    countrySlug: DEFAULT_COUNTRY.slug,
    countryName: DEFAULT_COUNTRY.name,
    stateSlug: DEFAULT_STATE.slug,
    stateName: DEFAULT_STATE.name,
    citySlug: DEFAULT_CITY.slug,
    cityName: DEFAULT_CITY.name,
    groupSlug: "urban",
    groupName: "Urban",
    tags: ["urban"],
    featured: false,
    searchTerms: buildSearchTerms("Calle Ocho", "Iconic Little Havana corridor", "Urban", ["urban"], ["Little Havana", "Latin culture"]),
    status: "active",
  },
];

const LOCATION_HIERARCHY_OVERRIDES: Record<string, Partial<LocationCatalogEntry>> = {
  none: {
    kind: "system",
    seoEnabled: false,
  },
  studio: {
    kind: "system",
    seoEnabled: false,
  },
  south_beach: {
    kind: "neighborhood",
    neighborhoodSlug: "south-beach",
    neighborhoodName: "South Beach",
    seoEnabled: true,
    editorialContext: "Art Deco facades, palm-lined streets, and bright ocean-adjacent light.",
  },
  south_beach_ocean_drive: {
    kind: "spot",
    parentId: "south_beach",
    neighborhoodSlug: "south-beach",
    neighborhoodName: "South Beach",
    spotSlug: "ocean-drive",
    spotName: "Ocean Drive",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A classic Miami strip for bold hero shots with hospitality and nightlife context.",
  },
  south_beach_beachfront: {
    kind: "spot",
    parentId: "south_beach",
    neighborhoodSlug: "south-beach",
    neighborhoodName: "South Beach",
    spotSlug: "lummus-park",
    spotName: "Lummus Park",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A brighter South Beach option with palms, sand, and open tropical light.",
  },
  rickenbacker: {
    kind: "neighborhood",
    neighborhoodSlug: "rickenbacker-causeway",
    neighborhoodName: "Rickenbacker Causeway",
    seoEnabled: true,
    editorialContext: "Fast bridge lines, bay water, and skyline depth for hero images.",
  },
  rickenbacker_skyline: {
    kind: "spot",
    parentId: "rickenbacker",
    neighborhoodSlug: "rickenbacker-causeway",
    neighborhoodName: "Rickenbacker Causeway",
    spotSlug: "rickenbacker-bridge",
    spotName: "Rickenbacker Bridge",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A skyline-facing bridge angle that keeps the car centered and the bay visible.",
  },
  rickenbacker_water: {
    kind: "spot",
    parentId: "rickenbacker",
    neighborhoodSlug: "rickenbacker-causeway",
    neighborhoodName: "Rickenbacker Causeway",
    spotSlug: "hobie-beach",
    spotName: "Hobie Beach",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A calmer bayfront pull-off with more water and sky than bridge structure.",
  },
  brickell: {
    kind: "neighborhood",
    neighborhoodSlug: "brickell",
    neighborhoodName: "Brickell",
    seoEnabled: true,
    editorialContext: "Dense glass towers and one of Miami's strongest luxury urban signals.",
  },
  brickell_skyline: {
    kind: "spot",
    parentId: "brickell",
    neighborhoodSlug: "brickell",
    neighborhoodName: "Brickell",
    spotSlug: "brickell-bay-drive",
    spotName: "Brickell Bay Drive",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A premium Brickell edge with bay water and tower reflections.",
  },
  brickell_street: {
    kind: "spot",
    parentId: "brickell",
    neighborhoodSlug: "brickell",
    neighborhoodName: "Brickell",
    spotSlug: "brickell-avenue",
    spotName: "Brickell Avenue",
    iconic: true,
    seoEnabled: true,
    editorialContext: "Street-level depth and luxury towers without leaning fully into the waterfront.",
  },
  brickell_key: {
    kind: "spot",
    parentId: "brickell",
    neighborhoodSlug: "brickell",
    neighborhoodName: "Brickell",
    spotSlug: "brickell-key",
    spotName: "Brickell Key",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A calmer Brickell extension that keeps the skyline visible but less dense.",
  },
  venetian: {
    kind: "neighborhood",
    neighborhoodSlug: "venetian-causeway",
    neighborhoodName: "Venetian Causeway",
    seoEnabled: true,
    editorialContext: "A softer bridge corridor with bay water and luxury-home context.",
  },
  venetian_waterfront: {
    kind: "spot",
    parentId: "venetian",
    neighborhoodSlug: "venetian-causeway",
    neighborhoodName: "Venetian Causeway",
    spotSlug: "venetian-islands",
    spotName: "Venetian Islands",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A cleaner luxury-waterfront look when the car needs more breathing room.",
  },
  old_cutler: {
    kind: "neighborhood",
    neighborhoodSlug: "old-cutler-road",
    neighborhoodName: "Old Cutler Road",
    seoEnabled: true,
    editorialContext: "Shaded greenery and banyan canopies for polished but believable listing photos.",
  },
  old_cutler_tunnel: {
    kind: "spot",
    parentId: "old_cutler",
    neighborhoodSlug: "old-cutler-road",
    neighborhoodName: "Old Cutler Road",
    spotSlug: "old-cutler-banyan-tunnel",
    spotName: "Old Cutler Banyan Tunnel",
    iconic: true,
    seoEnabled: true,
    editorialContext: "The strongest canopy-road variation for SUVs, trucks, and premium natural shots.",
  },
  miami_beach: {
    kind: "neighborhood",
    neighborhoodSlug: "miami-beach",
    neighborhoodName: "Miami Beach",
    seoEnabled: true,
    editorialContext: "Classic palms, bright resort light, and broad Florida appeal for clean tropical listings.",
  },
  miami_beach_palms: {
    kind: "spot",
    parentId: "miami_beach",
    neighborhoodSlug: "miami-beach",
    neighborhoodName: "Miami Beach",
    spotSlug: "north-beach",
    spotName: "North Beach",
    seoEnabled: true,
    editorialContext: "A quieter palm-lined variation without the South Beach nightlife signal.",
  },
  miami_beach_boardwalk: {
    kind: "spot",
    parentId: "miami_beach",
    neighborhoodSlug: "miami-beach",
    neighborhoodName: "Miami Beach",
    spotSlug: "miami-beach-boardwalk",
    spotName: "Miami Beach Boardwalk",
    iconic: true,
    seoEnabled: true,
    editorialContext: "Adds a clear coastal-promenade feel while keeping the vehicle central.",
  },
  collins_ave: {
    kind: "spot",
    parentId: "miami_beach",
    neighborhoodSlug: "miami-beach",
    neighborhoodName: "Miami Beach",
    spotSlug: "collins-avenue",
    spotName: "Collins Avenue",
    iconic: true,
    seoEnabled: true,
    editorialContext: "An upscale boulevard look for listings that need hospitality and luxury cues.",
  },
  wynwood: {
    kind: "neighborhood",
    neighborhoodSlug: "wynwood",
    neighborhoodName: "Wynwood",
    seoEnabled: true,
    editorialContext: "Street art, warehouse texture, and a more editorial thumbnail feel.",
  },
  wynwood_mural: {
    kind: "spot",
    parentId: "wynwood",
    neighborhoodSlug: "wynwood",
    neighborhoodName: "Wynwood",
    spotSlug: "wynwood-walls",
    spotName: "Wynwood Walls",
    iconic: true,
    seoEnabled: true,
    editorialContext: "The most recognizable art-driven backdrop in Wynwood for bold inventory shots.",
  },
  key_biscayne: {
    kind: "neighborhood",
    neighborhoodSlug: "key-biscayne",
    neighborhoodName: "Key Biscayne",
    seoEnabled: true,
    editorialContext: "Upscale island roads, palms, and open coastal light.",
  },
  key_biscayne_lighthouse: {
    kind: "spot",
    parentId: "key_biscayne",
    neighborhoodSlug: "key-biscayne",
    neighborhoodName: "Key Biscayne",
    spotSlug: "bill-baggs-lighthouse",
    spotName: "Bill Baggs Lighthouse",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A landmark-led coastal backdrop with more identity than a generic beach road.",
  },
  virginia_key: {
    kind: "neighborhood",
    neighborhoodSlug: "virginia-key",
    neighborhoodName: "Virginia Key",
    seoEnabled: true,
    editorialContext: "A quieter, more natural coastal look with dunes and sky.",
  },
  coconut_grove: {
    kind: "neighborhood",
    neighborhoodSlug: "coconut-grove",
    neighborhoodName: "Coconut Grove",
    seoEnabled: true,
    editorialContext: "A laid-back luxury district with shaded streets, marinas, and Biscayne Bay frontage.",
  },
  coconut_grove_marina: {
    kind: "spot",
    parentId: "coconut_grove",
    neighborhoodSlug: "coconut-grove",
    neighborhoodName: "Coconut Grove",
    spotSlug: "dinner-key-marina",
    spotName: "Dinner Key Marina",
    iconic: true,
    seoEnabled: true,
    editorialContext: "The most marina-forward Grove setting for premium cars and open-water context.",
  },
  coconut_grove_cocowalk: {
    kind: "spot",
    parentId: "coconut_grove",
    neighborhoodSlug: "coconut-grove",
    neighborhoodName: "Coconut Grove",
    spotSlug: "cocowalk",
    spotName: "CocoWalk",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A polished neighborhood core with upscale village energy and no skyscraper overload.",
  },
  coconut_grove_peacock_park: {
    kind: "spot",
    parentId: "coconut_grove",
    neighborhoodSlug: "coconut-grove",
    neighborhoodName: "Coconut Grove",
    spotSlug: "peacock-park",
    spotName: "Peacock Park",
    iconic: true,
    seoEnabled: true,
    editorialContext: "Bayfront greenery and Biscayne Bay context for softer tropical listings.",
  },
  coconut_grove_main_highway: {
    kind: "spot",
    parentId: "coconut_grove",
    neighborhoodSlug: "coconut-grove",
    neighborhoodName: "Coconut Grove",
    spotSlug: "main-highway",
    spotName: "Main Highway",
    seoEnabled: true,
    editorialContext: "A shaded local-street backdrop that feels polished and lived-in instead of touristy.",
  },
  coconut_grove_biscayne_waterfront: {
    kind: "spot",
    parentId: "coconut_grove",
    neighborhoodSlug: "coconut-grove",
    neighborhoodName: "Coconut Grove",
    spotSlug: "biscayne-bay-waterfront",
    spotName: "Biscayne Bay Waterfront",
    seoEnabled: true,
    editorialContext: "A broader Grove waterfront look with more bay and less dock structure than Dinner Key.",
  },
  macarthur: {
    kind: "neighborhood",
    neighborhoodSlug: "macarthur-causeway",
    neighborhoodName: "MacArthur Causeway",
    seoEnabled: true,
    editorialContext: "A wider, more dramatic causeway with strong skyline awareness and hero-shot energy.",
  },
  macarthur_skyline: {
    kind: "spot",
    parentId: "macarthur",
    neighborhoodSlug: "macarthur-causeway",
    neighborhoodName: "MacArthur Causeway",
    spotSlug: "watson-island",
    spotName: "Watson Island",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A skyline-heavy MacArthur option when the listing needs immediate downtown context.",
  },
  design_district: {
    kind: "neighborhood",
    neighborhoodSlug: "design-district",
    neighborhoodName: "Design District",
    seoEnabled: true,
    editorialContext: "Modern facades, cleaner streets, and a curated luxury feel for premium inventory.",
  },
  design_district_palm_court: {
    kind: "spot",
    parentId: "design_district",
    neighborhoodSlug: "design-district",
    neighborhoodName: "Design District",
    spotSlug: "palm-court",
    spotName: "Palm Court",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A landmark retail court that adds upscale architecture without cluttering the frame.",
  },
  little_havana: {
    kind: "neighborhood",
    neighborhoodSlug: "little-havana",
    neighborhoodName: "Little Havana",
    seoEnabled: true,
    editorialContext: "A warmer, more cultural Miami backdrop with street color and local character.",
  },
  little_havana_calle_ocho: {
    kind: "spot",
    parentId: "little_havana",
    neighborhoodSlug: "little-havana",
    neighborhoodName: "Little Havana",
    spotSlug: "calle-ocho",
    spotName: "Calle Ocho",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A recognizable Little Havana corridor with more color and movement than the broader district.",
  },
  downtown_miami: {
    kind: "neighborhood",
    neighborhoodSlug: "downtown-miami",
    neighborhoodName: "Downtown Miami",
    seoEnabled: true,
    editorialContext: "A broader downtown look for listings that want skyline scale and central-city identity.",
  },
  bayside: {
    kind: "spot",
    parentId: "downtown_miami",
    neighborhoodSlug: "downtown-miami",
    neighborhoodName: "Downtown Miami",
    spotSlug: "bayside-marketplace",
    spotName: "Bayside Marketplace",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A busier downtown waterfront with bay, boats, and a recognizable Miami tourism signal.",
  },
  museum_park: {
    kind: "spot",
    parentId: "downtown_miami",
    neighborhoodSlug: "downtown-miami",
    neighborhoodName: "Downtown Miami",
    spotSlug: "museum-park",
    spotName: "Museum Park",
    iconic: true,
    seoEnabled: true,
    editorialContext: "A cleaner cultural waterfront with more space and architectural calm than Bayside.",
  },
};

export const LOCATION_CATALOG: readonly LocationCatalogEntry[] = [
  ...LOCATION_CATALOG_SEED,
  ...EXTRA_LOCATION_CATALOG_SEED,
  ...OFFICIAL_MIAMI_NEIGHBORHOOD_SEED,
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
      entry.id !== "none" &&
      !OFFICIAL_MIAMI_GENERATED_NEIGHBORHOOD_IDS.has(entry.id)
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
  if (!id || id === AUTO_LOCATION_ID) return "Pick for me";
  return getLocationCatalogEntry(id)?.label ?? id;
}

export function getLocationBreadcrumbLabel(id: string | null | undefined) {
  if (!id || id === AUTO_LOCATION_ID) return "Pick for me";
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
  if (!id || id === AUTO_LOCATION_ID) return "Pick for me";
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
  return getLocationBreadcrumbLabel(toUse ?? AUTO_LOCATION_ID);
}

export function isSelectableLocationId(id: string | null | undefined) {
  return Boolean(id && id !== AUTO_LOCATION_ID && LOCATION_CATALOG_BY_ID.has(id));
}

export function getLocationSlug(id: string) {
  return LOCATION_SLUG_OVERRIDES[id] ?? id.replaceAll("_", "-");
}
