import {
  getFeaturedLocationsForCity,
  getLocationPickerPreviewImage,
  type LocationCatalogEntry,
  type LocationCity,
} from "@/lib/location-catalog";
import { getLocationPickerExamplesForCity, TURO_LIGHTING_OPTIONS } from "@/lib/create-options";
import {
  describeBestPhotoWindow,
  getCityFacts,
  type CityFacts,
} from "@/lib/seo/city-facts";
import {
  getLocationCityHref,
  getLocationCountryHref,
  getLocationNeighborhoodHref,
  getLocationSpotHref,
  getPublicCityPages,
  getPublicCountryPages,
  getPublicLocationBuildSummary,
  getPublicNeighborhoodPage,
  getPublicNeighborhoodPages,
  getPublicSpotPage,
  getPublicSpotPages,
} from "@/lib/locations/public-pages";
import {
  getBalancedSiblingCityLinks,
  getCountryCityDirectoryLinks,
  getCountryExampleCitySlugs,
} from "@/lib/seo/location-city-links";
import { isCityPathIndexable } from "@/lib/seo/city-index-policy";
import { isDeepLocationPathIndexable } from "@/lib/seo/location-index-policy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { applyLocationProblemHero } from "@/lib/seo/problem-hero-copy";
import { getSiteUrl } from "@/lib/site-url";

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
  beforeAlt?: string;
  afterAlt?: string;
};

export type SeoFact = {
  label: string;
  value: string;
  detail?: string;
};

export type LocationSeoCountryPage = {
  slug: string;
  name: string;
  href: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  heroDescription: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesTitle: string;
  examplesKicker?: string;
  examples: SeoExample[];
  internalLinksTitle: string;
  internalLinks: SeoLink[];
  resourceLinksTitle: string;
  resourceLinks: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  citySlugs: string[];
  lastUpdated?: string;
  ogImage?: string;
  indexable?: boolean;
};

export type LocationSeoCityPage = {
  slug: string;
  name: string;
  stateSlug: string;
  stateName: string;
  countrySlug: string;
  countryName: string;
  href: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  heroDescription: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesTitle: string;
  examplesKicker?: string;
  examples: SeoExample[];
  internalLinksTitle: string;
  internalLinks: SeoLink[];
  resourceLinksTitle: string;
  resourceLinks: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  neighborhoodCount: number;
  spotCount: number;
  lastUpdated?: string;
  ogImage?: string;
  indexable?: boolean;
};

export type LocationSeoNeighborhoodPage = {
  slug: string;
  name: string;
  countrySlug: string;
  countryName: string;
  citySlug: string;
  cityName: string;
  stateSlug: string;
  stateName: string;
  href: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  heroDescription: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesTitle: string;
  examplesKicker?: string;
  examples: SeoExample[];
  internalLinksTitle: string;
  internalLinks: SeoLink[];
  resourceLinksTitle: string;
  resourceLinks: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  spotCount: number;
  lastUpdated?: string;
  ogImage?: string;
  indexable?: boolean;
};

export type LocationSeoSpotPage = {
  slug: string;
  name: string;
  countrySlug: string;
  countryName: string;
  citySlug: string;
  cityName: string;
  stateSlug: string;
  stateName: string;
  neighborhoodSlug: string;
  neighborhoodName: string;
  href: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  heroDescription: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesTitle: string;
  examplesKicker?: string;
  examples: SeoExample[];
  internalLinksTitle: string;
  internalLinks: SeoLink[];
  resourceLinksTitle: string;
  resourceLinks: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  lastUpdated?: string;
  ogImage?: string;
  indexable?: boolean;
};

export type LocationSeoLightingPage = {
  slug: string;
  toolLightingId: string;
  countrySlug: string;
  countryName: string;
  href: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  heroDescription: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesTitle: string;
  examplesKicker?: string;
  examples: SeoExample[];
  internalLinksTitle: string;
  internalLinks: SeoLink[];
  resourceLinksTitle: string;
  resourceLinks: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  lastUpdated?: string;
};

export const LOCATION_SEO_LAST_UPDATED = "2026-07-31";

type ListingPhotosCityHub = {
  sceneNames: readonly string[];
  copyUpdated: string;
  /** False when hubs exist in geo data / stills but are not Pick-location scenes. */
  pickerLive?: boolean;
};

const LISTING_PHOTOS_CITY_HUBS: Record<string, ListingPhotosCityHub> = {
  "canada:montreal": {
    sceneNames: ["Old Montreal", "Mount Royal Edge", "Griffintown"],
    copyUpdated: "2026-08-27",
  },
  "canada:toronto": {
    // Toronto hubs/spots are on this page with stills, but they are not Pick-location scenes.
    sceneNames: ["Distillery District", "Yorkville", "Toronto Waterfront"],
    copyUpdated: "2026-08-31",
    pickerLive: false,
  },
};

function getListingPhotosCityHub(city: Pick<LocationCity, "slug" | "countrySlug">) {
  return LISTING_PHOTOS_CITY_HUBS[`${city.countrySlug}:${city.slug}`] ?? null;
}

function listingHubHasPickerScenes(hub: ListingPhotosCityHub) {
  return hub.sceneNames.length > 0 && hub.pickerLive !== false;
}

