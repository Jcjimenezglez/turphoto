import {
  getLocationCatalogEntryBySlug,
  getLocationCities,
  getLocationNeighborhoodsForCity,
  getLocationSpotsForNeighborhood,
  SELECTABLE_LOCATION_NEIGHBORHOODS,
  SELECTABLE_LOCATION_SPOTS,
  type LocationCatalogEntry,
} from "@/lib/location-catalog";
import { getSiteUrl } from "@/lib/site-url";
import { TURO_REQUIRED_SHOTS } from "@/lib/turo-shots";

export type SeoFaqItem = {
  question: string;
  answer: string;
};

export type SeoLink = {
  href: string;
  label: string;
  description?: string;
  external?: boolean;
};

export type SeoExample = {
  title: string;
  description: string;
  href?: string;
  beforeImage?: string;
  afterImage?: string;
  alt?: string;
};

export type UsaLightingSlug = "day" | "sunrise" | "sunset" | "cloudy" | "indoor";

export type UsaCountryPage = {
  slug: "usa";
  name: string;
  summary: string;
  heroDescription: string;
  primaryKeyword: string;
  citySlugs: string[];
};

export type UsaCityPage = {
  slug: string;
  name: string;
  stateSlug: string;
  stateName: string;
  countrySlug: "usa";
  summary: string;
  heroDescription: string;
  primaryKeyword: string;
  featuredNeighborhoodSlugs: string[];
  neighborhoodSlugs: string[];
  featuredSpotIds: string[];
};

type UsaBaseLocationPage = {
  id: string;
  name: string;
  citySlug: string;
  cityName: string;
  stateSlug: string;
  stateName: string;
  countrySlug: "usa";
  summary: string;
  heroDescription: string;
  whyItWorks: string;
  bestFor: string[];
  tags: string[];
  recommendedLightingSlugs: UsaLightingSlug[];
  beforeImage?: string;
  afterImage?: string;
  featured: boolean;
  primaryKeyword: string;
  legacySlug: string;
  editorialContext?: string;
};

export type UsaNeighborhoodPage = UsaBaseLocationPage & {
  kind: "neighborhood";
  slug: string;
  spotIds: string[];
};

export type UsaSpotPage = UsaBaseLocationPage & {
  kind: "spot";
  slug: string;
  neighborhoodSlug: string;
  neighborhoodName: string;
  parentId: string;
  iconic: boolean;
};

export type UsaLocationPage = UsaNeighborhoodPage | UsaSpotPage;

export type UsaLightingPage = {
  slug: UsaLightingSlug;
  name: string;
  summary: string;
  heroDescription: string;
  bestFor: string[];
  recommendedLocationIds: string[];
  primaryKeyword: string;
};

export type UsaEvergreenSlug =
  | "turo-photo-locations"
  | "turo-photo-lighting"
  | "turo-photo-checklist";

export type UsaEvergreenPage = {
  slug: UsaEvergreenSlug;
  title: string;
  summary: string;
  heroDescription: string;
  primaryKeyword: string;
};

export const USA_COUNTRY = {
  slug: "usa",
  name: "USA",
} as const;

const USA_COUNTRY_PAGE: UsaCountryPage = {
  slug: "usa",
  name: "USA",
  summary:
    "A USA-first hub for Shoturo's city, neighborhood, and iconic car photo location pages across major listing-ready markets.",
  heroDescription:
    "Browse Shoturo's geographic location framework from USA hub to city, neighborhood, and iconic spot pages so you can choose a backdrop that fits the car and listing intent.",
  primaryKeyword: "usa car photo locations",
  citySlugs: getLocationCities("usa").map((city) => city.slug),
};

function defaultCityConfig(slug: string, name: string, stateSlug = "florida", stateName = "Florida") {
  return {
    name,
    stateSlug,
    stateName,
    summary: `Professional car photos in ${name} using real neighborhood hubs and iconic local spots instead of one flat list of generic backgrounds.`,
    heroDescription: `Start at the ${name} hub, then drill down into neighborhoods and iconic spots to pick the right backdrop for your listing.`,
    primaryKeyword: `professional car photos ${name.toLowerCase()}`,
    featuredNeighborhoodSlugs: [] as string[],
    featuredSpotIds: [] as string[],
  };
}

const CITY_CONFIG: Record<string, ReturnType<typeof defaultCityConfig> & { featuredNeighborhoodSlugs: string[]; featuredSpotIds: string[] }> = {
  miami: {
    ...defaultCityConfig("miami", "Miami"),
    summary:
      "Professional car photos in Miami using real neighborhood hubs and iconic local spots instead of one flat list of generic backgrounds.",
    heroDescription:
      "Start at the Miami hub, then drill down into neighborhoods like Coconut Grove, Brickell, Wynwood, and Key Biscayne to pick the right backdrop for your listing.",
    primaryKeyword: "professional car photos miami",
    featuredNeighborhoodSlugs: [
      "wynwood",
      "brickell",
      "coconut-grove",
      "design-district",
      "little-havana",
      "downtown-miami",
      "virginia-key",
      "edgewater",
    ],
    featuredSpotIds: [
      "wynwood_wynwood_walls",
      "brickell_brickell_city_centre",
      "coconut_grove_cocowalk",
      "little_havana_calle_ocho_sw_8th_street",
      "downtown_miami_bayside_marketplace",
      "design_district_museum_garage_parkitecture",
    ],
  },
  "miami-beach": {
    ...defaultCityConfig("miami-beach", "Miami Beach"),
    summary:
      "Professional car photos in Miami Beach using South Beach, Mid-Beach, and North Beach neighborhood hubs and iconic oceanfront spots.",
    heroDescription:
      "Start at the Miami Beach hub, then drill down into South Beach, Mid-Beach, and North Beach to pick the right oceanfront backdrop for your listing.",
    primaryKeyword: "professional car photos miami beach",
    featuredNeighborhoodSlugs: ["south-beach", "mid-beach", "north-beach"],
    featuredSpotIds: [
      "miami_beach_south_beach_ocean_drive",
      "miami_beach_south_beach_lummus_park",
      "miami_beach_north_beach_north_beach_oceanside_park",
    ] as string[],
  },
  "coral-gables": {
    ...defaultCityConfig("coral-gables", "Coral Gables"),
    summary:
      "Professional car photos in Coral Gables using Miracle Mile, Old Cutler Road, and downtown neighborhood hubs.",
    heroDescription:
      "Start at the Coral Gables hub, then drill down into Miracle Mile, Old Cutler Road, and downtown spots to pick the right backdrop for your listing.",
    primaryKeyword: "professional car photos coral gables",
    featuredNeighborhoodSlugs: ["miracle-mile", "old-cutler-road", "downtown-coral-gables"],
    featuredSpotIds: [
      "coral_gables_miracle_mile_miracle_mile_shops_cafes",
      "coral_gables_old_cutler_road_old_cutler_road_canopy",
    ],
  },
  aventura: { ...defaultCityConfig("aventura", "Aventura"), featuredNeighborhoodSlugs: ["aventura-mall-area"], featuredSpotIds: [] },
  doral: { ...defaultCityConfig("doral", "Doral"), featuredNeighborhoodSlugs: ["downtown-doral"], featuredSpotIds: [] },
  "florida-city": { ...defaultCityConfig("florida-city", "Florida City"), featuredNeighborhoodSlugs: ["florida-city-downtown"], featuredSpotIds: [] },
  hialeah: { ...defaultCityConfig("hialeah", "Hialeah"), featuredNeighborhoodSlugs: ["downtown-hialeah"], featuredSpotIds: [] },
  "hialeah-gardens": { ...defaultCityConfig("hialeah-gardens", "Hialeah Gardens"), featuredNeighborhoodSlugs: ["hialeah-gardens"], featuredSpotIds: [] },
  homestead: { ...defaultCityConfig("homestead", "Homestead"), featuredNeighborhoodSlugs: ["downtown-homestead"], featuredSpotIds: [] },
  "miami-gardens": { ...defaultCityConfig("miami-gardens", "Miami Gardens"), featuredNeighborhoodSlugs: ["miami-gardens"], featuredSpotIds: [] },
  "miami-springs": { ...defaultCityConfig("miami-springs", "Miami Springs"), featuredNeighborhoodSlugs: ["miami-springs"], featuredSpotIds: [] },
  "north-miami": { ...defaultCityConfig("north-miami", "North Miami"), featuredNeighborhoodSlugs: ["downtown-north-miami"], featuredSpotIds: [] },
  "north-miami-beach": { ...defaultCityConfig("north-miami-beach", "North Miami Beach"), featuredNeighborhoodSlugs: ["north-miami-beach"], featuredSpotIds: [] },
  "north-bay-village": { ...defaultCityConfig("north-bay-village", "North Bay Village"), featuredNeighborhoodSlugs: ["north-bay-village"], featuredSpotIds: [] },
  "opa-locka": { ...defaultCityConfig("opa-locka", "Opa-locka"), featuredNeighborhoodSlugs: ["opa-locka"], featuredSpotIds: [] },
  "south-miami": { ...defaultCityConfig("south-miami", "South Miami"), featuredNeighborhoodSlugs: ["downtown-south-miami"], featuredSpotIds: [] },
  "sunny-isles-beach": { ...defaultCityConfig("sunny-isles-beach", "Sunny Isles Beach"), featuredNeighborhoodSlugs: ["sunny-isles-beach"], featuredSpotIds: [] },
  sweetwater: { ...defaultCityConfig("sweetwater", "Sweetwater"), featuredNeighborhoodSlugs: ["sweetwater"], featuredSpotIds: [] },
  "west-miami": { ...defaultCityConfig("west-miami", "West Miami"), featuredNeighborhoodSlugs: ["west-miami"], featuredSpotIds: [] },
};

