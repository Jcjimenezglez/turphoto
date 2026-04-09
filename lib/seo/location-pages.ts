import {
  getFeaturedLocationsForCity,
  getLocationCatalogEntryBySlug,
  type LocationCatalogEntry,
  type LocationCity,
} from "@/lib/location-catalog";
import { TURO_LIGHTING_OPTIONS } from "@/lib/create-options";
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
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  citySlugs: string[];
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
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  neighborhoodCount: number;
  spotCount: number;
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
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
  spotCount: number;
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
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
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
  faqItems: SeoFaqItem[];
  structuredData: Record<string, unknown>[];
};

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

function getCountryIntro(countrySlug: string, cityCount: number, neighborhoodCount: number, spotCount: number) {
  const countryName = getCountryLabel(countrySlug);
  return `${countryName} now rolls up city hubs, neighborhood-style locations, and iconic spots inside one shared location system for Shoturo.`;
}

function getCountryExamples(countrySlug: string): SeoExample[] {
  return getPublicCityPages(countrySlug)
    .slice(0, 6)
    .map((city) => {
      const featured = getFeaturedLocationsForCity(city.slug, countrySlug)[0];
      const neighborhoodCount = getPublicNeighborhoodPages(countrySlug, city.slug).length;
      const spotCount = getPublicSpotPages(countrySlug, city.slug).length;

      return {
        title: city.name,
        description: `${neighborhoodCount} locations and ${spotCount} spots currently mapped for ${city.name}.`,
        href: getLocationCityHref(city),
        afterImage: featured?.previewImage ?? featured?.softReferenceImage,
        alt: `${city.name} car photo locations`,
      };
    });
}

function getCountryInternalLinks(countrySlug: string): SeoLink[] {
  const cityPages = getPublicCityPages(countrySlug).slice(0, 8);
  return cityPages.map((city) => ({
    href: getLocationCityHref(city),
    label: `${city.name} car photo locations`,
    description: `Browse the current ${city.name} city hub.`,
  }));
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

function buildLocationExample(entry: LocationCatalogEntry): SeoExample {
  return {
    title: entry.label,
    description: entry.description,
    afterImage: entry.previewImage ?? entry.softReferenceImage,
    alt: `${entry.label} car photo location`,
  };
}

function getSiblingCityLinks(countrySlug: string, currentCitySlug: string): SeoLink[] {
  return getPublicCityPages(countrySlug)
    .filter((city) => city.slug !== currentCitySlug)
    .slice(0, 8)
    .map((city) => ({
      href: getLocationCityHref(city),
      label: `${city.name} car photo locations`,
      description: `See the location hub for ${city.name}.`,
    }));
}

function getCityFaqs(city: LocationCity, neighborhoodCount: number, spotCount: number): SeoFaqItem[] {
  return [
    {
      question: `What makes ${city.name} useful for car photo backgrounds?`,
      answer: `${city.name} gives you a city-level starting point, then lets you branch into more specific areas and spots so the backdrop feels more intentional than a random replacement scene.`,
    },
    {
      question: `How many locations are mapped for ${city.name}?`,
      answer: `${city.name} currently has ${neighborhoodCount} location hubs and ${spotCount} deeper spots in the live roadmap.`,
    },
    {
      question: `Will more ${city.name} locations be added later?`,
      answer: `Yes. The new shared geo model is designed so Shoturo can grow each city over time without rebuilding the full route system every time a new location is added.`,
    },
  ];
}

function getCityStructuredData(city: LocationSeoCityPage) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: city.title,
      description: city.metaDescription,
      url: `${getSiteUrl()}${city.href}`,
    },
  ];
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

function getNeighborhoodFaqs(entry: LocationCatalogEntry, spotCount: number): SeoFaqItem[] {
  return [
    {
      question: `Why use ${entry.label} for car photos?`,
      answer: `${entry.label} gives you a location-level backdrop inside ${entry.cityName} that is more specific than a city hub but still flexible enough to keep the uploaded vehicle believable.`,
    },
    {
      question: `How many spot pages exist inside ${entry.label}?`,
      answer: `${entry.label} currently has ${spotCount} deeper spot entries in the active roadmap for ${entry.cityName}.`,
    },
    {
      question: `Is ${entry.label} tied to one exact composition?`,
      answer: `No. Shoturo treats ${entry.label} as a location reference, not a requirement to recreate one exact photograph. The goal is a believable listing-ready scene around the real vehicle.`,
    },
  ];
}