function joinSceneNames(names: readonly string[]) {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function joinSceneNamesOr(names: readonly string[]) {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} or ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, or ${names[names.length - 1]}`;
}

const LISTING_PHOTOS_RESOURCE_LINKS: SeoLink[] = [
  {
    href: "/pricing",
    label: "Pricing",
    description: "Casual host is $29.99 for 35 credits. One-time packs, no subscription, no free trial.",
  },
  {
    href: "/product",
    label: "How the editor works",
    description: "Upload a real car photo, pick a background, fix the light, download.",
  },
  {
    href: "/testimonials",
    label: "Testimonials",
    description: "Real hosts Carlos, Shaddai, and Yainery — already on the site.",
  },
];

const LISTING_PHOTOS_PACKS_SENTENCE =
  "Casual host is $29.99 for 35 credits. One-time packs, no subscription, credits do not expire, and one finished edit uses one credit. Other packs: Semi-pro $89.99 / 100, Fleet $219.99 / 250, Large fleet $499.99 / 600. There is no free trial.";

const LISTING_PHOTOS_PACKS_FAQ =
  "Casual host is $29.99 for 35 credits. One finished edit uses one credit. Credits do not expire, and there is no subscription. Other packs: Semi-pro $89.99 / 100, Fleet $219.99 / 250, Large fleet $499.99 / 600. There is no free trial.";

const COUNTRY_REFERENCE_LINKS: Record<string, SeoLink[]> = {
  usa: [
    {
      href: "https://www.visittheusa.com/",
      label: "Visit The USA",
      description: "Official travel reference for major USA cities and regions.",
      external: true,
    },
  ],
  canada: [
    {
      href: "https://travel.destinationcanada.com/",
      label: "Destination Canada",
      description: "Official travel reference for Canada's cities and provinces.",
      external: true,
    },
  ],
};

const BASE_TURO_LIGHTING_LINK: SeoLink = {
  href: "https://turo.com/us/en/car-rental/united-states/photographers#before-the-shoot",
  label: "Official Turo photographer requirements",
  description: "Reference for listing-ready photo expectations and lighting consistency.",
  external: true,
};

const TOOL_LIGHTING_PAGE_CONFIG = {
  sunrise: {
    toolLightingId: "dawn",
    summary: "Soft sunrise lighting for cleaner, calmer car photos with gentle reflections.",
    heroDescription:
      "Use sunrise lighting when you want a premium early-morning feel that still looks believable for listing photos.",
    bestFor: ["soft reflections", "premium private-sale listings", "clean coastal backdrops"],
  },
  day: {
    toolLightingId: "daytime",
    summary: "Bright day lighting for sharper, more neutral listing photos with dependable realism.",
    heroDescription:
      "Use day lighting when you want clear color, trustworthy shadows, and a more catalog-style result for inventory or marketplaces.",
    bestFor: ["daily listings", "high-volume inventory", "clean color accuracy"],
  },
  sunset: {
    toolLightingId: "sunset",
    summary: "Warm sunset lighting for hero images that still stay grounded in real listing photography.",
    heroDescription:
      "Use sunset lighting when the goal is more click appeal and a stronger hero image without making the car feel fake.",
    bestFor: ["hero shots", "premium listings", "attention-grabbing thumbnails"],
  },
} as const;

function getCountryLabel(countrySlug: string) {
  return countrySlug === "canada" ? "Canada" : "USA";
}

function formatPopulation(population: number | undefined) {
  if (!population) return null;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(population);
}

function buildCountryFacts(
  cityCount: number,
  neighborhoodCount: number,
  spotCount: number
): SeoFact[] {
  return [
    {
      label: "Active city hubs",
      value: String(cityCount),
      detail: "City-level pages currently available in the public roadmap.",
    },
    {
      label: "Neighborhood hubs",
      value: String(neighborhoodCount),
      detail: "Deeper location pages linked from the country rollout.",
    },
    {
      label: "Spot-level pages",
      value: String(spotCount),
      detail: "Specific landmarks and street-level pages currently published.",
    },
  ];
}

function buildCityFacts(
  city: LocationCity,
  cityFacts: CityFacts | null,
  neighborhoodCount: number,
  spotCount: number
): SeoFact[] {
  const listingPhotos = getListingPhotosCityHub(city);
  const facts: SeoFact[] = listingPhotos
    ? [
        ...(listingHubHasPickerScenes(listingPhotos)
          ? [
              {
                label: "Scenes in the editor",
                value: joinSceneNames(listingPhotos.sceneNames),
                detail: `${neighborhoodCount} ${city.name} neighborhoods you can pick today — not a future catalog.`,
              },
              {
                label: "Spots across those scenes",
                value: String(spotCount),
                detail: `${spotCount} spots you can pick across ${joinSceneNames(listingPhotos.sceneNames)}.`,
              },
            ]
          : listingPhotos.sceneNames.length
            ? [
                {
                  label: "Mapped hubs",
                  value: joinSceneNames(listingPhotos.sceneNames),
                  detail: `${neighborhoodCount} ${city.name} neighborhoods already in the geo data.`,
                },
                {
                  label: "Mapped spots",
                  value: String(spotCount),
                  detail: `${spotCount} spots already mapped under ${joinSceneNames(listingPhotos.sceneNames)}.`,
                },
              ]
            : []),
        {
          label: "Casual host",
          value: "$29.99 / 35 credits",
          detail: "One-time pack. Credits do not expire. One finished edit uses one credit. No free trial.",
        },
      ]
    : [
        {
          label: "Mapped neighborhood hubs",
          value: String(neighborhoodCount),
          detail: `${city.name} location hubs currently linked from this city page.`,
        },
        {
          label: "Mapped spot pages",
          value: String(spotCount),
          detail: `More specific spot-level pages already published for ${city.name}.`,
        },
      ];

  if (cityFacts?.population) {
    facts.push({
      label: "Population",
      value: formatPopulation(cityFacts.population) ?? "Unknown",
      detail: "Open-Meteo geocoding reference used to ground the city profile.",
    });
  }

  if (cityFacts?.timezone) {
    facts.push({
      label: "Timezone",
      value: cityFacts.timezone,
      detail: "Useful when planning sunrise or golden-hour listing photos.",
    });
  }

  if (cityFacts?.weather?.bestPhotoMonths?.length) {
    facts.push({
      label: "Best photo window",
      value: cityFacts.weather.bestPhotoMonths.join(", "),
      detail: `Based on ${cityFacts.weather.analysisYear} sunshine and precipitation patterns from Open-Meteo.`,
    });
  }

  if (cityFacts?.weather?.avgSunHoursByMonth?.length) {
    const topSunHours = Math.max(...cityFacts.weather.avgSunHoursByMonth);
    facts.push({
      label: "Peak average sun",
      value: `${topSunHours.toFixed(1)} hrs/day`,
      detail: "Average daily sunshine during the city's strongest photo month.",
    });
  }

  return facts;
}

function buildLocationFacts(entry: LocationCatalogEntry, cityFacts: CityFacts | null, spotCount?: number): SeoFact[] {
  const facts: SeoFact[] = [
    {
      label: "Primary scene group",
      value: entry.groupName,
      detail: `This page sits inside ${entry.cityName}'s ${entry.groupName.toLowerCase()} location cluster.`,
    },
    {
      label: "City",
      value: `${entry.cityName}, ${entry.stateName}`,
      detail: `Published inside the shared ${entry.countryName} geo library for Shoturo.`,
    },
  ];

  if (typeof spotCount === "number") {
    facts.push({
      label: "Linked spot pages",
      value: String(spotCount),
      detail: `Specific spot-level pages published beneath ${entry.label}.`,
    });
  }

  const bestWindow = describeBestPhotoWindow(cityFacts);
  if (bestWindow) {
    facts.push({
      label: "Best city photo months",
      value: bestWindow,
      detail: `Derived from ${entry.cityName} weather data, then reused for this location cluster.`,
    });
  }

  return facts;
}

