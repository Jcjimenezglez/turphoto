import {
  KEEP_BACKGROUND_ID,
  KEEP_LIGHTING_ID,
  TURO_BACKGROUND_OPTIONS,
  TURO_LIGHTING_OPTIONS,
  type LocationPickerOption,
} from "@/lib/create-options";
import { HOME_GALLERY_IMAGES } from "@/lib/home-gallery-images";
import {
  getLastEditSelection,
  saveLastEditSelection,
  createDefaultLastEditMeta,
  peekPendingHomeStarterSelection,
  queuePendingHomeStarterSelection,
  type LastEditSelection,
} from "@/lib/last-edit-selection";
import {
  getLocationCatalogEntry,
  getLocationCityPriority,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";
import {
  buildColorBackgroundId,
  isColorBackgroundId,
  isTransparentBackgroundId,
  STUDIO_BLACK_LOCATION_ID,
  STUDIO_LOCATION_ID,
  STUDIO_PICKER_COLOR_SWATCHES,
  TRANSPARENT_BACKGROUND_ID,
} from "@/lib/background-modes";

export const HOME_STARTER_CAROUSEL_LIMIT = 10;

export type HomeStarterKind = "background" | "location" | "studio" | "lighting" | "example";

export type HomeStarterSectionId = "background" | "locations" | "studio" | "lighting" | "examples";

export type HomeStarterCard = {
  id: string;
  label: string;
  subtitle?: string;
  image: string;
  imageAlt: string;
  kind: HomeStarterKind;
  background?: string;
  lighting?: string;
};

export type HomeStarterGroup = {
  id: string;
  title: string;
  subtitle?: string;
  cards: HomeStarterCard[];
};

export type HomeStarterSection = {
  id: HomeStarterSectionId;
  title: string;
  href: string;
  cards: HomeStarterCard[];
  groups?: HomeStarterGroup[];
};

const STATE_ABBREVIATIONS: Record<string, string> = {
  Alberta: "AB",
  Arizona: "AZ",
  Florida: "FL",
  Indiana: "IN",
  Ontario: "ON",
  Quebec: "QC",
};

function cityHint(option: Pick<LocationPickerOption, "cityName" | "stateName">) {
  const abbrev = option.stateName ? STATE_ABBREVIATIONS[option.stateName] : null;
  const suffix = abbrev ?? option.stateName;
  return suffix ? `${option.cityName}, ${suffix}` : option.cityName ?? "";
}

function cityKey(option: Pick<LocationPickerOption, "countrySlug" | "citySlug">) {
  return `${option.countrySlug ?? "unknown"}:${option.citySlug ?? "unknown"}`;
}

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
  if (isTransparentBackgroundId(backgroundId)) {
    return {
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
    };
  }
  if (isColorBackgroundId(backgroundId)) {
    return {
      countrySlug: null,
      citySlug: null,
      groupSlug: "color",
      tagSlugs: ["color", backgroundId.slice("color:".length).toLowerCase()],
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

function sortLocationOptions(a: LocationPickerOption, b: LocationPickerOption) {
  return (
    Number(b.featured) - Number(a.featured) ||
    Number(b.iconic) - Number(a.iconic) ||
    a.label.localeCompare(b.label)
  );
}

function locationOptionToCard(option: LocationPickerOption): HomeStarterCard {
  return {
    id: option.id,
    label: option.label,
    subtitle: cityHint(option),
    image: option.previewImage!,
    imageAlt: `${option.label} listing background in ${cityHint(option)}`,
    kind: "location",
    background: option.id,
  };
}

function pickerLocationsWithPreviews() {
  return TURO_BACKGROUND_OPTIONS.filter(
    (option) => Boolean(option.previewImage) && option.id !== KEEP_BACKGROUND_ID
  );
}

function locationGroups(): HomeStarterGroup[] {
  const byCity = new Map<string, LocationPickerOption[]>();

  for (const option of pickerLocationsWithPreviews()) {
    const key = cityKey(option);
    const existing = byCity.get(key);
    if (existing) existing.push(option);
    else byCity.set(key, [option]);
  }

  return [...byCity.values()]
    .map((options) => {
      const representative = options[0]!;
      return {
        representative,
        options: [...options].sort(sortLocationOptions),
      };
    })
    .sort((a, b) => {
      const cityPriority =
        getLocationCityPriority(a.representative.countrySlug, a.representative.citySlug) -
        getLocationCityPriority(b.representative.countrySlug, b.representative.citySlug);
      return (
        cityPriority ||
        (a.representative.countryName ?? "").localeCompare(b.representative.countryName ?? "") ||
        (a.representative.cityName ?? "").localeCompare(b.representative.cityName ?? "")
      );
    })
    .map(({ representative, options }) => ({
      id: cityKey(representative),
      title: representative.cityName ?? "Locations",
      subtitle: [representative.stateName, representative.countryName].filter(Boolean).join(" · ") || undefined,
      cards: options.map(locationOptionToCard),
    }));
}

function locationCards(): HomeStarterCard[] {
  return locationGroups().flatMap((group) => group.cards);
}

function studioColorFile(label: string) {
  const files: Record<string, string> = {
    "Light gray": "/starters/studio-light-gray-g-class.webp",
    Gray: "/starters/studio-gray-cybertruck.webp",
    Navy: "/starters/studio-navy-mustang.webp",
    Forest: "/starters/studio-forest-hummer.webp",
    Plum: "/starters/studio-plum-range-rover.webp",
    Sand: "/starters/studio-sand-jeep.webp",
  };
  return files[label] ?? `/starters/studio-${label.toLowerCase().replaceAll(" ", "-")}.webp`;
}

const STUDIO_COLOR_ALTS: Record<string, string> = {
  "Light gray": "Mercedes-Benz G-Class on a light gray studio background",
  Gray: "Tesla Cybertruck on a gray studio background",
  Navy: "Ford Mustang GT on a navy studio background",
  Forest: "GMC Hummer EV on a forest studio background",
  Plum: "Range Rover Sport on a plum studio background",
  Sand: "Jeep Wrangler on a sand studio background",
};

function backgroundCards(): HomeStarterCard[] {
  return [
    {
      id: TRANSPARENT_BACKGROUND_ID,
      label: "Remove background",
      image: "/starters/remove-background-bmw.webp",
      imageAlt: "Green BMW M4 cut out on a transparent checkerboard background",
      kind: "background",
      background: TRANSPARENT_BACKGROUND_ID,
    },
    {
      id: KEEP_BACKGROUND_ID,
      label: "Same background",
      image: "/starters/studio-same-background.webp",
      imageAlt: "Chevrolet Silverado enhanced in the original waterfront scene",
      kind: "background",
      background: KEEP_BACKGROUND_ID,
    },
  ];
}

function studioCards(): HomeStarterCard[] {
  return [
    {
      id: STUDIO_LOCATION_ID,
      label: "White studio",
      image: "/starters/studio-white-porsche.webp",
      imageAlt: "Porsche 911 on a white studio background",
      kind: "studio",
      background: STUDIO_LOCATION_ID,
    },
    {
      id: STUDIO_BLACK_LOCATION_ID,
      label: "Black studio",
      image: "/starters/studio-black-thunderbird.webp",
      imageAlt: "Ford Thunderbird on a black studio background",
      kind: "studio",
      background: STUDIO_BLACK_LOCATION_ID,
    },
    ...STUDIO_PICKER_COLOR_SWATCHES.map((swatch) => ({
      id: buildColorBackgroundId(swatch.hex),
      label: swatch.label,
      image: studioColorFile(swatch.label),
      imageAlt: STUDIO_COLOR_ALTS[swatch.label] ?? `${swatch.label} studio background`,
      kind: "studio" as const,
      background: buildColorBackgroundId(swatch.hex),
    })),
  ];
}

const LIGHTING_IMAGES: Record<string, { image: string; alt: string }> = {
  keep_same: {
    image: "/starters/lighting-keep-same.webp",
    alt: "Tesla Model Y with the original lighting kept",
  },
  dawn: {
    image: "/starters/lighting-dawn-land-cruiser.webp",
    alt: "Toyota Land Cruiser with sunrise lighting",
  },
  daytime: {
    image: "/starters/lighting-daytime-civic.webp",
    alt: "Honda Civic Type R with daytime lighting",
  },
  sunset: {
    image: "/starters/lighting-sunset-corvette.webp",
    alt: "Chevrolet Corvette with sunset lighting",
  },
  golden_hour: {
    image: "/starters/lighting-golden-mclaren.webp",
    alt: "McLaren 720S with golden hour lighting",
  },
  night: {
    image: "/starters/lighting-night-white-bmw.webp",
    alt: "Pearl white BMW 8 Series Gran Coupe with night lighting and headlights on",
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
    imageAlt: `${exampleLabel(url)} edited car listing photo`,
    kind: "example",
  }));
}

const LOCATION_GROUPS = locationGroups();

export const HOME_STARTER_SECTIONS: HomeStarterSection[] = [
  { id: "background", title: "Background", href: "/studio", cards: backgroundCards() },
  {
    id: "locations",
    title: "Locations",
    href: "/locations",
    cards: locationCards(),
    groups: LOCATION_GROUPS,
  },
  { id: "studio", title: "Studio", href: "/studio", cards: studioCards() },
  { id: "lighting", title: "Lighting", href: "/lighting", cards: lightingCards() },
  { id: "examples", title: "Examples", href: "/examples", cards: exampleCards() },
];

export function getHomeStarterSection(id: HomeStarterSectionId): HomeStarterSection {
  return HOME_STARTER_SECTIONS.find((section) => section.id === id) ?? HOME_STARTER_SECTIONS[0]!;
}

function roundRobinCards(groups: HomeStarterGroup[], limit: number): HomeStarterCard[] {
  const cards: HomeStarterCard[] = [];
  let index = 0;
  while (cards.length < limit) {
    let added = false;
    for (const group of groups) {
      const card = group.cards[index];
      if (!card) continue;
      cards.push(card);
      added = true;
      if (cards.length >= limit) break;
    }
    if (!added) break;
    index += 1;
  }
  return cards;
}

export function getHomeStarterCarouselCards(section: HomeStarterSection): HomeStarterCard[] {
  if (section.groups && section.groups.length > 0) {
    return roundRobinCards(section.groups, HOME_STARTER_CAROUSEL_LIMIT);
  }
  return section.cards.slice(0, HOME_STARTER_CAROUSEL_LIMIT);
}

export function homeStarterSectionHasMore(section: HomeStarterSection): boolean {
  return section.cards.length > HOME_STARTER_CAROUSEL_LIMIT;
}

export function selectionFromHomeStarterCard(
  card: HomeStarterCard,
  last: LastEditSelection | null = getLastEditSelection()
): LastEditSelection {
  if (card.kind === "example") {
    return {
      background: KEEP_BACKGROUND_ID,
      lighting: KEEP_LIGHTING_ID,
      locationSelectionMeta: createDefaultLastEditMeta("manual"),
    };
  }
  const background = card.background ?? last?.background ?? KEEP_BACKGROUND_ID;
  const lighting = isTransparentBackgroundId(background)
    ? KEEP_LIGHTING_ID
    : card.lighting ?? last?.lighting ?? KEEP_LIGHTING_ID;
  const locationSelectionMeta =
    card.background != null
      ? locationMeta(card.background)
      : last?.locationSelectionMeta ?? createDefaultLastEditMeta("manual");
  return { background, lighting, locationSelectionMeta };
}

export function rememberHomeStarterSelection(card: HomeStarterCard) {
  const last = peekPendingHomeStarterSelection() ?? getLastEditSelection();
  const next = selectionFromHomeStarterCard(card, last);
  saveLastEditSelection(next);
  queuePendingHomeStarterSelection(next);
}