const LOCATION_IMAGE_MAP: Record<string, { beforeImage?: string; afterImage?: string }> = {
  south_beach: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  south_beach_ocean_drive: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  south_beach_beachfront: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_south_beach: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_south_beach_ocean_drive: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_south_beach_lummus_park: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_mid_beach: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_north_beach: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  rickenbacker: { beforeImage: "/locations/rickenbacker-original.webp", afterImage: "/locations/rickenbacker-improved.webp" },
  rickenbacker_causeway: { beforeImage: "/locations/rickenbacker-original.webp", afterImage: "/locations/rickenbacker-causeway-bridge.webp" },
  rickenbacker_causeway_rickenbacker_bridge: { beforeImage: "/locations/rickenbacker-original.webp", afterImage: "/locations/rickenbacker-causeway-bridge.webp" },
  rickenbacker_causeway_hobie_beach: { beforeImage: "/locations/rickenbacker-original.webp", afterImage: "/locations/rickenbacker-improved.webp" },
  rickenbacker_skyline: { beforeImage: "/locations/rickenbacker-original.webp", afterImage: "/locations/rickenbacker-improved.webp" },
  rickenbacker_water: { beforeImage: "/locations/rickenbacker-original.webp", afterImage: "/locations/rickenbacker-improved.webp" },
  old_cutler: { beforeImage: "/locations/old-cutler-original.webp", afterImage: "/locations/old-cutler-improved.webp" },
  old_cutler_tunnel: { beforeImage: "/locations/old-cutler-original.webp", afterImage: "/locations/old-cutler-improved.webp" },
  coral_gables_old_cutler_road: { beforeImage: "/locations/old-cutler-original.webp", afterImage: "/locations/old-cutler-improved.webp" },
  coral_gables_old_cutler_road_old_cutler_road_canopy: { beforeImage: "/locations/old-cutler-original.webp", afterImage: "/locations/old-cutler-improved.webp" },
  coral_gables_old_cutler_road_old_cutler_banyan_tunnel: { beforeImage: "/locations/old-cutler-original.webp", afterImage: "/locations/old-cutler-improved.webp" },
  miami_beach: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_palms: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  miami_beach_boardwalk: { beforeImage: "/locations/miami-beach-original.webp", afterImage: "/locations/miami-beach-improved.webp" },
  wynwood: { beforeImage: "/locations/wynwood-original.webp", afterImage: "/locations/wynwood-improved.webp" },
  wynwood_mural: { beforeImage: "/locations/wynwood-original.webp", afterImage: "/locations/wynwood-improved.webp" },
  key_biscayne: { beforeImage: "/locations/key-biscayne-original.webp", afterImage: "/locations/key-biscayne-improved.webp" },
  key_biscayne_lighthouse: { beforeImage: "/locations/key-biscayne-original.webp", afterImage: "/locations/key-biscayne-improved.webp" },
  macarthur: { beforeImage: "/locations/macarthur-causeway-original.webp", afterImage: "/locations/macarthur-causeway-improved.webp" },
  macarthur_skyline: { beforeImage: "/locations/macarthur-causeway-original.webp", afterImage: "/locations/macarthur-causeway-improved.webp" },
  design_district: { beforeImage: "/locations/design-district-original.webp", afterImage: "/locations/design-district-improved.webp" },
  design_district_palm_court: { beforeImage: "/locations/design-district-original.webp", afterImage: "/locations/design-district-improved.webp" },
};

const LOCATION_BEST_FOR: Record<string, string[]> = {
  ocean: ["Turo hero shots", "convertibles and luxury cars", "private-sale listings"],
  urban: ["higher-end inventory", "premium listings", "dealership photos"],
  nature: ["SUVs and trucks", "family vehicles", "clean believable listings"],
  bridge: ["three-quarter hero angles", "city-and-bay compositions", "attention-grabbing thumbnails"],
  marina: ["luxury cars", "upscale inventory", "waterfront premium styling"],
  default: ["Turo hosts", "private sellers", "dealership inventory"],
};

const LIGHTING_PAGE_CONFIG: Record<UsaLightingSlug, Omit<UsaLightingPage, "recommendedLocationIds">> = {
  day: {
    slug: "day",
    name: "Day lighting",
    summary:
      "Bright daylight car photos for USA listings that need clean shadows, clear color, and dependable realism.",
    heroDescription:
      "Use day lighting when you want sharp, trustworthy car photos that still look natural across Miami-Dade neighborhoods and iconic spots.",
    bestFor: ["daily Turo listings", "high-volume inventory", "consistent color accuracy"],
    primaryKeyword: "day lighting for car photos",
  },
  sunrise: {
    slug: "sunrise",
    name: "Sunrise lighting",
    summary:
      "Soft sunrise car photos that feel calm, premium, and controlled without the harsher contrast of midday sun.",
    heroDescription:
      "Use sunrise lighting when you want a polished early-morning feel that still keeps the car believable and listing-ready.",
    bestFor: ["soft reflections", "premium private-sale listings", "clean tropical backgrounds"],
    primaryKeyword: "sunrise car photography",
  },
  sunset: {
    slug: "sunset",
    name: "Sunset lighting",
    summary:
      "Warm sunset car photos designed to make Turo and marketplace listings stand out with a premium golden-hour look.",
    heroDescription:
      "Use sunset lighting when you want a stronger hero image and more click appeal without drifting into unrealistic edits.",
    bestFor: ["Turo hero shots", "premium listings", "attention-grabbing thumbnails"],
    primaryKeyword: "sunset car photography",
  },
  cloudy: {
    slug: "cloudy",
    name: "Cloudy lighting",
    summary:
      "Soft cloudy car photos for even tones, clean reflections, and dependable results across a wide range of paint colors.",
    heroDescription:
      "Use cloudy lighting when you want controlled reflections, balanced exposure, and realistic listing photos that work for most vehicles.",
    bestFor: ["dark paint", "silver cars", "dealership inventory"],
    primaryKeyword: "cloudy lighting car photos",
  },
  indoor: {
    slug: "indoor",
    name: "Indoor lighting",
    summary:
      "Indoor car photos for studio-like product shots, detail images, and clean presentation without outdoor distractions.",
    heroDescription:
      "Use indoor lighting when the goal is a controlled studio-style image or a clean environment for detail-heavy automotive shots.",
    bestFor: ["interior shots", "studio look", "detail-heavy dealership photos"],
    primaryKeyword: "indoor car photography lighting",
  },
};