function buildLocationEditorialContext(entry: LocationCatalogEntry, cityFacts: CityFacts | null) {
  if (entry.editorialContext?.trim()) return entry.editorialContext.trim();

  const bestWindow = describeBestPhotoWindow(cityFacts);
  const weatherSentence = bestWindow
    ? `The city-level weather data currently points to ${bestWindow} as the easiest outdoor window for cleaner light and lower rain risk.`
    : `This page stays flexible so the same location identity can work across different seasons and listing refreshes.`;

  if (entry.kind === "spot") {
    return `${entry.label} is the tighter spot-level option inside ${entry.neighborhoodName} when you want a stronger place signal than a broad neighborhood page. The goal is not to recreate one exact landmark photo, but to keep the uploaded vehicle believable while giving the final listing a more intentional local backdrop. ${weatherSentence}`;
  }

  return `${entry.label} works as a broader location hub inside ${entry.cityName}, giving listings a clearer sense of place without forcing one exact landmark composition. It is useful when the city page feels too generic but the final image still needs room to adapt around the real uploaded vehicle. ${weatherSentence}`;
}

function buildCityOverviewBody(
  city: LocationCity,
  cityFacts: CityFacts | null,
  neighborhoodCount: number,
  spotCount: number,
  featuredExamples: SeoExample[]
) {
  const bestWindow = describeBestPhotoWindow(cityFacts);

  const listingPhotos = getListingPhotosCityHub(city);
  if (listingPhotos) {
    const scenes = joinSceneNames(listingPhotos.sceneNames);
    const pickerLive = listingHubHasPickerScenes(listingPhotos);
    const weatherSentence = pickerLive
      ? bestWindow
        ? `Outdoor capture in ${city.name} is usually easier in ${bestWindow}, based on Open-Meteo sunshine and rain patterns. That is when to shoot the real car — then pick a ${city.name} scene already in the editor.`
        : `Shoot the real car in usable light, then pick a ${city.name} scene already in the editor.`
      : bestWindow
        ? `Outdoor capture in ${city.name} is usually easier in ${bestWindow}, based on Open-Meteo sunshine and rain patterns. That is when to shoot the real car.`
        : `Shoot the real car in usable light, then download a listing-ready still.`;

    return [
      "Shoturo is an AI editor for car listing photos. You send a photo of the actual car; we return a polished, enhanced image ready to publish. For sellers, marketplace listings, and dealers. Turo is one channel, not the whole page.",
      ...(pickerLive
        ? [
            `${city.name} backgrounds already in the editor: ${scenes}. That is ${neighborhoodCount} scenes and ${spotCount} spots. Upload the real car, pick one of those scenes, and download a listing-ready still.`,
          ]
        : listingPhotos.sceneNames.length
          ? [
              `${city.name} location stills on this page: ${scenes}. That is ${neighborhoodCount} hubs and ${spotCount} spots. Upload the real car and download a listing-ready still.`,
            ]
          : []),
      LISTING_PHOTOS_PACKS_SENTENCE,
      weatherSentence,
    ];
  }

  const featuredNames = featuredExamples.slice(0, 3).map((example) => example.title);
  const featuredSentence = featuredNames.length
    ? `Start with mapped references like ${featuredNames.join(", ")} when you want a backdrop that reads as ${city.name} without locking the listing into one exact landmark.`
    : `Use the city hub first, then branch into neighborhood and spot pages when you need a tighter sense of place.`;

  const populationSentence =
    cityFacts?.population != null
      ? `${city.name} serves a metro-scale audience of roughly ${cityFacts.population.toLocaleString("en-US")} people, so hosts and sellers often need backgrounds that feel local rather than generic stock scenes.`
      : `${city.name} listings benefit from backgrounds that feel tied to the market, not generic replacement scenes pulled from unrelated cities.`;

  const weatherSentence = bestWindow
    ? `Open-Meteo data currently favors ${bestWindow} for outdoor car photos in ${city.name}, when you want cleaner natural light with lower rain risk.`
    : `Weather and glare still matter in ${city.name}; this hub stays useful even when you keep the original scene and only need light cleanup.`;

  return [
    `${city.name}, ${city.stateName} is modeled as a city hub with ${neighborhoodCount} location clusters and ${spotCount} spot-level entries in the live roadmap.`,
    populationSentence,
    featuredSentence,
    weatherSentence,
  ];
}

function buildCountryOverviewBody(
  countrySlug: string,
  cityCount: number,
  neighborhoodCount: number,
  spotCount: number,
  summary: string
) {
  if (countrySlug === "canada") {
    return [
      summary,
      `Canada coverage spans ${cityCount} city hubs across provinces, with ${neighborhoodCount} neighborhood-style locations and ${spotCount} iconic spots mapped for listing-ready car photo backgrounds.`,
      "Canadian listings often need winter-aware guidance: this hub prioritizes believable vehicle identity over recreating one exact street corner, while still giving hosts a clearer sense of place than a generic AI backdrop.",
      "Use the Canada hub when you want country-level discovery, then drill into Toronto, Vancouver, Montreal, and other enabled city pages for tighter local context.",
    ];
  }

  return [
    summary,
    `${getCountryLabel(countrySlug)} currently includes ${cityCount} city hubs, ${neighborhoodCount} location hubs, and ${spotCount} deeper spots in the public roadmap.`,
    "The goal is to support a country > city > location > spot structure without hard-coding the site around only one market.",
  ];
}

function attachLocationPageSeo<T extends { examples: SeoExample[]; ogImage?: string; indexable?: boolean }>(
  page: T
): T {
  return {
    ...page,
    ogImage: page.ogImage ?? deriveOgImage(page.examples.map((example) => example.afterImage)),
    indexable: page.indexable ?? true,
  };
}

function getCountryIntro(countrySlug: string, cityCount: number, neighborhoodCount: number, spotCount: number) {
  const countryName = getCountryLabel(countrySlug);
  return `${countryName} now rolls up ${cityCount} city hubs, ${neighborhoodCount} neighborhood-style locations, and ${spotCount} iconic spots inside one shared location system for Shoturo.`;
}

function getCountryExamples(countrySlug: string): SeoExample[] {
  const bySlug = new Map(getPublicCityPages(countrySlug).map((city) => [city.slug, city]));

  return getCountryExampleCitySlugs(countrySlug, 6).flatMap((slug) => {
    const city = bySlug.get(slug);
    if (!city) return [];

    const neighborhoodCount = getPublicNeighborhoodPages(countrySlug, city.slug).length;
    const spotCount = getPublicSpotPages(countrySlug, city.slug).length;

    return [
      {
        title: city.name,
        description: `${neighborhoodCount} locations and ${spotCount} spots currently mapped for ${city.name}.`,
        href: getLocationCityHref(city),
        afterImage:
          getLocationPickerExamplesForCity(city.slug, countrySlug, 1)[0]?.afterImage ??
          getFeaturedLocationsForCity(city.slug, countrySlug)
            .map((entry) => getLocationPickerPreviewImage(entry))
            .find(Boolean),
        alt: `${city.name} car photo locations`,
      },
    ];
  });
}

