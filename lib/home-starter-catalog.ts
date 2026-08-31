import {
  KEEP_BACKGROUND_ID,
  KEEP_LIGHTING_ID,
  TURO_BACKGROUND_OPTIONS,
  TURO_LIGHTING_OPTIONS,
} from "@/lib/create-options";
import { HOME_GALLERY_IMAGES } from "@/lib/home-gallery-images";
import {
  getLastEditSelection,
  saveLastEditSelection,
  createDefaultLastEditMeta,
  type LastEditSelection,
} from "@/lib/last-edit-selection";
import {
  getLocationCatalogEntry,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";

export const HOME_STARTER_CAROUSEL_LIMIT = 10;

export type HomeStarterKind = "location" | "studio" | "lighting" | "example";

export type HomeStarterSectionId = "locations" | "studio" | "lighting" | "examples";

export type HomeStarterCard = {
  id: string;
  label: string;
  image: string;
  imageAlt: string;
  kind: HomeStarterKind;
  background?: string;
  lighting?: string;
};

export type HomeStarterSection = {
  id: HomeStarterSectionId;
  title: string;
  href: string;
  cards: HomeStarterCard[];
};

function locationMeta(backgroundId: string): LocationSelectionMeta {
  if (backgroundId === KEEP_BACKGROUND_ID) {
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
  const entry = getLocationCatalogEntry(backgroundId);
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

function rankLocationOptions() {
  return [...TURO_BACKGROUND_OPTIONS]
    .filter((option) => Boolean(option.previewImage) && option.id !== KEEP_BACKGROUND_ID)
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
      if (Boolean(a.iconic) !== Boolean(b.iconic)) return a.iconic ? -1 : 1;
      return a.label.localeCompare(b.label);
    });
}

function locationCards(): HomeStarterCard[] {
  return rankLocationOptions().map((option) => ({
    id: option.id,
    label: option.label,
    image: option.previewImage!,
    imageAlt: `${option.label} listing background`,
    kind: "location",
    background: option.id,
  }));
}

function studioCards(): HomeStarterCard[] {
  return [
    {
      id: KEEP_BACKGROUND_ID,
      label: "In place",
      image: "/seo-proof/sedan-miami-enhanced.webp",
      imageAlt: "Car photo enhanced in the original location",
      kind: "studio",
      background: KEEP_BACKGROUND_ID,
    },
    {
      id: "studio",
      label: "White studio",
      image: "/seo-proof/cybertruck-studio-white.webp",
      imageAlt: "Car on a white studio background",
      kind: "studio",
      background: "studio",
    },
    {
      id: "studio_black",
      label: "Black studio",
      image: "/seo-proof/cybertruck-studio-black.webp",
      imageAlt: "Car on a black studio background",
      kind: "studio",
      background: "studio_black",
    },
  ];
}

const LIGHTING_IMAGES: Record<string, { image: string; alt: string }> = {
  keep_same: {
    image: "/seo-proof/sedan-miami-enhanced.webp",
    alt: "Car photo with the original lighting kept",
  },
  dawn: {
    image: "/seo-proof/classic-beautified.webp",
    alt: "Car photo with sunrise lighting",
  },
  daytime: {
    image: "/seo-proof/sedan-miami-after.webp",
    alt: "Car photo with daytime lighting",
  },
  sunset: {
    image: "/seo-proof/classic-after.webp",
    alt: "Car photo with sunset lighting",
  },
  golden_hour: {
    image: "/seo-proof/silverado-after.webp",
    alt: "Car photo with golden hour lighting",
  },
  night: {
    image: "/seo-proof/cybertruck-studio-black.webp",
    alt: "Car photo with night lighting",
  },
};

function lightingCards(): HomeStarterCard[] {
  return TURO_LIGHTING_OPTIONS.map((option) => {
    const visual = LIGHTING_IMAGES[option.id] ?? LIGHTING_IMAGES.keep_same!;
    return {
      id: option.id,
      label: option.label,
      image: visual.image,
      imageAlt: visual.alt,
      kind: "lighting" as const,
      lighting: option.id,
    };
  });
}

function exampleLabel(url: string): string {
  if (url.includes("front_3_4")) return "Front 3/4";
  if (url.includes("rear_3_4")) return "Rear 3/4";
  if (url.includes("ju_front")) return "Front";
  return "Example";
}

function exampleCards(): HomeStarterCard[] {
  return HOME_GALLERY_IMAGES.map((url, index) => ({
    id: `example-${index}`,
    label: exampleLabel(url),
    image: url,
    imageAlt: "Edited car listing example",
    kind: "example",
  }));
}

export const HOME_STARTER_SECTIONS: HomeStarterSection[] = [
  { id: "locations", title: "Locations", href: "/locations", cards: locationCards() },
  { id: "studio", title: "Studio", href: "/studio", cards: studioCards() },
  { id: "lighting", title: "Studio Lighting", href: "/lighting", cards: lightingCards() },
  { id: "examples", title: "Examples", href: "/examples", cards: exampleCards() },
];

export function getHomeStarterSection(id: HomeStarterSectionId): HomeStarterSection {
  return HOME_STARTER_SECTIONS.find((section) => section.id === id) ?? HOME_STARTER_SECTIONS[0]!;
}

export function getHomeStarterCarouselCards(section: HomeStarterSection): HomeStarterCard[] {
  return section.cards.slice(0, HOME_STARTER_CAROUSEL_LIMIT);
}

export function homeStarterSectionHasMore(section: HomeStarterSection): boolean {
  return section.cards.length > HOME_STARTER_CAROUSEL_LIMIT;
}

export function rememberHomeStarterSelection(card: HomeStarterCard) {
  if (card.kind === "example") return;

  const last = getLastEditSelection();
  const lighting = card.lighting ?? last?.lighting ?? KEEP_LIGHTING_ID;
  const background = card.background ?? last?.background ?? KEEP_BACKGROUND_ID;
  const locationSelectionMeta =
    card.background != null
      ? locationMeta(card.background)
      : last?.locationSelectionMeta ?? createDefaultLastEditMeta("manual");

  const next: LastEditSelection = {
    background,
    lighting,
    locationSelectionMeta,
  };
  saveLastEditSelection(next);
}