function getSpotFaqs(entry: LocationCatalogEntry): SeoFaqItem[] {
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
      question: `Can I still use this even if my original photo was taken somewhere else?`,
      answer: `Yes. The whole point of the location system is to adapt the uploaded car into a stronger, believable listing backdrop even when the original scene was weak.`,
    },
  ];
}

function getLightingExamples(countrySlug: string): SeoExample[] {
  return getPublicCityPages(countrySlug)
    .flatMap((city) => getFeaturedLocationsForCity(city.slug, countrySlug).slice(0, 2))
    .slice(0, 6)
    .map((entry) => ({
      title: entry.label,
      description: `${entry.label} in ${entry.cityName} can pair well with this lighting mode for listing-ready results.`,
      href:
        entry.kind === "spot" && entry.neighborhoodSlug
          ? getLocationSpotHref(entry)
          : entry.kind === "neighborhood"
            ? getLocationNeighborhoodHref(entry)
            : undefined,
      afterImage: entry.previewImage ?? entry.softReferenceImage,
      alt: `${entry.label} lighting example`,
    }));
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
      overviewBody: [
        summary,
        `${country.name} currently includes ${cityPages.length} city hubs, ${neighborhoodCount} location hubs, and ${spotCount} deeper spots in the public roadmap.`,
        "The goal is to support a country > city > location > spot structure without hard-coding the site around only one market.",
      ],
      highlightItems: [
        `${cityPages.length} city hubs currently enabled in the roadmap`,
        `${neighborhoodCount} location hubs across the active catalog`,
        `${spotCount} deeper spot pages available for future migration`,
      ],
      examplesTitle: `Start with the strongest ${country.name} city hubs`,
      examplesKicker: `${country.name} rollout`,
      examples: getCountryExamples(country.slug),
      internalLinksTitle: `Explore active ${country.name} cities`,
      internalLinks: getCountryInternalLinks(country.slug),
      resourceLinksTitle: `Official ${country.name} references`,
      resourceLinks: COUNTRY_REFERENCE_LINKS[country.slug] ?? [],
      faqItems: getCountryFaqs(country.slug),
      structuredData: [],
      citySlugs: cityPages.map((city) => city.slug),
    };

    page.structuredData = getCountryStructuredData(page);
    return page;
  });
}

export function getLocationSeoCountryPage(countrySlug: string) {
  return getLocationSeoCountryPages().find((page) => page.slug === countrySlug) ?? null;
}