function getCountryInternalLinks(countrySlug: string): SeoLink[] {
  return getCountryCityDirectoryLinks(countrySlug);
}

function getCountryFaqs(countrySlug: string): SeoFaqItem[] {
  const countryName = getCountryLabel(countrySlug);
  return [
    {
      question: `How does the ${countryName} location library work?`,
      answer: `Shoturo organizes ${countryName} by country hub first, then city hubs, then deeper location pages. That lets the catalog expand without forcing one flat list of backgrounds.`,
    },
    {
      question: `Are these real ${countryName} locations or generic scenes?`,
      answer: `The system is built around real-world city and location references, but the output is still optimized to keep the uploaded vehicle believable and listing-ready rather than recreating an exact photograph one-to-one.`,
    },
    {
      question: `Can I still keep the original background?`,
      answer: `Yes. The location system exists to help when you want a stronger backdrop, but the product can still enhance the original photo while keeping the same scene.`,
    },
  ];
}

function getCountryStructuredData(country: LocationSeoCountryPage) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: country.title,
      description: country.metaDescription,
      url: `${getSiteUrl()}${country.href}`,
    },
  ];
}

function getLightingStructuredData(page: LocationSeoLightingPage) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.metaDescription,
      url: `${getSiteUrl()}${page.href}`,
    },
  ];
}

function buildLocationExample(entry: LocationCatalogEntry): SeoExample | null {
  const previewImage = getLocationPickerPreviewImage(entry);
  if (!previewImage) return null;

  return {
    title: entry.label,
    description: entry.description,
    afterImage: previewImage,
    alt: `${entry.label} listing background in ${entry.cityName ?? entry.label}`,
  };
}

function getCityPreviewExamples(citySlug: string, countrySlug: string, limit = 6): SeoExample[] {
  const pickerExamples = getLocationPickerExamplesForCity(citySlug, countrySlug, limit);
  if (pickerExamples.length > 0) return pickerExamples;

  const neighborhoods = getPublicNeighborhoodPages(countrySlug, citySlug);
  const spots = getPublicSpotPages(countrySlug, citySlug);
  const mappedExamples = [...neighborhoods, ...spots]
    .map(buildLocationExample)
    .filter((example): example is SeoExample => example != null)
    .slice(0, limit);
  if (mappedExamples.length > 0) return mappedExamples;

  return getFeaturedLocationsForCity(citySlug, countrySlug)
    .map(buildLocationExample)
    .filter((example): example is SeoExample => example != null)
    .slice(0, limit);
}

function getSiblingCityLinks(countrySlug: string, currentCitySlug: string): SeoLink[] {
  return getBalancedSiblingCityLinks(countrySlug, currentCitySlug);
}

function getCityFaqs(
  city: LocationCity,
  cityFacts: CityFacts | null,
  neighborhoodCount: number,
  spotCount: number
): SeoFaqItem[] {
  const bestWindow = describeBestPhotoWindow(cityFacts);

  const listingPhotos = getListingPhotosCityHub(city);
  if (listingPhotos) {
    const scenes = joinSceneNames(listingPhotos.sceneNames);
    const pickerLive = listingHubHasPickerScenes(listingPhotos);
    const sceneCountLabel =
      listingPhotos.sceneNames.length === 3 ? "those three" : `those ${listingPhotos.sceneNames.length}`;
    return [
      {
        question: `How does Shoturo work for ${city.name} listing photos?`,
        answer: pickerLive
          ? `Upload a photo of the actual car. Pick a ${city.name} scene already in the editor, then download a polished image ready to publish. Shoturo is an AI editor for car listing photos — not a stock-car generator.`
          : `Upload a photo of the actual car, then download a polished image ready to publish. Shoturo is an AI editor for car listing photos — not a stock-car generator.`,
      },
      {
        question: pickerLive
          ? `Which ${city.name} backgrounds can I pick?`
          : `Which ${city.name} scenes are on this page?`,
        answer: pickerLive
          ? `${scenes} are in the editor today — ${neighborhoodCount} scenes and ${spotCount} spots across ${sceneCountLabel}. Previews on this page match those backgrounds. We do not list extra ${city.name} landmarks that are not in the product.`
          : listingPhotos.sceneNames.length
            ? `${scenes} — ${neighborhoodCount} hubs and ${spotCount} spots. Previews on this page match those places. We do not list extra ${city.name} landmarks.`
            : `We do not list extra ${city.name} landmarks. Upload a photo of the actual car and download a listing-ready still.`,
      },
      {
        question: `How much does a ${city.name} listing edit cost?`,
        answer: LISTING_PHOTOS_PACKS_FAQ,
      },
      {
        question: `Is this only for Turo hosts in ${city.name}?`,
        answer:
          "No. This page is for sellers, marketplace listings, and dealers. Turo is one channel. We do not claim Shoturo-edited photos are allowed on Turo — Turo Help restricts AI-altered listing photos.",
      },
      {
        question: `When are the easiest months for outdoor car photos in ${city.name}?`,
        answer: pickerLive
          ? bestWindow
            ? `The strongest current photo window is ${bestWindow}, based on recent sunshine and precipitation patterns from Open-Meteo. Shoot the real car then; pick a ${city.name} scene in the editor after.`
            : `The easiest months depend on light and rain. Shoot the real car in usable daylight, then pick a ${city.name} scene in the editor.`
          : bestWindow
            ? `The strongest current photo window is ${bestWindow}, based on recent sunshine and precipitation patterns from Open-Meteo. Shoot the real car then.`
            : "The easiest months depend on light and rain. Shoot the real car in usable daylight.",
      },
    ];
  }

  return [
    {
      question: `What makes ${city.name} useful for car photo backgrounds?`,
      answer: `${city.name} gives you a city-level starting point, then lets you branch into more specific areas and spots so the backdrop feels more intentional than a random replacement scene. That matters most when you want a believable local identity without locking the listing into one exact landmark.`,
    },
    {
      question: `How many locations are mapped for ${city.name}?`,
      answer: `${city.name} currently has ${neighborhoodCount} location hubs and ${spotCount} deeper spots in the live roadmap.`,
    },
    {
      question: `When are the easiest months for outdoor car photos in ${city.name}?`,
      answer: bestWindow
        ? `The strongest current photo window is ${bestWindow}, based on recent sunshine and precipitation patterns from Open-Meteo. That gives hosts and sellers a better starting point when they want cleaner natural light outdoors.`
        : `The easiest months depend on light, rain, and how reflective the city feels at street level. This page will show a more specific window as more city-level weather data is added.`,
    },
  ];
}