const LIGHTING_PAGE_RECOMMENDATIONS: Record<UsaLightingSlug, string[]> = {
  day: ["watson_island_macarthur_causeway_bridge_view", "brickell", "design_district", "downtown_miami_bayside_marketplace"],
  sunrise: ["virginia_key", "coconut_grove_peacock_park", "seaport_port_miami_macarthur_causeway"],
  sunset: ["wynwood_wynwood_walls", "coconut_grove_cocowalk", "downtown_miami_bayside_marketplace"],
  cloudy: ["design_district", "downtown_miami", "brickell_brickell_avenue_skyline"],
  indoor: ["brickell", "design_district", "wynwood", "downtown_miami"],
};

const EVERGREEN_PAGES: UsaEvergreenPage[] = [
  {
    slug: "turo-photo-locations",
    title: "Best USA Turo Photo Locations",
    summary:
      "A USA-first guide to city, neighborhood, and iconic spot pages that help Turo hosts choose a stronger listing backdrop without booking a photographer.",
    heroDescription:
      "Shoturo's USA location cluster now moves from country to city to neighborhood and iconic spot pages so each backdrop can match a more specific listing intent.",
    primaryKeyword: "usa turo photo locations",
  },
  {
    slug: "turo-photo-lighting",
    title: "Best USA Turo Photo Lighting",
    summary:
      "A USA-first guide to lighting choices that work across Miami-Dade neighborhood hubs, iconic spots, and city expansions.",
    heroDescription:
      "Learn when to use day, sunrise, sunset, cloudy, or indoor lighting and how each one pairs with specific Miami-Dade neighborhoods and landmark spots.",
    primaryKeyword: "usa turo photo lighting",
  },
  {
    slug: "turo-photo-checklist",
    title: "USA Turo Photo Checklist",
    summary:
      "A practical checklist for Turo hosts that pairs official photo requirements with Shoturo's location and lighting system.",
    heroDescription:
      "Start with Turo's official photo requirements, then use Shoturo's city, neighborhood, and spot pages to choose a cleaner background and more consistent lighting.",
    primaryKeyword: "usa turo photo checklist",
  },
];

