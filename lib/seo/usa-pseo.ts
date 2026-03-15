import { BACKGROUND_OPTIONS } from "@/lib/create-options";
import { TURO_LIGHTING_IDS, TURO_REQUIRED_SHOTS } from "@/lib/turo-shots";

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

export type UsaLocationPage = {
  id: string;
  slug: string;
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
  featuredLocationSlugs: string[];
  locationSlugs: string[];
};

export type UsaLightingSlug = "day" | "sunrise" | "sunset" | "cloudy" | "indoor";

export type UsaLightingPage = {
  slug: UsaLightingSlug;
  name: string;
  summary: string;
  heroDescription: string;
  bestFor: string[];
  recommendedLocationSlugs: string[];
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

export const USA_BATCH_ONE_URLS = [
  "/usa/miami",
  "/usa/miami/wynwood",
  "/usa/miami/key-biscayne",
  "/usa/miami/rickenbacker-causeway",
  "/usa/miami/macarthur-causeway",
  "/usa/miami/miami-beach",
  "/usa/miami/old-cutler-road",
  "/usa/miami/design-district",
  "/usa/lighting/day",
  "/usa/lighting/sunset",
  "/usa/lighting/cloudy",
  "/usa/turo-photo-checklist",
] as const;

const CITY_CONFIG = {
  miami: {
    name: "Miami",
    stateSlug: "florida",
    stateName: "Florida",
    summary:
      "Professional car photos in Miami for Turo hosts, private sellers, and dealerships using real Miami backgrounds and lighting presets.",
    heroDescription:
      "Turn a driveway photo into a polished Miami listing image with ocean, bridge, urban, marina, and tropical backgrounds designed for the USA market.",
    primaryKeyword: "professional car photos miami",
    featuredLocationSlugs: [
      "rickenbacker-causeway",
      "macarthur-causeway",
      "key-biscayne",
      "old-cutler-road",
      "miami-beach",
      "wynwood",
      "design-district",
    ],
  },
} as const;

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

const LOCATION_IMAGE_MAP: Record<string, { beforeImage?: string; afterImage?: string }> = {
  south_beach: { beforeImage: "/locations/miami-beach-original.png", afterImage: "/locations/miami-beach-improved.png" },
  south_beach_ocean_drive: { beforeImage: "/locations/miami-beach-original.png", afterImage: "/locations/miami-beach-improved.png" },
  south_beach_beachfront: { beforeImage: "/locations/miami-beach-original.png", afterImage: "/locations/miami-beach-improved.png" },
  rickenbacker: { beforeImage: "/locations/rickenbacker-original.png", afterImage: "/locations/rickenbacker-improved.png" },
  rickenbacker_skyline: { beforeImage: "/locations/rickenbacker-original.png", afterImage: "/locations/rickenbacker-improved.png" },
  rickenbacker_water: { beforeImage: "/locations/rickenbacker-original.png", afterImage: "/locations/rickenbacker-improved.png" },
  old_cutler: { beforeImage: "/locations/old-cutler-original.png", afterImage: "/locations/old-cutler-improved.png" },
  old_cutler_tunnel: { beforeImage: "/locations/old-cutler-original.png", afterImage: "/locations/old-cutler-improved.png" },
  miami_beach: { beforeImage: "/locations/miami-beach-original.png", afterImage: "/locations/miami-beach-improved.png" },
  miami_beach_palms: { beforeImage: "/locations/miami-beach-original.png", afterImage: "/locations/miami-beach-improved.png" },
  miami_beach_boardwalk: { beforeImage: "/locations/miami-beach-original.png", afterImage: "/locations/miami-beach-improved.png" },
  wynwood: { beforeImage: "/locations/wynwood-original.png", afterImage: "/locations/wynwood-improved.png" },
  wynwood_mural: { beforeImage: "/locations/wynwood-original.png", afterImage: "/locations/wynwood-improved.png" },
  key_biscayne: { beforeImage: "/locations/key-biscayne-original.png", afterImage: "/locations/key-biscayne-improved.png" },
  key_biscayne_lighthouse: { beforeImage: "/locations/key-biscayne-original.png", afterImage: "/locations/key-biscayne-improved.png" },
  macarthur: { beforeImage: "/locations/macarthur-causeway-original.png", afterImage: "/locations/macarthur-causeway-improved.png" },
  macarthur_skyline: { beforeImage: "/locations/macarthur-causeway-original.png", afterImage: "/locations/macarthur-causeway-improved.png" },
  design_district: { beforeImage: "/locations/design-district-original.png", afterImage: "/locations/design-district-improved.png" },
};

const FEATURED_LOCATION_IDS = new Set([
  "rickenbacker",
  "macarthur",
  "key_biscayne",
  "old_cutler",
  "miami_beach",
  "wynwood",
  "design_district",
]);

const LOCATION_BEST_FOR: Record<string, string[]> = {
  ocean: ["Turo hero shots", "private car sales", "seasonal refreshes"],
  urban: ["Turo listings", "higher-end listings", "dealership inventory"],
  nature: ["SUVs and trucks", "family vehicles", "natural-looking listings"],
  bridge: ["three-quarter angles", "hero photos", "city-and-bay styling"],
  marina: ["luxury cars", "convertibles", "premium dealership photos"],
  default: ["Turo hosts", "private sellers", "dealership inventory"],
};

const LIGHTING_PAGE_CONFIG: Record<UsaLightingSlug, Omit<UsaLightingPage, "recommendedLocationSlugs">> = {
  day: {
    slug: "day",
    name: "Day lighting",
    summary:
      "Bright daylight car photos for USA listings that need clean shadows, clear color, and consistent detail.",
    heroDescription:
      "Use day lighting when you want sharp, trustworthy car photos that still look natural on Turo, marketplace listings, and dealership inventory.",
    bestFor: ["daily Turo listings", "high-volume inventory", "consistent color accuracy"],
    primaryKeyword: "day lighting for car photos",
  },
  sunrise: {
    slug: "sunrise",
    name: "Sunrise lighting",
    summary:
      "Soft sunrise car photos that feel clean, calm, and premium without the harsh contrast of midday sun.",
    heroDescription:
      "Use sunrise lighting when you want your car listing to feel polished, warm, and premium while keeping reflections under control.",
    bestFor: ["hero shots", "soft reflections", "premium private-sale listings"],
    primaryKeyword: "sunrise car photography",
  },
  sunset: {
    slug: "sunset",
    name: "Sunset lighting",
    summary:
      "Warm sunset car photos designed to make Turo and marketplace listings stand out with a premium golden-hour look.",
    heroDescription:
      "Use sunset lighting when you want dramatic warmth, strong click appeal, and a high-end automotive look without hiring a photographer.",
    bestFor: ["Turo hero shots", "premium listings", "attention-grabbing thumbnails"],
    primaryKeyword: "sunset car photography",
  },
  cloudy: {
    slug: "cloudy",
    name: "Cloudy lighting",
    summary:
      "Soft cloudy car photos for even tones, clean reflections, and dependable results across many vehicle colors and finishes.",
    heroDescription:
      "Use cloudy lighting when you want consistent shadows, controlled reflections, and a realistic look that works for most cars.",
    bestFor: ["dark paint", "silver cars", "dealership inventory"],
    primaryKeyword: "cloudy lighting car photos",
  },
  indoor: {
    slug: "indoor",
    name: "Indoor lighting",
    summary:
      "Indoor car photos for studio-like product shots, interior details, and clean presentation without outdoor distractions.",
    heroDescription:
      "Use indoor lighting when the goal is a clean studio-style automotive shot or when you are focusing on cabin and detail images.",
    bestFor: ["interior shots", "studio look", "detail-heavy dealership photos"],
    primaryKeyword: "indoor car photography lighting",
  },
};

const EVERGREEN_PAGES: UsaEvergreenPage[] = [
  {
    slug: "turo-photo-locations",
    title: "Best USA Turo Photo Locations",
    summary:
      "A USA-first guide to car photo locations that help Turo hosts create stronger listing images without booking a photographer.",
    heroDescription:
      "Explore Miami-first Turo photo locations, learn when to use ocean, urban, bridge, or nature backgrounds, and route into the right landing pages for your car.",
    primaryKeyword: "turo photo locations",
  },
  {
    slug: "turo-photo-lighting",
    title: "Best USA Turo Photo Lighting",
    summary:
      "A USA-first guide to choosing day, sunrise, sunset, cloudy, or indoor lighting for stronger Turo car photos.",
    heroDescription:
      "Use this guide to understand which lighting works best for Turo listings, different car finishes, and different background styles before you export.",
    primaryKeyword: "turo photo lighting",
  },
  {
    slug: "turo-photo-checklist",
    title: "USA Turo Photo Checklist",
    summary:
      "A Shoturo checklist based on official USA Turo photography requirements so hosts know which car shots and lighting choices matter most.",
    heroDescription:
      "Use the official Turo photographer requirements as a trust anchor, then pair them with Shoturo backgrounds and lighting to create better USA listing photos.",
    primaryKeyword: "turo photo checklist",
  },
];

function toTitleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

function getLocationSlug(id: string) {
  return LOCATION_SLUG_OVERRIDES[id] ?? id.replaceAll("_", "-");
}

function getPrimaryTag(tags: string[]) {
  return tags.find((tag) => tag !== "studio") ?? "default";
}

function getBestFor(tags: string[]) {
  return LOCATION_BEST_FOR[getPrimaryTag(tags)] ?? LOCATION_BEST_FOR.default;
}

function getRecommendedLighting(tags: string[]): UsaLightingSlug[] {
  if (tags.includes("nature")) return ["day", "sunrise", "cloudy"];
  if (tags.includes("bridge")) return ["day", "sunset", "cloudy"];
  if (tags.includes("marina")) return ["day", "sunset", "cloudy"];
  if (tags.includes("urban")) return ["day", "sunset", "cloudy"];
  if (tags.includes("ocean")) return ["day", "sunset", "sunrise"];
  return ["day", "cloudy", "sunset"];
}

function buildLocationSummary(name: string, cityName: string, tags: string[]) {
  const primaryTag = getPrimaryTag(tags);
  const angle =
    primaryTag === "ocean"
      ? "oceanfront"
      : primaryTag === "bridge"
        ? "bridge-and-skyline"
        : primaryTag === "nature"
          ? "green, natural"
          : primaryTag === "marina"
            ? "waterfront marina"
            : "urban";
  return `${name} gives you a ${angle} Miami background for professional car photos in ${cityName}, USA.`;
}

function buildLocationHeroDescription(name: string, cityName: string, tags: string[]) {
  const lighting = getRecommendedLighting(tags).join(", ");
  return `Use ${name} as a ${cityName} background for Turo listings, private sales, and dealership inventory. Shoturo keeps the car the same and swaps only the scene and lighting, with ${lighting.replace("indoor", "indoor/studio")} options that fit this look.`;
}

function buildWhyItWorks(name: string, tags: string[]) {
  if (tags.includes("bridge")) {
    return `${name} works because bridge backgrounds create depth, skyline context, and a clean hero-shot feel without making the listing look fake or overproduced.`;
  }
  if (tags.includes("ocean")) {
    return `${name} works because ocean and palm backgrounds feel aspirational, bright, and instantly recognizable for Miami car listings in the USA market.`;
  }
  if (tags.includes("nature")) {
    return `${name} works because tree-lined and greener scenes keep attention on the car while making the photo feel polished and believable.`;
  }
  if (tags.includes("marina")) {
    return `${name} works because marina scenes give luxury cars and premium listings a high-end waterfront look with minimal clutter.`;
  }
  return `${name} works because the urban setting adds context, contrast, and a premium automotive feel that helps listings stand out.`;
}

function buildLocationKeyword(name: string, cityName: string) {
  return `${name.toLowerCase()} car photos ${cityName.toLowerCase()}`;
}

function buildLocationMedia(id: string) {
  return LOCATION_IMAGE_MAP[id] ?? {};
}

function buildLocationPage(id: string, label: string, tags: string[]): UsaLocationPage {
  const city = CITY_CONFIG.miami;
  const slug = getLocationSlug(id);
  const media = buildLocationMedia(id);
  return {
    id,
    slug,
    name: label,
    citySlug: "miami",
    cityName: city.name,
    stateSlug: city.stateSlug,
    stateName: city.stateName,
    countrySlug: "usa",
    summary: buildLocationSummary(label, city.name, tags),
    heroDescription: buildLocationHeroDescription(label, city.name, tags),
    whyItWorks: buildWhyItWorks(label, tags),
    bestFor: getBestFor(tags),
    tags,
    recommendedLightingSlugs: getRecommendedLighting(tags),
    beforeImage: media.beforeImage,
    afterImage: media.afterImage,
    featured: FEATURED_LOCATION_IDS.has(id),
    primaryKeyword: buildLocationKeyword(label, city.name),
  };
}

const USA_LOCATION_PAGES: UsaLocationPage[] = BACKGROUND_OPTIONS
  .filter((option) => option.id !== "none" && option.id !== "studio")
  .map((option) => buildLocationPage(option.id, option.label, option.tags ?? []));

const USA_CITY_PAGES: UsaCityPage[] = Object.entries(CITY_CONFIG).map(([slug, city]) => ({
  slug,
  name: city.name,
  stateSlug: city.stateSlug,
  stateName: city.stateName,
  countrySlug: "usa",
  summary: city.summary,
  heroDescription: city.heroDescription,
  primaryKeyword: city.primaryKeyword,
  featuredLocationSlugs: [...city.featuredLocationSlugs],
  locationSlugs: USA_LOCATION_PAGES.filter((page) => page.citySlug === slug).map((page) => page.slug),
}));

const LIGHTING_PAGE_RECOMMENDATIONS: Record<UsaLightingSlug, string[]> = {
  day: ["rickenbacker-causeway", "key-biscayne", "brickell", "design-district", "museum-park"],
  sunrise: ["key-biscayne", "virginia-key", "old-cutler-road", "south-beach", "brickell-key"],
  sunset: ["miami-beach", "wynwood", "venetian-causeway", "coconut-grove", "macarthur-causeway"],
  cloudy: ["design-district", "downtown-miami", "old-cutler-road", "macarthur-causeway", "brickell-bay-drive"],
  indoor: ["brickell", "design-district", "south-beach", "wynwood", "miami-beach"],
};

const USA_LIGHTING_PAGES: UsaLightingPage[] = (["day", "sunrise", "sunset", "cloudy", "indoor"] as const).map(
  (slug) => ({
    ...LIGHTING_PAGE_CONFIG[slug],
    recommendedLocationSlugs: LIGHTING_PAGE_RECOMMENDATIONS[slug],
  })
);

export const USA_LOCATION_PAGE_COUNT = USA_LOCATION_PAGES.length;
export const USA_LIGHTING_PAGE_COUNT = USA_LIGHTING_PAGES.length;
export const USA_EVERGREEN_PAGE_COUNT = EVERGREEN_PAGES.length;
export const USA_CITY_PAGE_COUNT = USA_CITY_PAGES.length;
export const USA_TOTAL_PSEO_PAGE_COUNT =
  USA_LOCATION_PAGE_COUNT + USA_LIGHTING_PAGE_COUNT + USA_EVERGREEN_PAGE_COUNT + USA_CITY_PAGE_COUNT;

export function getUsaCityPages() {
  return USA_CITY_PAGES;
}

export function getUsaLocationPages() {
  return USA_LOCATION_PAGES;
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

export function getUsaLocationPage(citySlug: string, locationSlug: string) {
  return USA_LOCATION_PAGES.find((page) => page.citySlug === citySlug && page.slug === locationSlug) ?? null;
}

export function getUsaLightingPage(slug: string) {
  return USA_LIGHTING_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getUsaEvergreenPage(slug: string) {
  return EVERGREEN_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getRelatedUsaLocations(location: UsaLocationPage, limit = 4) {
  return USA_LOCATION_PAGES
    .filter((candidate) => candidate.slug !== location.slug)
    .map((candidate) => ({
      candidate,
      score: candidate.tags.filter((tag) => location.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score || Number(b.candidate.featured) - Number(a.candidate.featured))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export function getFeaturedUsaLocations(citySlug: string) {
  const city = getUsaCityPage(citySlug);
  if (!city) return [];
  return city.featuredLocationSlugs
    .map((slug) => getUsaLocationPage(citySlug, slug))
    .filter((page): page is UsaLocationPage => page != null);
}

export function getUsaLocationHref(location: UsaLocationPage) {
  return `/${location.countrySlug}/${location.citySlug}/${location.slug}`;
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

export function getUsaSitePaths() {
  return [
    ...USA_CITY_PAGES.map(getUsaCityHref),
    ...USA_LOCATION_PAGES.map(getUsaLocationHref),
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
  const examples: SeoExample[] = [
    {
      title: `${location.name} example`,
      description: location.whyItWorks,
      beforeImage: location.beforeImage,
      afterImage: location.afterImage,
      alt: `${location.name} car photo background`,
    },
  ];

  return examples;
}

export function getUsaLightingExamples(page: UsaLightingPage): SeoExample[] {
  return page.recommendedLocationSlugs
    .map((slug) => getUsaLocationPage("miami", slug))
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

export function getUsaPageFaqs(
  input:
    | { type: "city"; city: UsaCityPage }
    | { type: "location"; location: UsaLocationPage }
    | { type: "lighting"; lighting: UsaLightingPage }
    | { type: "evergreen"; page: UsaEvergreenPage }
): SeoFaqItem[] {
  if (input.type === "city") {
    const { city } = input;
    return [
      {
        question: `How do professional car photos work in ${city.name}?`,
        answer: `Shoturo lets you upload a driveway photo, choose a Miami background and lighting style, and export polished car photos in minutes without hiring a photographer in ${city.name}.`,
      },
      {
        question: `Which ${city.name} backgrounds work best for Turo listings?`,
        answer: `Bridge, ocean, urban, marina, and nature-style locations can all work. The best choice depends on the car, the angle, and whether you want a hero shot, a realistic listing photo, or a premium inventory look.`,
      },
      {
        question: `Can I use ${city.name} car photo backgrounds for private sales or dealership inventory?`,
        answer: `Yes. These Miami backgrounds also work for private car sales and dealership inventory because Shoturo preserves the vehicle and only changes the environment and lighting around it.`,
      },
    ];
  }

  if (input.type === "location") {
    const { location } = input;
    return [
      {
        question: `Why does ${location.name} work for car photos?`,
        answer: location.whyItWorks,
      },
      {
        question: `Is ${location.name} a good fit for Turo listing photos?`,
        answer: `Yes. ${location.name} is a strong option for Turo when you want a recognizable Miami setting, a cleaner background than a driveway, and lighting that still feels believable for the USA market.`,
      },
      {
        question: `Which lighting works best with ${location.name}?`,
        answer: `For ${location.name}, the best starting points are ${location.recommendedLightingSlugs.join(", ")}. The right option depends on the car color, finish, and whether you want a softer or more attention-grabbing result.`,
      },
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
        question: `Does ${lighting.name.toLowerCase()} work for Turo listings?`,
        answer: `Yes. ${lighting.name} can work well for Turo if the result keeps the car accurate, readable, and consistent with the listing style you want. Shoturo is designed to preserve the vehicle while changing only the scene and light.`,
      },
      {
        question: `What Miami locations pair best with ${lighting.name.toLowerCase()}?`,
        answer: `${lighting.name} usually pairs best with locations that match the mood you want. On Shoturo, you can start with ${lighting.recommendedLocationSlugs.slice(0, 3).map((slug) => toTitleCase(slug.replaceAll("-", " "))).join(", ")} and compare results.`,
      },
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
        question: "Which lighting should I choose for a Turo listing?",
        answer: `Turo recommends clean, readable listing photos. Shoturo focuses on ${TURO_LIGHTING_IDS.join(", ")}-style lighting options to keep car photos polished and listing-ready in the USA market.`,
      },
    ];
  }

  if (input.page.slug === "turo-photo-lighting") {
    return [
      {
        question: "What lighting works best for Turo car photos?",
        answer:
          "Day, sunrise, sunset, cloudy, and indoor/studio looks can all work. The best choice depends on reflections, paint color, and whether you want a more realistic or more premium-looking hero image.",
      },
      {
        question: "Can I use the same lighting on every car listing?",
        answer:
          "Not always. Some vehicles look better in soft cloudy or daylight scenes, while others benefit from sunrise or sunset warmth. Shoturo makes it easier to test multiple lighting looks without reshooting.",
      },
      {
        question: "Does Shoturo follow Turo's photo guidance when applying lighting?",
        answer:
          "Yes. Shoturo keeps the car consistent and uses lighting presets designed to support readable, listing-friendly results instead of unrealistic edits.",
      },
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
      question: "Does Shoturo work for dealerships too?",
      answer:
        "Yes. Dealership teams can use the same location and lighting ideas to refresh inventory photos faster, keep visual consistency, and avoid reshoots.",
    },
  ];
}

export function getUsaHelpfulLinks(
  input:
    | { type: "city"; city: UsaCityPage }
    | { type: "location"; location: UsaLocationPage }
    | { type: "lighting"; lighting: UsaLightingPage }
    | { type: "evergreen"; page: UsaEvergreenPage }
): SeoLink[] {
  const links: SeoLink[] = [
    {
      href: "https://turo.com/us/en/car-rental/united-states/photographers#before-the-shoot",
      label: "Official Turo photographer requirements",
      description: "Use the USA Turo guidance as the trust anchor for listing-ready photos.",
      external: true,
    },
  ];

  if (input.type === "city") {
    links.push({
      href: "/pricing",
      label: "View Shoturo packages",
      description: "Choose a package before editing a full USA photo set.",
    });
  }

  if (input.type === "location") {
    links.push({
      href: "/product",
      label: "See how Shoturo works",
      description: "Review the workflow for backgrounds, lighting, and exports.",
    });
  }

  if (input.type === "lighting") {
    links.push({
      href: "/usa/turo-photo-lighting",
      label: "Read the USA Turo lighting guide",
      description: "Learn how Shoturo maps lighting choices to listing intent.",
    });
  }

  if (input.type === "evergreen" && input.page.slug !== "turo-photo-checklist") {
    links.push({
      href: "/usa/turo-photo-checklist",
      label: "Read the USA Turo photo checklist",
      description: "Start with the official requirements and then choose locations and lighting.",
    });
  }

  return links.slice(0, 3);
}

export function getUsaCityInternalLinks(city: UsaCityPage): SeoLink[] {
  return city.locationSlugs.map((slug) => {
    const location = getUsaLocationPage(city.slug, slug)!;
    return {
      href: getUsaLocationHref(location),
      label: location.name,
      description: location.summary,
    };
  });
}

export function getUsaLocationInternalLinks(location: UsaLocationPage): SeoLink[] {
  const siblingLinks = getRelatedUsaLocations(location, 4).map((related) => ({
    href: getUsaLocationHref(related),
    label: related.name,
    description: related.summary,
  }));

  return [
    {
      href: `/usa/${location.citySlug}`,
      label: `${location.cityName} location hub`,
      description: `Browse the full ${location.cityName}, ${location.stateName} location cluster.`,
    },
    ...siblingLinks,
    {
      href: "/pricing",
      label: "Shoturo packages",
      description: "Choose a package before running a new batch of USA listing photos.",
    },
  ].slice(0, 6);
}

export function getUsaLightingInternalLinks(page: UsaLightingPage): SeoLink[] {
  return page.recommendedLocationSlugs
    .map((slug) => getUsaLocationPage("miami", slug))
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
        href: "/usa/miami",
        label: "Miami hub",
        description: "Start with Miami before expanding to more USA cities.",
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