function getCityStructuredData(city: LocationSeoCityPage, cityFacts: CityFacts | null) {
  const items: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: city.title,
      description: city.metaDescription,
      url: `${getSiteUrl()}${city.href}`,
    },
  ];

  if (cityFacts?.geo) {
    items.push({
      "@context": "https://schema.org",
      "@type": "Place",
      name: `${city.name}, ${city.stateName}`,
      url: `${getSiteUrl()}${city.href}`,
      geo: {
        "@type": "GeoCoordinates",
        latitude: cityFacts.geo.lat,
        longitude: cityFacts.geo.lon,
      },
      ...(cityFacts.population ? { population: cityFacts.population } : {}),
    });
  }

  return items;
}

function getNeighborhoodInternalLinks(entry: LocationCatalogEntry) {
  const siblingNeighborhoods = getPublicNeighborhoodPages(entry.countrySlug, entry.citySlug)
    .filter((candidate) => candidate.slug !== entry.slug)
    .slice(0, 4)
    .map((candidate) => ({
      href: getLocationNeighborhoodHref(candidate),
      label: candidate.label,
      description: `See another location hub in ${entry.cityName}.`,
    }));

  const spots = getPublicSpotPages(entry.countrySlug, entry.citySlug, entry.slug)
    .slice(0, 4)
    .map((spot) => ({
      href: getLocationSpotHref(spot),
      label: spot.label,
      description: `Browse a more specific ${entry.label} spot page.`,
    }));

  return [...spots, ...siblingNeighborhoods];
}

function getSpotInternalLinks(entry: LocationCatalogEntry) {
  const siblingSpots = getPublicSpotPages(entry.countrySlug, entry.citySlug, entry.neighborhoodSlug)
    .filter((candidate) => candidate.slug !== entry.slug)
    .slice(0, 4)
    .map((candidate) => ({
      href: getLocationSpotHref(candidate),
      label: candidate.label,
      description: `See another ${entry.neighborhoodName} spot in ${entry.cityName}.`,
    }));

  return [
    {
      href: `/${entry.countrySlug}/${entry.citySlug}/${entry.neighborhoodSlug}`,
      label: `${entry.neighborhoodName} location hub`,
      description: `Go back to the broader ${entry.neighborhoodName} page.`,
    },
    ...siblingSpots,
  ];
}

function getNeighborhoodFaqs(
  entry: LocationCatalogEntry,
  cityFacts: CityFacts | null,
  spotCount: number
): SeoFaqItem[] {
  const bestWindow = describeBestPhotoWindow(cityFacts);

  return [
    {
      question: `Why use ${entry.label} for car photos?`,
      answer: `${entry.label} gives you a location-level backdrop inside ${entry.cityName} that is more specific than a city hub but still flexible enough to keep the uploaded vehicle believable. It is usually the right middle ground when you want stronger place identity without committing to one iconic landmark.`,
    },
    {
      question: `How many spot pages exist inside ${entry.label}?`,
      answer: `${entry.label} currently has ${spotCount} deeper spot entries in the active roadmap for ${entry.cityName}.`,
    },
    {
      question: `When is ${entry.label} easiest to use for outdoor listing photos?`,
      answer: bestWindow
        ? `${entry.label} usually works best during ${bestWindow}, because those months give ${entry.cityName} a more reliable balance of light and dry days for cleaner outdoor car photos.`
        : `The best timing depends on light, weather, and how busy the surrounding scene feels. This page stays flexible so the listing can still use the location reference without recreating one exact day.`,
    },
  ];
}

function getSpotFaqs(entry: LocationCatalogEntry, cityFacts: CityFacts | null): SeoFaqItem[] {
  const bestWindow = describeBestPhotoWindow(cityFacts);

  return [
    {
      question: `What makes ${entry.label} different from the broader ${entry.neighborhoodName} page?`,
      answer: `${entry.label} is the more specific spot-level version of ${entry.neighborhoodName}, useful when you want a tighter landmark or street identity instead of a broader location feel.`,
    },
    {
      question: `Does Shoturo recreate ${entry.label} exactly?`,
      answer: `Not exactly. Shoturo uses ${entry.label} as scene guidance so the final image feels consistent with the place while still protecting the vehicle and composition from unrealistic changes.`,
    },
    {
      question: `When is ${entry.label} most useful for listing photos?`,
      answer: bestWindow
        ? `${entry.label} is easiest to use during ${bestWindow}, when ${entry.cityName} tends to deliver the cleanest balance of sunshine and lower-rain outdoor conditions.`
        : `It is most useful when you want a stronger place signal than the original upload provided, even if your source photo was taken somewhere else.`,
    },
  ];
}

function getLightingExamples(countrySlug: string): SeoExample[] {
  return getPublicCityPages(countrySlug)
    .flatMap((city) => getCityPreviewExamples(city.slug, countrySlug, 2))
    .slice(0, 6);
}

function getLightingInternalLinks(countrySlug: string, currentSlug: string): SeoLink[] {
  if (countrySlug !== "usa") return [];

  return (Object.entries(TOOL_LIGHTING_PAGE_CONFIG) as Array<
    [keyof typeof TOOL_LIGHTING_PAGE_CONFIG, (typeof TOOL_LIGHTING_PAGE_CONFIG)[keyof typeof TOOL_LIGHTING_PAGE_CONFIG]]
  >)
    .filter(([slug]) => slug !== currentSlug)
    .map(([slug, config]) => {
      const toolOption = TURO_LIGHTING_OPTIONS.find((option) => option.id === config.toolLightingId);
      const label = toolOption?.label ?? slug;
      return {
        href: `/lighting/${slug}`,
        label: `${label} lighting for professional car photos`,
        description: config.summary,
      };
    });
}

function getLightingFaqs(page: LocationSeoLightingPage): SeoFaqItem[] {
  return [
    {
      question: `How does ${page.title.toLowerCase()} map to the tool?`,
      answer: `This page maps directly to the lighting choices available in Shoturo's tool flow, so the public guide matches the real enhancement option users can select today.`,
    },
    {
      question: `Is this lighting preset only for Turo?`,
      answer: "No. The guidance is tuned for listing-style car photos in general, but it aligns especially well with the kind of clean, consistent results Turo hosts usually want.",
    },
    {
      question: "Can I still keep the same lighting as the original photo?",
      answer: "Yes. The tool still supports keeping the original lighting when the scene already works and does not need a style shift.",
    },
  ];
}