function toTitleCase(value: string) {
  return value
    .split(" ")
    .map((word) => (word ? word[0]!.toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function getRecommendedLighting(tags: string[]): UsaLightingSlug[] {
  if (tags.includes("bridge")) return ["day", "sunset", "cloudy"];
  if (tags.includes("ocean")) return ["sunrise", "day", "sunset"];
  if (tags.includes("nature")) return ["sunrise", "cloudy", "day"];
  if (tags.includes("marina")) return ["sunset", "day", "cloudy"];
  return ["day", "cloudy", "sunset"];
}

function getBestFor(tags: string[]) {
  for (const tag of tags) {
    if (LOCATION_BEST_FOR[tag]) return LOCATION_BEST_FOR[tag];
  }
  return LOCATION_BEST_FOR.default;
}

function buildLocationMedia(entry: LocationCatalogEntry) {
  const direct = LOCATION_IMAGE_MAP[entry.id];
  if (direct) return direct;
  if (entry.parentId) return LOCATION_IMAGE_MAP[entry.parentId] ?? {};
  return {};
}

function getNeighborhoodDescriptor(tags: string[]) {
  if (tags.includes("bridge")) return "bridge-and-bay";
  if (tags.includes("ocean")) return "coastal";
  if (tags.includes("nature")) return "green, shaded";
  if (tags.includes("marina")) return "waterfront marina";
  return "urban";
}

function buildNeighborhoodPage(entry: LocationCatalogEntry): UsaNeighborhoodPage {
  const media = buildLocationMedia(entry);
  const spotIds = getLocationSpotsForNeighborhood(entry.citySlug, entry.neighborhoodSlug ?? "", entry.countrySlug).map(
    (spot) => spot.id
  );
  const descriptor = getNeighborhoodDescriptor(entry.tags);
  return {
    kind: "neighborhood",
    id: entry.id,
    slug: entry.neighborhoodSlug ?? entry.slug,
    legacySlug: entry.slug,
    name: entry.neighborhoodName ?? entry.label,
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    stateSlug: entry.stateSlug,
    stateName: entry.stateName,
    countrySlug: "usa",
    summary: `${entry.neighborhoodName ?? entry.label} is Shoturo's ${descriptor} ${entry.cityName} neighborhood hub for car photos, with a mix of standout landmark spots and broader listing-ready backgrounds.`,
    heroDescription: `Use ${entry.neighborhoodName ?? entry.label} when you want a ${descriptor} ${entry.cityName} backdrop for Turo listings, private sales, or dealership inventory. ${entry.editorialContext ?? entry.description}`,
    whyItWorks: `${entry.neighborhoodName ?? entry.label} works because ${entry.editorialContext ?? entry.description.toLowerCase()} It gives the listing a recognizable ${entry.cityName} signal without forcing every car into the same generic beach look.`,
    bestFor: getBestFor(entry.tags),
    tags: entry.tags,
    recommendedLightingSlugs: getRecommendedLighting(entry.tags),
    beforeImage: media.beforeImage,
    afterImage: media.afterImage,
    featured: entry.featured,
    primaryKeyword: `${(entry.neighborhoodName ?? entry.label).toLowerCase()} car photos ${entry.cityName.toLowerCase()}`,
    editorialContext: entry.editorialContext,
    spotIds,
  };
}

function buildSpotPage(entry: LocationCatalogEntry): UsaSpotPage {
  const parent = getLocationNeighborhoodsForCity(entry.citySlug, entry.countrySlug).find(
    (candidate) => candidate.id === entry.parentId
  );
  const media = buildLocationMedia(entry);
  const spotName = entry.spotName ?? entry.label;
  const neighborhoodName = entry.neighborhoodName ?? parent?.label ?? entry.cityName;
  return {
    kind: "spot",
    id: entry.id,
    slug: entry.spotSlug ?? entry.slug,
    legacySlug: entry.slug,
    name: spotName,
    neighborhoodSlug: entry.neighborhoodSlug ?? parent?.neighborhoodSlug ?? parent?.slug ?? entry.citySlug,
    neighborhoodName,
    parentId: entry.parentId ?? "",
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    stateSlug: entry.stateSlug,
    stateName: entry.stateName,
    countrySlug: "usa",
    summary: `${spotName} in ${neighborhoodName}, ${entry.cityName} is a location-specific car photo page for listings that need more context than a broad neighborhood backdrop.`,
    heroDescription: `Use ${spotName} when you want a recognizable ${neighborhoodName} landmark for Turo listings, private-sale photos, or premium inventory. ${entry.editorialContext ?? entry.description}`,
    whyItWorks: `${spotName} works because ${entry.editorialContext ?? entry.description.toLowerCase()} It gives the car a more specific landmark cue than the broader ${neighborhoodName} hub.`,
    bestFor: getBestFor(entry.tags),
    tags: entry.tags,
    recommendedLightingSlugs: getRecommendedLighting(entry.tags),
    beforeImage: media.beforeImage,
    afterImage: media.afterImage,
    featured: entry.featured,
    primaryKeyword: `${spotName.toLowerCase()} car photos ${entry.cityName.toLowerCase()}`,
    editorialContext: entry.editorialContext,
    iconic: Boolean(entry.iconic),
  };
}

const USA_NEIGHBORHOOD_PAGES: UsaNeighborhoodPage[] = SELECTABLE_LOCATION_NEIGHBORHOODS
  .filter((entry) => entry.countrySlug === "usa")
  .map(buildNeighborhoodPage);

const USA_SPOT_PAGES: UsaSpotPage[] = SELECTABLE_LOCATION_SPOTS
  .filter((entry) => entry.countrySlug === "usa")
  .map(buildSpotPage);

const USA_CITY_PAGES: UsaCityPage[] = getLocationCities("usa").map((city) => {
  const config =
    CITY_CONFIG[city.slug] ?? defaultCityConfig(city.slug, city.name, city.stateSlug, city.stateName);
  const neighborhoodPages = USA_NEIGHBORHOOD_PAGES.filter((page) => page.citySlug === city.slug);
  const spotPages = USA_SPOT_PAGES.filter((page) => page.citySlug === city.slug);
  const featuredNeighborhoodSlugs =
    config.featuredNeighborhoodSlugs.length > 0
      ? [...config.featuredNeighborhoodSlugs]
      : neighborhoodPages.filter((page) => page.featured).map((page) => page.slug).slice(0, 4);
  const featuredSpotIds =
    config.featuredSpotIds.length > 0
      ? [...config.featuredSpotIds]
      : spotPages.filter((page) => page.featured).map((page) => page.id).slice(0, 6);

  return {
    slug: city.slug,
    name: config.name,
    stateSlug: city.stateSlug,
    stateName: city.stateName,
    countrySlug: "usa",
    summary: config.summary,
    heroDescription: config.heroDescription,
    primaryKeyword: config.primaryKeyword,
    featuredNeighborhoodSlugs,
    neighborhoodSlugs: neighborhoodPages.map((page) => page.slug),
    featuredSpotIds,
  };
});

const USA_LIGHTING_PAGES: UsaLightingPage[] = (["day", "sunrise", "sunset", "cloudy", "indoor"] as const).map(
  (slug) => ({
    ...LIGHTING_PAGE_CONFIG[slug],
    recommendedLocationIds: LIGHTING_PAGE_RECOMMENDATIONS[slug],
  })
);

export const USA_COUNTRY_PAGE_COUNT = 1;
export const USA_CITY_PAGE_COUNT = USA_CITY_PAGES.length;
export const USA_NEIGHBORHOOD_PAGE_COUNT = USA_NEIGHBORHOOD_PAGES.length;
export const USA_SPOT_PAGE_COUNT = USA_SPOT_PAGES.length;
export const USA_LOCATION_PAGE_COUNT = USA_NEIGHBORHOOD_PAGE_COUNT + USA_SPOT_PAGE_COUNT;
export const USA_LIGHTING_PAGE_COUNT = USA_LIGHTING_PAGES.length;
export const USA_EVERGREEN_PAGE_COUNT = EVERGREEN_PAGES.length;
export const USA_TOTAL_PSEO_PAGE_COUNT =
  USA_COUNTRY_PAGE_COUNT +
  USA_CITY_PAGE_COUNT +
  USA_LOCATION_PAGE_COUNT +
  USA_LIGHTING_PAGE_COUNT +
  USA_EVERGREEN_PAGE_COUNT;

export function getUsaCountryPage() {
  return USA_COUNTRY_PAGE;
}

export function getUsaCountryHref() {
  return `/${USA_COUNTRY.slug}`;
}

export function getUsaCityPages() {
  return USA_CITY_PAGES;
}

export function getUsaNeighborhoodPages() {
  return USA_NEIGHBORHOOD_PAGES;
}

export function getUsaSpotPages() {
  return USA_SPOT_PAGES;
}

export function getUsaLocationPages() {
  return [...USA_NEIGHBORHOOD_PAGES, ...USA_SPOT_PAGES];
}

export function getUsaLightingPages() {
  return USA_LIGHTING_PAGES;
}

export function getUsaEvergreenPages() {
  return EVERGREEN_PAGES;
}

export function getUsaCityPage(citySlug: string) {
  return USA_CITY_PAGES.find((page) => page.slug === citySlug) ?? null;
}

export function getUsaNeighborhoodPage(citySlug: string, neighborhoodSlug: string) {
  return USA_NEIGHBORHOOD_PAGES.find(
    (page) => page.citySlug === citySlug && page.slug === neighborhoodSlug
  ) ?? null;
}

export function getUsaSpotPage(citySlug: string, neighborhoodSlug: string, spotSlug: string) {
  return USA_SPOT_PAGES.find(
    (page) =>
      page.citySlug === citySlug &&
      page.neighborhoodSlug === neighborhoodSlug &&
      page.slug === spotSlug
  ) ?? null;
}

export function getUsaLocationPage(citySlug: string, legacySlug: string) {
  return getUsaLocationPages().find(
    (page) => page.citySlug === citySlug && page.legacySlug === legacySlug
  ) ?? null;
}

export function getUsaLightingPage(slug: string) {
  return USA_LIGHTING_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getUsaEvergreenPage(slug: string) {
  return EVERGREEN_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getUsaNeighborhoodHref(page: UsaNeighborhoodPage) {
  return `/${page.countrySlug}/${page.citySlug}/${page.slug}`;
}

export function getUsaSpotHref(page: UsaSpotPage) {
  return `/${page.countrySlug}/${page.citySlug}/${page.neighborhoodSlug}/${page.slug}`;
}

export function getUsaLocationHref(page: UsaLocationPage) {
  return page.kind === "spot" ? getUsaSpotHref(page) : getUsaNeighborhoodHref(page);
}

export function getUsaCityHref(city: UsaCityPage) {
  return `/${city.countrySlug}/${city.slug}`;
}

export function getUsaLightingHref(page: UsaLightingPage) {
  return `/${USA_COUNTRY.slug}/lighting/${page.slug}`;
}

export function getUsaEvergreenHref(page: UsaEvergreenPage) {
  return `/${USA_COUNTRY.slug}/${page.slug}`;
}

export function getUsaLegacyLocationRedirect(citySlug: string, legacySlug: string) {
  const legacyEntry = getLocationCatalogEntryBySlug(citySlug, legacySlug, "usa");
  if (!legacyEntry || !legacyEntry.seoEnabled) return null;
  if (legacyEntry.kind === "spot") {
    const spot = getUsaLocationPage(citySlug, legacySlug);
    return spot?.kind === "spot" ? getUsaSpotHref(spot) : null;
  }
  const neighborhood = getUsaNeighborhoodPage(citySlug, legacyEntry.neighborhoodSlug ?? legacyEntry.slug);
  return neighborhood ? getUsaNeighborhoodHref(neighborhood) : null;
}

export function getFeaturedUsaLocations(citySlug: string) {
  const city = getUsaCityPage(citySlug);
  if (!city) return [];
  return city.featuredNeighborhoodSlugs
    .map((slug) => getUsaNeighborhoodPage(citySlug, slug))
    .filter((page): page is UsaNeighborhoodPage => page != null);
}

export function getFeaturedUsaSpots(citySlug: string) {
  const city = getUsaCityPage(citySlug);
  if (!city) return [];
  return city.featuredSpotIds
    .map((id) => USA_SPOT_PAGES.find((page) => page.id === id))
    .filter((page): page is UsaSpotPage => page != null);
}

function getRelatedNeighborhoods(page: UsaNeighborhoodPage, limit = 4) {
  return USA_NEIGHBORHOOD_PAGES
    .filter((candidate) => candidate.slug !== page.slug)
    .map((candidate) => ({
      candidate,
      score: candidate.tags.filter((tag) => page.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score || Number(b.candidate.featured) - Number(a.candidate.featured))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

function getSiblingSpots(page: UsaSpotPage, limit = 4) {
  return USA_SPOT_PAGES
    .filter(
      (candidate) =>
        candidate.id !== page.id &&
        candidate.citySlug === page.citySlug &&
        candidate.neighborhoodSlug === page.neighborhoodSlug
    )
    .sort((a, b) => Number(b.iconic) - Number(a.iconic) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

function getLocationFromRecommendedId(id: string) {
  return USA_NEIGHBORHOOD_PAGES.find((page) => page.id === id) ?? USA_SPOT_PAGES.find((page) => page.id === id) ?? null;
}

export function getUsaSitePaths() {
  return [
    getUsaCountryHref(),
    ...USA_CITY_PAGES.map(getUsaCityHref),
    ...USA_NEIGHBORHOOD_PAGES.map(getUsaNeighborhoodHref),
    ...USA_SPOT_PAGES.map(getUsaSpotHref),
    ...USA_LIGHTING_PAGES.map(getUsaLightingHref),
    ...EVERGREEN_PAGES.map(getUsaEvergreenHref),
  ];
}

export function getUsaLocationExamples(citySlug: string): SeoExample[] {
  return getFeaturedUsaLocations(citySlug).map((location) => ({
    title: location.name,
    description: location.summary,
    href: getUsaLocationHref(location),
    beforeImage: location.beforeImage,
    afterImage: location.afterImage,
    alt: `${location.name} car photo example`,
  }));
}

export function getUsaLocationPageExamples(location: UsaLocationPage): SeoExample[] {
  if (location.kind === "spot") {
    return [
      {
        title: `${location.name} example`,
        description: location.whyItWorks,
        beforeImage: location.beforeImage,
        afterImage: location.afterImage,
        alt: `${location.name} car photo background`,
      },
    ];
  }

  const featuredSpots = location.spotIds
    .map((id) => USA_SPOT_PAGES.find((page) => page.id === id))
    .filter((page): page is UsaSpotPage => page != null)
    .sort((a, b) => Number(b.iconic) - Number(a.iconic) || Number(b.featured) - Number(a.featured))
    .slice(0, 3);

  if (!featuredSpots.length) {
    return [
      {
        title: `${location.name} overview`,
        description: location.whyItWorks,
        beforeImage: location.beforeImage,
        afterImage: location.afterImage,
        alt: `${location.name} neighborhood background`,
      },
    ];
  }

  return featuredSpots.map((spot) => ({
    title: spot.name,
    description: spot.summary,
    href: getUsaSpotHref(spot),
    beforeImage: spot.beforeImage,
    afterImage: spot.afterImage,
    alt: `${spot.name} car photo background`,
  }));
}

export function getUsaLightingExamples(page: UsaLightingPage): SeoExample[] {
  return page.recommendedLocationIds
    .map(getLocationFromRecommendedId)
    .filter((location): location is UsaLocationPage => location != null)
    .map((location) => ({
      title: location.name,
      description: `${page.name} works well with ${location.name} for ${location.bestFor[0]?.toLowerCase() ?? "car listings"}.`,
      href: getUsaLocationHref(location),
      beforeImage: location.beforeImage,
      afterImage: location.afterImage,
      alt: `${location.name} with ${page.name.toLowerCase()}`,
    }));
}

const BASE_TURO_OUTBOUND_LINK: SeoLink = {
  href: "https://turo.com/us/en/car-rental/united-states/photographers#before-the-shoot",
  label: "Official Turo photographer requirements",
  description: "Use Turo's USA photo guidance as the trust anchor for listing-ready images.",
  external: true,
};

const COUNTRY_OUTBOUND_LINKS: SeoLink[] = [
  {
    href: "https://www.visittheusa.com/",
    label: "Visit The USA",
    description: "Official USA travel reference for broader geographic context.",
    external: true,
  },
  {
    href: "https://www.miamiandbeaches.com/",
    label: "Greater Miami & Miami Beach",
    description: "Official tourism reference for Miami neighborhoods and landmarks.",
    external: true,
  },
];

const DEFAULT_CITY_OUTBOUND_LINKS: SeoLink[] = [
  {
    href: "https://www.miamiandbeaches.com/",
    label: "Greater Miami & Miami Beach",
    description: "Official tourism guide for Miami-Dade County cities and landmarks.",
    external: true,
  },
];

const CITY_OUTBOUND_LINKS: Record<string, SeoLink[]> = {
  miami: [
    { href: "https://www.miami.gov/", label: "City of Miami", description: "Official city reference for Miami neighborhoods, parks, and civic geography.", external: true },
    { href: "https://www.miamiandbeaches.com/", label: "Greater Miami & Miami Beach", description: "Official tourism guide covering Miami neighborhoods and major landmarks.", external: true },
  ],
  "miami-beach": [
    { href: "https://www.miamibeachfl.gov/", label: "City of Miami Beach", description: "Official city reference for Miami Beach neighborhoods and parks.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/miami-beach", label: "Miami Beach guide", description: "Official tourism guide to Miami Beach area.", external: true },
  ],
  "coral-gables": [
    { href: "https://www.coralgables.com/", label: "City of Coral Gables", description: "Official city reference for Coral Gables neighborhoods and landmarks.", external: true },
    { href: "https://www.miamiandbeaches.com/things-to-do/attractions/coral-gables", label: "Coral Gables guide", description: "Tourism guide to Coral Gables attractions.", external: true },
  ],
  aventura: DEFAULT_CITY_OUTBOUND_LINKS,
  doral: DEFAULT_CITY_OUTBOUND_LINKS,
  "florida-city": DEFAULT_CITY_OUTBOUND_LINKS,
  hialeah: DEFAULT_CITY_OUTBOUND_LINKS,
  "hialeah-gardens": DEFAULT_CITY_OUTBOUND_LINKS,
  homestead: DEFAULT_CITY_OUTBOUND_LINKS,
  "miami-gardens": DEFAULT_CITY_OUTBOUND_LINKS,
  "miami-springs": DEFAULT_CITY_OUTBOUND_LINKS,
  "north-miami": DEFAULT_CITY_OUTBOUND_LINKS,
  "north-miami-beach": DEFAULT_CITY_OUTBOUND_LINKS,
  "north-bay-village": DEFAULT_CITY_OUTBOUND_LINKS,
  "opa-locka": DEFAULT_CITY_OUTBOUND_LINKS,
  "south-miami": DEFAULT_CITY_OUTBOUND_LINKS,
  "sunny-isles-beach": DEFAULT_CITY_OUTBOUND_LINKS,
  sweetwater: DEFAULT_CITY_OUTBOUND_LINKS,
  "west-miami": DEFAULT_CITY_OUTBOUND_LINKS,
};

const NEIGHBORHOOD_OUTBOUND_LINKS: Record<string, SeoLink[]> = {
  "south-beach": [
    { href: "https://en.wikipedia.org/wiki/South_Beach", label: "South Beach reference", description: "Background on South Beach's district identity and history.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/south-beach", label: "South Beach guide", description: "Official local tourism guide for South Beach.", external: true },
  ],
  "rickenbacker-causeway": [
    { href: "https://en.wikipedia.org/wiki/Rickenbacker_Causeway", label: "Rickenbacker Causeway reference", description: "Overview of the causeway and its Miami context.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/key-biscayne", label: "Key Biscayne area guide", description: "Official guide to the island corridor served by the causeway.", external: true },
  ],
  brickell: [
    { href: "https://en.wikipedia.org/wiki/Brickell", label: "Brickell reference", description: "Overview of Brickell as Miami's financial district.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/brickell", label: "Brickell guide", description: "Official local guide to Brickell landmarks and waterfront streets.", external: true },
  ],
  "venetian-causeway": [
    { href: "https://en.wikipedia.org/wiki/Venetian_Causeway", label: "Venetian Causeway reference", description: "Overview of the causeway, islands, and bay context.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/miami-beach", label: "Miami Beach guide", description: "Official area guide for the causeway's Miami Beach side.", external: true },
  ],
  "old-cutler-road": [
    { href: "https://en.wikipedia.org/wiki/Old_Cutler_Road", label: "Old Cutler Road reference", description: "Background on Old Cutler's scenic and historic character.", external: true },
    { href: "https://www.coralgables.com/", label: "City of Coral Gables", description: "Official reference for the Coral Gables context around Old Cutler Road.", external: true },
  ],
  "miami-beach": [
    { href: "https://www.miamibeachfl.gov/", label: "City of Miami Beach", description: "Official city reference for Miami Beach neighborhoods and parks.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/miami-beach", label: "Miami Beach guide", description: "Official tourism guide to the broader Miami Beach area.", external: true },
  ],
  wynwood: [
    { href: "https://wynwoodmiami.com/", label: "Wynwood district guide", description: "Neighborhood guide for Wynwood's art district identity.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/wynwood", label: "Wynwood guide", description: "Official local guide to Wynwood streets and art landmarks.", external: true },
  ],
  "key-biscayne": [
    { href: "https://keybiscayne.fl.gov/", label: "Village of Key Biscayne", description: "Official reference for Key Biscayne geography and local context.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/key-biscayne", label: "Key Biscayne guide", description: "Official guide to Key Biscayne beaches, parks, and roads.", external: true },
  ],
  "virginia-key": [
    { href: "https://www.virginiakeybeachpark.net/", label: "Virginia Key Beach Park", description: "Official park reference for Virginia Key's beach and nature context.", external: true },
    { href: "https://www.miamiandbeaches.com/things-to-do/outdoors-and-recreation/virginia-key", label: "Virginia Key guide", description: "Local guide to Virginia Key as a Miami outdoor destination.", external: true },
  ],
  "coconut-grove": [
    { href: "https://www.miamiandbeaches.com/neighborhoods/coconut-grove", label: "Coconut Grove guide", description: "Official local guide to Coconut Grove's marinas, streets, and waterfront.", external: true },
    { href: "https://en.wikipedia.org/wiki/Coconut_Grove", label: "Coconut Grove reference", description: "Background on Coconut Grove's village history and location.", external: true },
  ],
  "macarthur-causeway": [
    { href: "https://en.wikipedia.org/wiki/MacArthur_Causeway", label: "MacArthur Causeway reference", description: "Overview of the causeway and its skyline-heavy bay crossing.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/miami-beach", label: "Miami Beach guide", description: "Official guide to the destination area connected by MacArthur Causeway.", external: true },
  ],
  "design-district": [
    { href: "https://www.miamidesigndistrict.net/", label: "Miami Design District", description: "Official district reference for architecture, retail, and landmark spaces.", external: true },
    { href: "https://www.miamiandbeaches.com/neighborhoods/design-district", label: "Design District guide", description: "Official local guide to Miami Design District highlights.", external: true },
  ],
  "little-havana": [
    { href: "https://www.miamiandbeaches.com/neighborhoods/little-havana", label: "Little Havana guide", description: "Official guide to Little Havana's cultural landmarks and streets.", external: true },
    { href: "https://en.wikipedia.org/wiki/Little_Havana", label: "Little Havana reference", description: "Background on Little Havana as a historic Miami neighborhood.", external: true },
  ],
  "downtown-miami": [
    { href: "https://www.miamiandbeaches.com/neighborhoods/downtown-miami", label: "Downtown Miami guide", description: "Official guide to downtown landmarks, bayfront parks, and skyline areas.", external: true },
    { href: "https://en.wikipedia.org/wiki/Downtown_Miami", label: "Downtown Miami reference", description: "Overview of downtown as Miami's urban core.", external: true },
  ],
  "mid-beach": [
    { href: "https://www.miamiandbeaches.com/neighborhoods/mid-beach", label: "Mid-Beach guide", description: "Official guide to Mid-Beach between South Beach and North Beach.", external: true },
  ],
  "north-beach": [
    { href: "https://www.miamiandbeaches.com/neighborhoods/north-beach", label: "North Beach guide", description: "Official guide to North Beach's relaxed oceanfront area.", external: true },
  ],
  "miracle-mile": [
    { href: "https://www.coralgables.com/attractions/miracle-mile", label: "Miracle Mile", description: "Official Coral Gables reference for Miracle Mile shopping and dining.", external: true },
    { href: "https://en.wikipedia.org/wiki/Miracle_Mile_(Coral_Gables)", label: "Miracle Mile reference", description: "Background on Miracle Mile as Coral Gables' main commercial corridor.", external: true },
  ],
  "downtown-coral-gables": [
    { href: "https://www.coralgables.com/", label: "City of Coral Gables", description: "Official reference for Downtown Coral Gables.", external: true },
  ],
};

const SPOT_OUTBOUND_LINKS: Record<string, SeoLink[]> = {
  "south-beach/ocean-drive": [
    { href: "https://en.wikipedia.org/wiki/Ocean_Drive_(Miami_Beach)", label: "Ocean Drive reference", description: "Background on South Beach's most iconic boulevard.", external: true },
  ],
  "south-beach/lummus-park": [
    { href: "https://www.miamibeachfl.gov/city-hall/parks-and-recreation/parks-directory/lummus-park/", label: "Lummus Park", description: "Official park reference for the South Beach oceanfront setting.", external: true },
  ],
  "rickenbacker-causeway/hobie-beach": [
    { href: "https://en.wikipedia.org/wiki/Hobie_Beach", label: "Hobie Beach reference", description: "Background on the bayfront beach under the causeway.", external: true },
  ],
  "key-biscayne/bill-baggs-lighthouse": [
    { href: "https://www.floridastateparks.org/parks-and-trails/bill-baggs-cape-florida-state-park", label: "Bill Baggs Cape Florida State Park", description: "Official park reference for the lighthouse and coastal road area.", external: true },
  ],
  "wynwood/wynwood-walls": [
    { href: "https://thewynwoodwalls.com/", label: "Wynwood Walls", description: "Official site for the landmark mural attraction in Wynwood.", external: true },
  ],
  "coconut-grove/dinner-key-marina": [
    { href: "https://www.miami.gov/Parks-Public-Places/Marinas/Dinner-Key-Marina", label: "Dinner Key Marina", description: "Official city marina reference for Coconut Grove's waterfront landmark.", external: true },
  ],
  "coconut-grove/cocowalk": [
    { href: "https://www.cocowalk.com/", label: "CocoWalk", description: "Official site for Coconut Grove's open-air village center.", external: true },
  ],
  "coconut-grove/peacock-park": [
    { href: "https://www.miami.gov/Parks-Public-Places/Parks-Directory/Peacock-Park", label: "Peacock Park", description: "Official city park reference for Coconut Grove's bayfront lawn and waterfront.", external: true },
  ],
  "design-district/palm-court": [
    { href: "https://www.miamidesigndistrict.net/", label: "Miami Design District", description: "Official district reference covering Palm Court and related landmark spaces.", external: true },
  ],
  "little-havana/calle-ocho": [
    { href: "https://www.miamiandbeaches.com/little-havana-guide-and-walking-tour", label: "Calle Ocho guide", description: "Local guide to the corridor's landmarks and identity within Little Havana.", external: true },
  ],
  "downtown-miami/bayside-marketplace": [
    { href: "https://www.baysidemarketplace.com/", label: "Bayside Marketplace", description: "Official waterfront marketplace reference in downtown Miami.", external: true },
  ],
  "downtown-miami/museum-park": [
    { href: "https://www.miamiandbeaches.com/l/museum-park/3591", label: "Museum Park", description: "Reference for Miami's bayfront cultural park district.", external: true },
  ],
};

function withBaseOutboundLinks(links: SeoLink[]) {
  return [BASE_TURO_OUTBOUND_LINK, ...links].slice(0, 3);
}

function getNeighborhoodOutboundLinks(page: UsaNeighborhoodPage) {
  return withBaseOutboundLinks(NEIGHBORHOOD_OUTBOUND_LINKS[page.slug] ?? CITY_OUTBOUND_LINKS[page.citySlug] ?? []);
}

function getSpotOutboundLinks(page: UsaSpotPage) {
  return withBaseOutboundLinks(
    [
      ...(SPOT_OUTBOUND_LINKS[`${page.neighborhoodSlug}/${page.slug}`] ?? []),
      ...(NEIGHBORHOOD_OUTBOUND_LINKS[page.neighborhoodSlug] ?? []),
    ]
  );
}

export function getUsaHelpfulLinks(
  input:
    | { type: "country"; country: UsaCountryPage }
    | { type: "city"; city: UsaCityPage }
    | { type: "neighborhood"; neighborhood: UsaNeighborhoodPage }
    | { type: "spot"; spot: UsaSpotPage }
    | { type: "lighting"; lighting: UsaLightingPage }
    | { type: "evergreen"; page: UsaEvergreenPage }
): SeoLink[] {
  if (input.type === "country") return withBaseOutboundLinks(COUNTRY_OUTBOUND_LINKS);
  if (input.type === "city") return withBaseOutboundLinks(CITY_OUTBOUND_LINKS[input.city.slug] ?? []);
  if (input.type === "neighborhood") return getNeighborhoodOutboundLinks(input.neighborhood);
  if (input.type === "spot") return getSpotOutboundLinks(input.spot);
  if (input.type === "lighting") {
    return withBaseOutboundLinks([
      {
        href: "https://turo.com/us/en/car-rental/united-states/photographers#during-the-shoot",
        label: "Turo during-the-shoot guidance",
        description: "Official guidance on how to keep listing photos clean and readable during capture.",
        external: true,
      },
      {
        href: "https://www.miamiandbeaches.com/",
        label: "Greater Miami & Miami Beach",
        description: "Use Miami geography as context for when each lighting style fits a location.",
        external: true,
      },
    ]);
  }
  return withBaseOutboundLinks([
    {
      href: "https://www.miamiandbeaches.com/",
      label: "Greater Miami & Miami Beach",
      description: "Official local context for the Miami-Dade rollout of these guides.",
      external: true,
    },
    {
      href: "https://www.visittheusa.com/",
      label: "Visit The USA",
      description: "Broader geographic reference for the USA-first location strategy.",
      external: true,
    },
  ]);
}

export function getUsaCountryInternalLinks(country: UsaCountryPage): SeoLink[] {
  return [
    ...USA_CITY_PAGES.map((city) => ({
      href: getUsaCityHref(city),
      label: `${city.name} hub`,
      description: city.summary,
    })),
    ...EVERGREEN_PAGES.slice(0, 2).map((page) => ({
      href: getUsaEvergreenHref(page),
      label: page.title,
      description: page.summary,
    })),
  ].slice(0, Math.max(4, country.citySlugs.length + 2));
}

export function getUsaCityInternalLinks(city: UsaCityPage): SeoLink[] {
  const orderedSlugs = [...city.featuredNeighborhoodSlugs, ...city.neighborhoodSlugs].filter(
    (slug, index, values) => values.indexOf(slug) === index
  );

  return orderedSlugs
    .map((slug) => getUsaNeighborhoodPage(city.slug, slug))
    .filter((page): page is UsaNeighborhoodPage => page != null)
    .map((page) => ({
      href: getUsaNeighborhoodHref(page),
      label: page.name,
      description: page.summary,
    }))
    .slice(0, 12);
}

export function getUsaNeighborhoodInternalLinks(page: UsaNeighborhoodPage): SeoLink[] {
  const spotLinks = page.spotIds
    .map((id) => USA_SPOT_PAGES.find((spot) => spot.id === id))
    .filter((spot): spot is UsaSpotPage => spot != null)
    .sort((a, b) => Number(b.iconic) - Number(a.iconic) || Number(b.featured) - Number(a.featured))
    .slice(0, 4)
    .map((spot) => ({
      href: getUsaSpotHref(spot),
      label: spot.name,
      description: spot.summary,
    }));

  const siblingNeighborhoods = getRelatedNeighborhoods(page, 2).map((related) => ({
    href: getUsaNeighborhoodHref(related),
    label: related.name,
    description: related.summary,
  }));

  return [
    {
      href: getUsaCityHref(getUsaCityPage(page.citySlug)!),
      label: `${page.cityName} neighborhood hub`,
      description: `Browse the full ${page.cityName}, ${page.stateName} neighborhood cluster.`,
    },
    ...spotLinks,
    ...siblingNeighborhoods,
  ].slice(0, 7);
}

export function getUsaSpotInternalLinks(page: UsaSpotPage): SeoLink[] {
  const neighborhood = getUsaNeighborhoodPage(page.citySlug, page.neighborhoodSlug);
  const siblings = getSiblingSpots(page, 3).map((spot) => ({
    href: getUsaSpotHref(spot),
    label: spot.name,
    description: spot.summary,
  }));
  const relatedNeighborhoods = neighborhood ? getRelatedNeighborhoods(neighborhood, 2) : [];

  return [
    ...(neighborhood
      ? [
          {
            href: getUsaNeighborhoodHref(neighborhood),
            label: `${neighborhood.name} neighborhood hub`,
            description: neighborhood.summary,
          },
        ]
      : []),
    ...siblings,
    ...relatedNeighborhoods.map((related) => ({
      href: getUsaNeighborhoodHref(related),
      label: related.name,
      description: related.summary,
    })),
  ].slice(0, 6);
}

export function getUsaLocationInternalLinks(page: UsaLocationPage): SeoLink[] {
  return page.kind === "spot" ? getUsaSpotInternalLinks(page) : getUsaNeighborhoodInternalLinks(page);
}

export function getUsaLightingInternalLinks(page: UsaLightingPage): SeoLink[] {
  return page.recommendedLocationIds
    .map(getLocationFromRecommendedId)
    .filter((location): location is UsaLocationPage => location != null)
    .map((location) => ({
      href: getUsaLocationHref(location),
      label: location.name,
      description: `${page.name} works well with ${location.name} for ${location.bestFor[0]?.toLowerCase() ?? "listings"}.`,
    }))
    .slice(0, 6);
}

export function getUsaEvergreenInternalLinks(page: UsaEvergreenPage): SeoLink[] {
  if (page.slug === "turo-photo-checklist") {
    return [
      {
        href: getUsaCountryHref(),
        label: "USA hub",
        description: "Start with the country hub before drilling into Miami.",
      },
      {
        href: "/usa/miami",
        label: "Miami hub",
        description: "Browse Miami's neighborhood and spot hierarchy.",
      },
      {
        href: "/usa/lighting/day",
        label: "Day lighting guide",
        description: "Clean, readable car photos for listings and inventory.",
      },
      {
        href: "/usa/lighting/sunset",
        label: "Sunset lighting guide",
        description: "Higher-click hero shots for Turo-style listings.",
      },
    ];
  }

  if (page.slug === "turo-photo-lighting") {
    return USA_LIGHTING_PAGES.map((lighting) => ({
      href: getUsaLightingHref(lighting),
      label: lighting.name,
      description: lighting.summary,
    }));
  }

  return getFeaturedUsaLocations("miami").map((location) => ({
    href: getUsaLocationHref(location),
    label: location.name,
    description: location.summary,
  }));
}

export function getUsaPageFaqs(
  input:
    | { type: "country"; country: UsaCountryPage }
    | { type: "city"; city: UsaCityPage }
    | { type: "neighborhood"; neighborhood: UsaNeighborhoodPage }
    | { type: "spot"; spot: UsaSpotPage }
    | { type: "lighting"; lighting: UsaLightingPage }
    | { type: "evergreen"; page: UsaEvergreenPage }
): SeoFaqItem[] {
  const keywordFaqs: SeoFaqItem[] = [
    {
      question: "Is Shoturo a background remover for car photos?",
      answer:
        "Yes. Shoturo works as an auto background remover and automatic bg remover—it removes and replaces the background from your car photo automatically. Upload your image, pick a scene from our location pages, and the AI handles the rest.",
    },
    {
      question: "How do I make photos look professional for my car listing?",
      answer:
        "Upload a clear phone photo and let Shoturo handle it. Our AI car photo editor removes the original background, replaces it with a premium scene, and enhances lighting—so you can make photo professional in minutes. Professional photo ai results without a photographer.",
    },
    {
      question: "Is Shoturo the best AI photo editor for cars?",
      answer:
        "Shoturo is a best ai photo editor and photo ai software built for vehicles—a photo editor ai that focuses on background replacement and lighting. It's one of the best ai photo app options for car listings. We're not a generic ai editor; we're an ai photography tool tuned for automotive shots.",
    },
  ];

  if (input.type === "country") {
    return [
      {
        question: "How does Shoturo organize USA location pages?",
        answer:
          "Shoturo starts with a USA hub, then drills into city hubs, neighborhood pages, and iconic spot pages so users can choose a more precise backdrop before spending credits.",
      },
      {
        question: "Is the USA rollout live everywhere already?",
        answer:
          "No. The structure is USA-first, but the first full geographic rollout is Miami. More cities can be added later without changing the route model.",
      },
      {
        question: "Why split locations into neighborhoods and iconic spots?",
        answer:
          "A flat list is harder to browse and creates weaker search intent. Neighborhood hubs explain the area's style, and iconic spot pages capture more specific landmark queries.",
      },
      ...keywordFaqs,
    ];
  }

  if (input.type === "city") {
    const { city } = input;
    return [
      {
        question: `How do professional car photos work in ${city.name}?`,
        answer: `Shoturo lets you upload a driveway photo, pick a Miami neighborhood or landmark-style background, choose lighting, and export polished car photos without booking a photographer in ${city.name}.`,
      },
      {
        question: `Why does ${city.name} now have neighborhood and spot pages?`,
        answer: `The Miami rollout is structured so users can start broad with neighborhoods like Brickell or Coconut Grove, then go deeper into iconic spots like CocoWalk or Ocean Drive when they want a more specific look.`,
      },
      {
        question: `Can I use ${city.name} pages for Turo, private sales, and dealership inventory?`,
        answer: `Yes. The same Miami neighborhood and landmark pages work for Turo hosts, private sellers, and dealership teams because Shoturo keeps the car accurate and only changes the scene and lighting.`,
      },
      ...keywordFaqs,
    ];
  }

  if (input.type === "neighborhood") {
    const { neighborhood } = input;
    return [
      {
        question: `Why does ${neighborhood.name} work for car photos?`,
        answer: neighborhood.whyItWorks,
      },
      {
        question: `Should I pick ${neighborhood.name} or a more specific spot?`,
        answer: `Start with ${neighborhood.name} if you want that area's overall style. Use a spot page when you want a stronger landmark cue, a more specific skyline angle, or a more iconic neighborhood reference.`,
      },
      {
        question: `Which lighting works best with ${neighborhood.name}?`,
        answer: `For ${neighborhood.name}, the strongest starting points are ${neighborhood.recommendedLightingSlugs.join(", ")}. The best one depends on the car color, finish, and whether you want a softer or more dramatic result.`,
      },
      ...keywordFaqs,
    ];
  }

  if (input.type === "spot") {
    const { spot } = input;
    return [
      {
        question: `Why does ${spot.name} work for car photos?`,
        answer: spot.whyItWorks,
      },
      {
        question: `Is ${spot.name} a good fit for Turo listing photos?`,
        answer: `Yes. ${spot.name} is a strong fit for Turo when you want a recognizable ${spot.neighborhoodName} landmark, a cleaner backdrop than a driveway, and a result that still feels believable for the USA market.`,
      },
      {
        question: `Which lighting works best with ${spot.name}?`,
        answer: `For ${spot.name}, the best starting points are ${spot.recommendedLightingSlugs.join(", ")}. The right option depends on the vehicle color, material, and whether you want a softer or more attention-grabbing listing image.`,
      },
      ...keywordFaqs,
    ];
  }

  if (input.type === "lighting") {
    const { lighting } = input;
    return [
      {
        question: `When should I use ${lighting.name.toLowerCase()} for car photos?`,
        answer: `${lighting.name} is best when you want ${lighting.bestFor.join(", ")} while keeping the vehicle realistic and ready for Turo, private-sale, or dealership listings.`,
      },
      {
        question: `Does ${lighting.name.toLowerCase()} work across neighborhoods and iconic spots?`,
        answer: `Yes. Shoturo's lighting pages are designed to work across Miami neighborhood hubs and spot pages, so the same lighting guide can support multiple backdrops without changing the route model.`,
      },
      {
        question: `Which Miami pages pair best with ${lighting.name.toLowerCase()}?`,
        answer: `${lighting.name} usually pairs best with locations that match the mood you want. On Shoturo, you can start with ${lighting.recommendedLocationIds.slice(0, 3).map((id) => getLocationFromRecommendedId(id)?.name ?? toTitleCase(id.replaceAll("_", " "))).join(", ")} and compare results.`,
      },
      ...keywordFaqs,
    ];
  }

  if (input.page.slug === "turo-photo-checklist") {
    const requiredExterior = TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "exterior").length;
    const requiredInterior = TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "interior").length;
    return [
      {
        question: "What does Shoturo use as the trust source for this checklist?",
        answer:
          "This checklist is aligned with Turo's official USA photographer requirements, especially the before-the-shoot guidance and the required photo categories for exterior and interior images.",
      },
      {
        question: "How many car photos should a Turo host plan for?",
        answer: `Turo requires core exterior and interior coverage. Shoturo's checklist starts from ${requiredExterior} exterior shot types and ${requiredInterior} interior shot types, then adds extra hero photos for stronger listings.`,
      },
      {
        question: "How do the new Miami neighborhood and spot pages fit the checklist?",
        answer:
          "Once the checklist is covered, Shoturo's Miami pages help you choose a background style with more intent, from broad neighborhood hubs to iconic spot pages like Ocean Drive or CocoWalk.",
      },
      ...keywordFaqs,
    ];
  }

  if (input.page.slug === "turo-photo-lighting") {
    return [
      {
        question: "What lighting works best for Turo car photos?",
        answer:
          "Day, sunrise, sunset, cloudy, and indoor looks can all work. The best choice depends on reflections, paint color, and whether you want a more realistic or more premium-looking hero image.",
      },
      {
        question: "Can I use the same lighting on every neighborhood or spot page?",
        answer:
          "Not always. Some neighborhoods benefit from softer light, while landmark-heavy spots may work better with brighter daylight or warmer golden-hour tones. Shoturo makes it easier to test both.",
      },
      {
        question: "Does Shoturo follow Turo's photo guidance when applying lighting?",
        answer:
          "Yes. Shoturo keeps the car consistent and uses lighting presets designed to support readable, listing-friendly results instead of unrealistic edits.",
      },
      ...keywordFaqs,
    ];
  }

  return [
    {
      question: "Why do location-specific pages matter for Turo hosts?",
      answer:
        "Location-specific pages help hosts understand which background style best fits their car and listing goals before they spend credits or upload a full set of photos.",
    },
    {
      question: "Can these USA location ideas also work for private sales?",
      answer:
        "Yes. The same location strategy works for private sellers who need cleaner, more attractive marketplace photos without paying for a local photographer every time.",
    },
    {
      question: "Does Shoturo work as a car dealership photo editor?",
      answer:
        "Yes. Dealership teams can use Shoturo as a car dealership photo editor to refresh inventory photos faster, keep visual consistency, and avoid reshoots. Same location and lighting ideas work for car dealership photos.",
    },
    {
      question: "Is Shoturo an AI photography app for cars?",
      answer:
        "Shoturo is an AI photo editor for vehicles—upload a driveway shot, pick a background and lighting, and get professional results. It works like an ai photography app for car photos, delivering listing-ready images without a photographer.",
    },
    ...keywordFaqs,
  ];
}

function structuredDataWebsitePart(base: string): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: base,
  };
}

export function getUsaStructuredData(
  input:
    | { type: "country"; country: UsaCountryPage }
    | { type: "city"; city: UsaCityPage }
    | { type: "neighborhood"; neighborhood: UsaNeighborhoodPage }
    | { type: "spot"; spot: UsaSpotPage }
    | { type: "lighting"; lighting: UsaLightingPage }
    | { type: "evergreen"; page: UsaEvergreenPage }
): Record<string, unknown>[] {
  const base = getSiteUrl();

  if (input.type === "country") {
    const url = `${base}${getUsaCountryHref()}`;
    return [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        url,
        name: input.country.name,
        description: input.country.summary,
        about: "Car photo locations in the USA",
        isPartOf: structuredDataWebsitePart(base),
      },
    ];
  }

  if (input.type === "city") {
    const url = `${base}${getUsaCityHref(input.city)}`;
    const about: Record<string, unknown> = {
      "@type": "Place",
      name: input.city.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: input.city.name,
        addressRegion: input.city.stateName,
        addressCountry: "US",
      },
    };
    return [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: input.city.name,
        description: input.city.summary,
        isPartOf: structuredDataWebsitePart(base),
        about,
      },
    ];
  }

  if (input.type === "neighborhood") {
    const n = input.neighborhood;
    const url = `${base}${getUsaNeighborhoodHref(n)}`;
    const sameAs = getNeighborhoodOutboundLinks(n).map((link) => link.href);
    const about: Record<string, unknown> = {
      "@type": "Place",
      name: n.name,
      description: n.summary,
      containedInPlace: {
        "@type": "Place",
        name: `${n.cityName}, ${n.stateName}`,
      },
    };
    if (sameAs.length > 0) {
      about.sameAs = sameAs;
    }
    return [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: n.name,
        description: n.summary,
        isPartOf: structuredDataWebsitePart(base),
        about,
      },
    ];
  }

  if (input.type === "spot") {
    const s = input.spot;
    const url = `${base}${getUsaSpotHref(s)}`;
    const sameAs = getSpotOutboundLinks(s).map((link) => link.href);
    const about: Record<string, unknown> = {
      "@type": "Place",
      name: s.name,
      description: s.summary,
      containedInPlace: {
        "@type": "Place",
        name: `${s.neighborhoodName}, ${s.cityName}, ${s.stateName}`,
      },
    };
    if (sameAs.length > 0) {
      about.sameAs = sameAs;
    }
    return [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: s.name,
        description: s.summary,
        isPartOf: structuredDataWebsitePart(base),
        about,
      },
    ];
  }

  if (input.type === "lighting") {
    const L = input.lighting;
    const url = `${base}${getUsaLightingHref(L)}`;
    return [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${L.name} for professional car photos`,
        description: L.summary,
        isPartOf: structuredDataWebsitePart(base),
      },
    ];
  }

  const page = input.page;
  const url = `${base}${getUsaEvergreenHref(page)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: page.title,
      description: page.summary,
      isPartOf: structuredDataWebsitePart(base),
    },
  ];
}