export function getLocationSeoCityPages(countrySlug: string): LocationSeoCityPage[] {
  return getPublicCityPages(countrySlug).map((city) => {
    const neighborhoodCount = getPublicNeighborhoodPages(countrySlug, city.slug).length;
    const spotCount = getPublicSpotPages(countrySlug, city.slug).length;
    const featuredExamples = getFeaturedLocationsForCity(city.slug, countrySlug)
      .slice(0, 6)
      .map(buildLocationExample);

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
      metaDescription: `Browse Shoturo's ${city.name} city hub for location-ready car photo backgrounds in ${city.countryName}.`,
      summary: `${city.name} now lives inside the shared ${city.countryName} location system, so future location pages can expand without rebuilding the whole site around one city.`,
      heroDescription: `Start with ${city.name}'s city hub, then branch into more specific locations as the new shared geo system rolls out.`,
      overviewTitle: `Use ${city.name} as the hub before drilling into specific locations`,
      overviewBody: [
        `${city.name} is modeled as a city hub first, with deeper location and spot coverage attached beneath it over time.`,
        `The live roadmap currently exposes ${neighborhoodCount} location hubs and ${spotCount} spot-level entries for ${city.name}.`,
        "That gives Shoturo a cleaner migration path from city pages today to deeper location pages later without rebuilding the full route map every time.",
      ],
      highlightItems: [
        `${neighborhoodCount} mapped locations in the current roadmap`,
        `${spotCount} deeper spots ready for later page migration`,
        `${city.countryName} coverage built on the same shared geo model as the rest of the site`,
      ],
      examplesTitle: `Preview ${city.name}'s strongest mapped locations`,
      examplesKicker: `${city.name} examples`,
      examples: featuredExamples,
      internalLinksTitle: `Explore more active ${city.countryName} city hubs`,
      internalLinks: getSiblingCityLinks(countrySlug, city.slug),
      resourceLinksTitle: `Official ${city.name} references`,
      resourceLinks: [],
      faqItems: getCityFaqs(city, neighborhoodCount, spotCount),
      structuredData: [],
      neighborhoodCount,
      spotCount,
    };

    page.structuredData = getCityStructuredData(page);
    return page;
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
  const examples = spotPages.slice(0, 4).map((spot) => ({
    title: spot.label,
    description: spot.description,
    href: getLocationSpotHref(spot),
    afterImage: spot.previewImage ?? spot.softReferenceImage,
    alt: `${spot.label} car photo location`,
  }));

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
    heroDescription:
      entry.editorialContext ??
      `${entry.label} works as a location-level backdrop inside ${entry.cityName} for cleaner, more intentional car listing photos.`,
    overviewTitle: `Why ${entry.label} works for professional car photos`,
    overviewBody: [
      `${entry.description} in ${entry.cityName}.`,
      entry.editorialContext ??
        `Use ${entry.label} when you want a location identity stronger than a city hub but broader than one exact landmark.`,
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
    faqItems: getNeighborhoodFaqs(entry, spotPages.length),
    structuredData: [],
    spotCount: spotPages.length,
  };

  page.structuredData = getNeighborhoodStructuredData(page);
  return page;
}

export function getLocationSeoSpotPage(
  countrySlug: string,
  citySlug: string,
  neighborhoodSlug: string,
  spotSlug: string
) {
  const entry = getPublicSpotPage(countrySlug, citySlug, neighborhoodSlug, spotSlug);
  if (!entry) return null;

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
    heroDescription:
      entry.editorialContext ??
      `${entry.label} is a spot-level backdrop inside ${entry.neighborhoodName} for more specific, listing-ready car photos.`,
    overviewTitle: `Why ${entry.label} works for professional car photos`,
    overviewBody: [
      `${entry.description} in ${entry.neighborhoodName}, ${entry.cityName}.`,
      entry.editorialContext ??
        `Use ${entry.label} when you want a tighter landmark or street identity than the broader ${entry.neighborhoodName} location page.`,
      "Shoturo treats this as place guidance, not as an exact-photo recreation requirement.",
    ],
    highlightItems: [
      `Neighborhood: ${entry.neighborhoodName}`,
      `City: ${entry.cityName}, ${entry.stateName}`,
      `Primary scene group: ${entry.groupName}`,
    ],
    examplesTitle: `See how ${entry.label} can shape the final listing image`,
    examplesKicker: "Spot proof",
    examples: [
      {
        title: entry.label,
        description: entry.description,
        afterImage: entry.previewImage ?? entry.softReferenceImage,
        alt: `${entry.label} car photo location`,
      },
    ],
    internalLinksTitle: `More ${entry.cityName} pages related to ${entry.label}`,
    internalLinks: getSpotInternalLinks(entry),
    resourceLinksTitle: "References",
    resourceLinks: [],
    faqItems: getSpotFaqs(entry),
    structuredData: [],
  };

  page.structuredData = getSpotStructuredData(page);
  return page;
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
      faqItems: [],
      structuredData: [],
    };

    page.internalLinks = getLightingInternalLinks(countrySlug, page.slug);
    page.faqItems = getLightingFaqs(page);
    page.structuredData = getLightingStructuredData(page);
    return page;
  });
}

export function getLocationSeoLightingPage(countrySlug: string, slug: string) {
  return getLocationSeoLightingPages(countrySlug).find((page) => page.slug === slug) ?? null;
}

export function getLocationLegacyRedirect(countrySlug: string, citySlug: string, legacySlug: string) {
  const legacyEntry = getLocationCatalogEntryBySlug(citySlug, legacySlug, countrySlug);
  if (!legacyEntry) return null;
  if (legacyEntry.kind === "spot" && legacyEntry.neighborhoodSlug) {
    return getLocationSpotHref({
      countrySlug,
      citySlug,
      neighborhoodSlug: legacyEntry.neighborhoodSlug,
      slug: legacyEntry.slug,
    });
  }
  if (legacyEntry.kind === "neighborhood") {
    return getLocationNeighborhoodHref({
      countrySlug,
      citySlug,
      slug: legacyEntry.slug,
    });
  }
  return null;
}

export function getLocationSeoSitePaths() {
  return [
    ...getLocationSeoCountryPages().map((page) => page.href),
    ...getPublicCityPages().map((page) => page.href),
    ...getPublicNeighborhoodPages().map((page) => page.href),
    ...getPublicSpotPages().map((page) => page.href),
    ...getLocationSeoLightingPages("usa").map((page) => page.href),
  ];
}

export function getLocationSeoBuildSummary() {
  return getPublicLocationBuildSummary();
}