function getNeighborhoodStructuredData(page: LocationSeoNeighborhoodPage) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.metaDescription,
      url: `${getSiteUrl()}${page.href}`,
    },
  ];
}

function getSpotStructuredData(page: LocationSeoSpotPage) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.metaDescription,
      url: `${getSiteUrl()}${page.href}`,
    },
  ];
}

export function getLocationSeoCountryPages(): LocationSeoCountryPage[] {
  return getPublicCountryPages().map((country) => {
    const cityPages = getPublicCityPages(country.slug);
    const neighborhoodCount = getPublicNeighborhoodPages(country.slug).length;
    const spotCount = getPublicSpotPages(country.slug).length;
    const summary = getCountryIntro(country.slug, cityPages.length, neighborhoodCount, spotCount);

    const page: LocationSeoCountryPage = {
      slug: country.slug,
      name: country.name,
      href: getLocationCountryHref(country.slug),
      title: `${country.name} car photo locations`,
      metaTitle: `${country.name} Car Photo Locations | Shoturo`,
      metaDescription: `Browse Shoturo's ${country.name} city hubs and location coverage for listing-ready car photo backgrounds.`,
      summary,
      heroDescription: `Explore Shoturo's ${country.name} coverage across city hubs and location clusters for cleaner, more intentional car listing photos.`,
      overviewTitle: `A shared ${country.name} location system for car photo backgrounds`,
      overviewBody: buildCountryOverviewBody(country.slug, cityPages.length, neighborhoodCount, spotCount, summary),
      highlightItems: [
        `${cityPages.length} city hubs currently enabled in the roadmap`,
        `${neighborhoodCount} location hubs across the active catalog`,
        `${spotCount} deeper spot pages available for future migration`,
      ],
      examplesTitle: `Start with the strongest ${country.name} city hubs`,
      examplesKicker: `${country.name} rollout`,
      examples: getCountryExamples(country.slug),
      internalLinksTitle: `All ${country.name} city hubs`,
      internalLinks: getCountryInternalLinks(country.slug),
      resourceLinksTitle: `Official ${country.name} references`,
      resourceLinks: COUNTRY_REFERENCE_LINKS[country.slug] ?? [],
      factsTitle: `${country.name} rollout snapshot`,
      facts: buildCountryFacts(cityPages.length, neighborhoodCount, spotCount),
      faqItems: getCountryFaqs(country.slug),
      structuredData: [],
      citySlugs: cityPages.map((city) => city.slug),
      lastUpdated: LOCATION_SEO_LAST_UPDATED,
    };

    page.structuredData = getCountryStructuredData(page);
    return attachLocationPageSeo(applyLocationProblemHero(page, "country"));
  });
}

export function getLocationSeoCountryPage(countrySlug: string) {
  return getLocationSeoCountryPages().find((page) => page.slug === countrySlug) ?? null;
}

function getListingPhotosCityCopy(args: {
  cityName: string;
  sceneNames: readonly string[];
  neighborhoodCount: number;
  spotCount: number;
  copyUpdated: string;
  pickerLive: boolean;
}): Pick<
  LocationSeoCityPage,
  | "metaTitle"
  | "metaDescription"
  | "summary"
  | "heroDescription"
  | "overviewTitle"
  | "highlightItems"
  | "examplesTitle"
  | "examplesKicker"
  | "internalLinksTitle"
  | "resourceLinksTitle"
  | "resourceLinks"
  | "factsTitle"
  | "lastUpdated"
> {
  const { cityName, sceneNames, neighborhoodCount, spotCount, copyUpdated, pickerLive } = args;
  const scenes = joinSceneNames(sceneNames);
  const scenesOr = joinSceneNamesOr(sceneNames);
  const hasScenes = sceneNames.length > 0;
  const pickerScenes = hasScenes && pickerLive;

  return {
    metaTitle: `${cityName} Car Listing Photos | Shoturo`,
    metaDescription: pickerScenes
      ? `Upload a real car photo, pick a ${cityName} scene (${scenesOr}), and download a listing-ready image. Casual host is $29.99 for 35 credits. No free trial.`
      : hasScenes
        ? `Upload a real car photo and download a listing-ready image. ${scenes} stills on this page. Casual host is $29.99 for 35 credits. No free trial.`
        : `Upload a real car photo and download a listing-ready image. Casual host is $29.99 for 35 credits. No free trial.`,
    summary: pickerScenes
      ? `Shoturo is an AI editor for car listing photos. Upload the actual car, pick a ${cityName} scene already in the editor, and buy a one-time credit pack starting at $29.99 / 35 credits.`
      : `Shoturo is an AI editor for car listing photos. Upload the actual car and buy a one-time credit pack starting at $29.99 / 35 credits.`,
    heroDescription: pickerScenes
      ? `Upload a photo of the actual car. Pick ${scenesOr}. Download a listing-ready still. Casual host is $29.99 for 35 credits — no free trial.`
      : `Upload a photo of the actual car. Download a listing-ready still. Casual host is $29.99 for 35 credits — no free trial.`,
    overviewTitle: `Edit the real car into a ${cityName} listing photo`,
    highlightItems: [
      "Upload a photo of the actual car — Shoturo returns a polished listing image",
      ...(pickerScenes
        ? [`${scenes} are in the editor today (${neighborhoodCount} scenes, ${spotCount} spots)`]
        : hasScenes
          ? [`${scenes} — ${neighborhoodCount} hubs and ${spotCount} spots`]
          : []),
      "Casual host is $29.99 for 35 credits — no subscription, credits do not expire",
      "One finished edit uses one credit. No free trial.",
    ],
    examplesTitle: pickerScenes ? `${cityName} scenes already in the editor` : `${cityName} listing photos`,
    examplesKicker: `${cityName} listing photos`,
    internalLinksTitle: "Other Canadian listing-photo markets",
    resourceLinksTitle: "Pricing, editor, and host proof",
    resourceLinks: LISTING_PHOTOS_RESOURCE_LINKS,
    factsTitle: `${cityName} listing-photo facts`,
    lastUpdated: copyUpdated,
  };
}

export function getLocationSeoCityPages(countrySlug: string): LocationSeoCityPage[] {
  return getPublicCityPages(countrySlug).map((city) => {
    const neighborhoodCount = getPublicNeighborhoodPages(countrySlug, city.slug).length;
    const spotCount = getPublicSpotPages(countrySlug, city.slug).length;
    const cityFacts = getCityFacts(countrySlug, city.slug);
    const listingPhotos = getListingPhotosCityHub(city);
    const exampleLimit =
      listingPhotos && listingPhotos.sceneNames.length > 0 && listingPhotos.pickerLive === false
        ? neighborhoodCount + spotCount
        : 6;
    const featuredExamples = getCityPreviewExamples(city.slug, countrySlug, exampleLimit);
    const siblingLinks = getSiblingCityLinks(countrySlug, city.slug);

    const page: LocationSeoCityPage = {
      slug: city.slug,
      name: city.name,
      stateSlug: city.stateSlug,
      stateName: city.stateName,
      countrySlug: city.countrySlug,
      countryName: city.countryName,
      href: getLocationCityHref(city),
      title: `Professional car photos in ${city.name}, ${city.stateName}`,
      metaTitle: `${city.name} Car Photo Locations in ${city.countryName} | Shoturo`,
      metaDescription:
        city.countrySlug === "canada" && city.slug === "ottawa"
          ? "Upload a real car photo, pick an Ottawa scene from the city hub, and download a listing-ready image. Casual host is $29.99 for 35 credits. No free trial."
          : city.countrySlug === "canada" && city.slug === "vancouver"
            ? "Upload a real car photo, pick a Vancouver scene from the city hub, and download a listing-ready image. Casual host is $29.99 for 35 credits. No free trial."
            : city.countrySlug === "usa" && city.slug === "miami"
              ? "Upload a real car photo, pick a Miami scene from the city hub, and download a listing-ready image. Casual host is $29.99 for 35 credits. No free trial."
              : `Browse Shoturo's ${city.name} city hub for location-ready car photo backgrounds in ${city.countryName}.`,
      summary: `${city.name} now lives inside the shared ${city.countryName} location system, so future location pages can expand without rebuilding the whole site around one city.`,
      heroDescription: `Start with ${city.name}'s city hub, then branch into more specific locations as the new shared geo system rolls out.`,
      overviewTitle: `Use ${city.name} as the hub before drilling into specific locations`,
      overviewBody: buildCityOverviewBody(city, cityFacts, neighborhoodCount, spotCount, featuredExamples),
      highlightItems: [
        `${neighborhoodCount} mapped locations in the current roadmap`,
        `${spotCount} deeper spots ready for later page migration`,
        `${city.countryName} coverage built on the same shared geo model as the rest of the site`,
      ],
      examplesTitle: `Preview ${city.name}'s strongest mapped locations`,
      examplesKicker: `${city.name} examples`,
      examples: featuredExamples,
      internalLinksTitle: `Explore more active ${city.countryName} city hubs`,
      internalLinks: listingPhotos
        ? siblingLinks.map((link) => ({
            ...link,
            description: `Listing photos in ${link.label.replace(/ car photo locations$/i, "")}.`,
          }))
        : siblingLinks,
      resourceLinksTitle: `Official ${city.name} references`,
      resourceLinks: [],
      factsTitle: `${city.name} market snapshot`,
      facts: buildCityFacts(city, cityFacts, neighborhoodCount, spotCount),
      faqItems: getCityFaqs(city, cityFacts, neighborhoodCount, spotCount),
      structuredData: [],
      neighborhoodCount,
      spotCount,
      lastUpdated: cityFacts?.lastUpdated ?? LOCATION_SEO_LAST_UPDATED,
      ...(listingPhotos
        ? getListingPhotosCityCopy({
            cityName: city.name,
            sceneNames: listingPhotos.sceneNames,
            neighborhoodCount,
            spotCount,
            copyUpdated: listingPhotos.copyUpdated,
            pickerLive: listingHubHasPickerScenes(listingPhotos),
          })
        : {}),
    };

    page.structuredData = getCityStructuredData(page, cityFacts);
    const enriched = attachLocationPageSeo(
      applyLocationProblemHero(
        listingPhotos ? { ...page, cityName: city.name } : page,
        "city"
      )
    );
    return {
      ...enriched,
      indexable: isCityPathIndexable(enriched.href),
    };
  });
}

export function getLocationSeoCityPage(countrySlug: string, citySlug: string) {
  return getLocationSeoCityPages(countrySlug).find((page) => page.slug === citySlug) ?? null;
}

export function getLocationSeoNeighborhoodPage(
  countrySlug: string,
  citySlug: string,
  neighborhoodSlug: string
) {
  const entry = getPublicNeighborhoodPage(countrySlug, citySlug, neighborhoodSlug);
  if (!entry) return null;

  const spotPages = getPublicSpotPages(countrySlug, citySlug, neighborhoodSlug);
  const cityFacts = getCityFacts(countrySlug, citySlug);
  const editorialContext = buildLocationEditorialContext(entry, cityFacts);
  const examples: SeoExample[] = spotPages
    .slice(0, 4)
    .flatMap((spot) => {
      const example = buildLocationExample(spot);
      if (!example) return [];
      return [{ ...example, href: getLocationSpotHref(spot) }];
    });

  const page: LocationSeoNeighborhoodPage = {
    slug: entry.slug,
    name: entry.label,
    countrySlug: entry.countrySlug,
    countryName: entry.countryName,
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    stateSlug: entry.stateSlug,
    stateName: entry.stateName,
    href: getLocationNeighborhoodHref(entry),
    title: `${entry.label} car photos in ${entry.cityName}, ${entry.stateName}`,
    metaTitle: `${entry.label} Car Photos in ${entry.cityName}, ${entry.countryName} | Shoturo`,
    metaDescription: `Explore ${entry.label} as a car photo location in ${entry.cityName}, ${entry.countryName}.`,
    heroDescription: editorialContext,
    overviewTitle: `Why ${entry.label} works for professional car photos`,
    overviewBody: [
      `${entry.description} in ${entry.cityName}.`,
      editorialContext,
      `This location currently branches into ${spotPages.length} deeper spot pages in the active roadmap.`,
    ],
    highlightItems: [
      `City: ${entry.cityName}, ${entry.stateName}`,
      `Primary scene group: ${entry.groupName}`,
      `Mapped spot count: ${spotPages.length}`,
    ],
    examplesTitle: `See the strongest ${entry.label} spot pages first`,
    examplesKicker: "Location proof",
    examples,
    internalLinksTitle: `More ${entry.cityName} pages related to ${entry.label}`,
    internalLinks: getNeighborhoodInternalLinks(entry),
    resourceLinksTitle: "References",
    resourceLinks: [],
    factsTitle: `${entry.label} location snapshot`,
    facts: buildLocationFacts(entry, cityFacts, spotPages.length),
    faqItems: getNeighborhoodFaqs(entry, cityFacts, spotPages.length),
    structuredData: [],
    spotCount: spotPages.length,
    lastUpdated: cityFacts?.lastUpdated ?? LOCATION_SEO_LAST_UPDATED,
    indexable: isDeepLocationPathIndexable(getLocationNeighborhoodHref(entry)),
  };

  page.structuredData = getNeighborhoodStructuredData(page);
  return attachLocationPageSeo(applyLocationProblemHero(page, "neighborhood"));
}

export function getLocationSeoSpotPage(
  countrySlug: string,
  citySlug: string,
  neighborhoodSlug: string,
  spotSlug: string
) {
  const entry = getPublicSpotPage(countrySlug, citySlug, neighborhoodSlug, spotSlug);
  if (!entry) return null;
  const cityFacts = getCityFacts(countrySlug, citySlug);
  const editorialContext = buildLocationEditorialContext(entry, cityFacts);

  const page: LocationSeoSpotPage = {
    slug: entry.slug,
    name: entry.label,
    countrySlug: entry.countrySlug,
    countryName: entry.countryName,
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    stateSlug: entry.stateSlug,
    stateName: entry.stateName,
    neighborhoodSlug: entry.neighborhoodSlug ?? "",
    neighborhoodName: entry.neighborhoodName ?? "Location",
    href: getLocationSpotHref(entry),
    title: `${entry.label} car photos in ${entry.cityName}, ${entry.stateName}`,
    metaTitle: `${entry.label} Car Photos in ${entry.cityName}, ${entry.countryName} | Shoturo`,
    metaDescription: `Explore ${entry.label} as a spot-level car photo backdrop in ${entry.cityName}, ${entry.countryName}.`,
    heroDescription: editorialContext,
    overviewTitle: `Why ${entry.label} works for professional car photos`,
    overviewBody: [
      `${entry.description} in ${entry.neighborhoodName}, ${entry.cityName}.`,
      editorialContext,
      "Shoturo treats this as place guidance, not as an exact-photo recreation requirement.",
    ],
    highlightItems: [
      `Neighborhood: ${entry.neighborhoodName}`,
      `City: ${entry.cityName}, ${entry.stateName}`,
      `Primary scene group: ${entry.groupName}`,
    ],
    examplesTitle: `See how ${entry.label} can shape the final listing image`,
    examplesKicker: "Spot proof",
    examples: (() => {
      const previewImage = getLocationPickerPreviewImage(entry);
      if (!previewImage) return [];
      return [
        {
          title: entry.label,
          description: entry.description,
          afterImage: previewImage,
          alt: `${entry.label} listing background in ${entry.cityName ?? entry.label}`,
        },
      ];
    })(),
    internalLinksTitle: `More ${entry.cityName} pages related to ${entry.label}`,
    internalLinks: getSpotInternalLinks(entry),
    resourceLinksTitle: "References",
    resourceLinks: [],
    factsTitle: `${entry.label} location snapshot`,
    facts: buildLocationFacts(entry, cityFacts),
    faqItems: getSpotFaqs(entry, cityFacts),
    structuredData: [],
    lastUpdated: cityFacts?.lastUpdated ?? LOCATION_SEO_LAST_UPDATED,
    indexable: isDeepLocationPathIndexable(getLocationSpotHref(entry)),
  };

  page.structuredData = getSpotStructuredData(page);
  return attachLocationPageSeo(applyLocationProblemHero(page, "spot"));
}

export function getLocationSeoLightingPages(countrySlug: string) {
  if (countrySlug !== "usa") return [];

  return (Object.entries(TOOL_LIGHTING_PAGE_CONFIG) as Array<
    [keyof typeof TOOL_LIGHTING_PAGE_CONFIG, (typeof TOOL_LIGHTING_PAGE_CONFIG)[keyof typeof TOOL_LIGHTING_PAGE_CONFIG]]
  >).map(([slug, config]) => {
    const toolOption = TURO_LIGHTING_OPTIONS.find((option) => option.id === config.toolLightingId);
    const label = toolOption?.label ?? slug;

    const page: LocationSeoLightingPage = {
      slug,
      toolLightingId: config.toolLightingId,
      countrySlug,
      countryName: getCountryLabel(countrySlug),
      href: `/lighting/${slug}`,
      title: `${label} lighting for professional car photos`,
      metaTitle: `${label} Lighting for Car Photos in ${getCountryLabel(countrySlug)} | Shoturo`,
      metaDescription: config.summary,
      heroDescription: config.heroDescription,
      overviewTitle: `When ${label.toLowerCase()} is the right choice`,
      overviewBody: [
        config.summary,
        `This guide uses the same lighting options currently available in Shoturo's tool flow, so the public page matches the real product.`,
        "Lighting pages are reusable across cities, which makes them a good fit for the shared USA/Canada location strategy.",
      ],
      highlightItems: [...config.bestFor],
      examplesTitle: `Locations that pair well with ${label.toLowerCase()}`,
      examplesKicker: "Lighting pairings",
      examples: getLightingExamples(countrySlug),
      internalLinksTitle: `Explore related ${label.toLowerCase()} pages`,
      internalLinks: [],
      resourceLinksTitle: "Official lighting references",
      resourceLinks: [BASE_TURO_LIGHTING_LINK],
      factsTitle: `${label} lighting snapshot`,
      facts: [
        {
          label: "Maps to tool preset",
          value: config.toolLightingId,
          detail: "This public guide matches a real Shoturo lighting option.",
        },
        {
          label: "Best fit",
          value: config.bestFor[0] ?? "Listing-ready lighting",
          detail: "Public guidance aligned to the product's automotive workflow.",
        },
      ],
      faqItems: [],
      structuredData: [],
      lastUpdated: LOCATION_SEO_LAST_UPDATED,
    };

    page.internalLinks = getLightingInternalLinks(countrySlug, page.slug);
    page.faqItems = getLightingFaqs(page);
    page.structuredData = getLightingStructuredData(page);
    return attachLocationPageSeo(applyLocationProblemHero(page, "lighting", label));
  });
}

export function getLocationSeoLightingPage(countrySlug: string, slug: string) {
  return getLocationSeoLightingPages(countrySlug).find((page) => page.slug === slug) ?? null;
}


export { getLocationLegacyRedirect } from "@/lib/seo/legacy-redirects";

export function getLocationSeoSitePaths() {
  return [
    ...getLocationSeoCountryPages().map((page) => page.href),
    ...getPublicCityPages()
      .map((page) => page.href)
      .filter((href) => isCityPathIndexable(href)),
  ];
}

export function getLocationSeoBuildSummary() {
  return getPublicLocationBuildSummary();
}
