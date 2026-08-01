import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { getIndexableCityPaths } from "@/lib/seo/city-index-policy";
import { PHOTOROOM_MIRROR_INVENTORY } from "@/lib/seo/photoroom-mirror-inventory";
import { buildProgrammaticMarketingPage } from "@/lib/seo/programmatic-marketing-page";
import { getHubExamples } from "@/lib/seo/page-visuals";

const BACKGROUND_TYPE_COPY: Record<
  string,
  { label: string; scene: string; bestFor: string }
> = {
  "white-backgrounds": {
    label: "White backgrounds",
    scene: "Clean white studio-style scenes that keep focus on paint and body lines.",
    bestFor: "Classified heroes, marketplace thumbnails, and minimal gallery sets.",
  },
  "black-backgrounds": {
    label: "Black backgrounds",
    scene: "Dark premium frames that make light-colored vehicles pop in search grids.",
    bestFor: "Luxury listings, sports cars, and high-contrast hero shots.",
  },
  "studio-backgrounds": {
    label: "Studio backgrounds",
    scene: "Controlled indoor-style environments with even light and neutral floors.",
    bestFor: "Dealership-style consistency across inventory angles.",
  },
  "sunset-backgrounds": {
    label: "Sunset backgrounds",
    scene: "Warm golden-hour skies that add mood without hiding vehicle detail.",
    bestFor: "Turo lifestyle listings and social-ready gallery extras.",
  },
  "urban-backgrounds": {
    label: "Urban backgrounds",
    scene: "City streets, bridges, and skyline cues that feel local and premium.",
    bestFor: "Metro Turo hosts who want location personality in heroes.",
  },
  "beach-backgrounds": {
    label: "Beach backgrounds",
    scene: "Coastal skies and open horizons—popular in Miami, San Diego, and Tampa markets.",
    bestFor: "Vacation-market Turo listings and convertible heroes.",
  },
  "golden-hour": {
    label: "Golden hour backgrounds",
    scene: "Soft directional light with warm tones that flatter most paint colors.",
    bestFor: "Replacing harsh midday lot shots with a more inviting hero.",
  },
  "dealership-lot": {
    label: "Dealership lot backgrounds",
    scene: "Organized lot-style scenes that signal inventory professionalism.",
    bestFor: "Indie lots and side-hustle fleets standardizing exterior shots.",
  },
  "suburban-driveway": {
    label: "Suburban driveway backgrounds",
    scene: "Residential driveways cleaned up—familiar context without clutter.",
    bestFor: "Private-sale listings where buyers expect a believable home setting.",
  },
  "concrete-backgrounds": {
    label: "Concrete backgrounds",
    scene: "Neutral concrete pads and garage floors with minimal distraction.",
    bestFor: "SUVs, trucks, and work vehicles where rugged context fits.",
  },
  "grey-backgrounds": {
    label: "Grey backgrounds",
    scene: "Neutral grey tones that balance white and black extremes.",
    bestFor: "Mixed fleets where one palette must work across paint colors.",
  },
  "overcast-backgrounds": {
    label: "Overcast backgrounds",
    scene: "Soft cloudy skies that reduce harsh shadows on glossy paint.",
    bestFor: "Fixing midday glare on lot photos without a reshoot.",
  },
  "night-backgrounds": {
    label: "Night backgrounds",
    scene: "Evening city or garage scenes with controlled light on the vehicle.",
    bestFor: "Sport sedans and EVs when a dramatic hero helps stand out.",
  },
  "minimalist-backgrounds": {
    label: "Minimalist backgrounds",
    scene: "Simple gradients and clean horizons with almost no visual noise.",
    bestFor: "Gallery consistency when every angle must match.",
  },
};

function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function cityLinksForBackgroundLibrary(): { href: string; label: string; description: string }[] {
  return getIndexableCityPaths().slice(0, 12).map((href) => {
    const parts = href.split("/").filter(Boolean);
    const city = parts[1] ?? "city";
    const country = parts[0] === "canada" ? "Canada" : "USA";
    const label = `${city.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} listing photos`;
    return {
      href,
      label,
      description: `${country} market—local background inspiration for Turo and marketplace listings.`,
    };
  });
}

function buildBackgroundTypePage(slug: string): MarketingSeoPage {
  const entry = BACKGROUND_TYPE_COPY[slug] ?? {
    label: titleCaseSlug(slug),
    scene: `Listing-ready ${titleCaseSlug(slug).toLowerCase()} for car photos.`,
    bestFor: "Turo hosts and sellers who need consistent gallery presentation.",
  };

  return buildProgrammaticMarketingPage({
    slug,
    path: `/background-library/${slug}`,
    kind: "background-library",
    pageArchetype: "background-type",
    title: `${entry.label} for car listing photos`,
    description: `${entry.scene} Apply ${entry.label.toLowerCase()} to real vehicle uploads for Turo and marketplace galleries.`,
    metaTitle: `${entry.label} for Car Listings | Shoturo`,
    metaDescription: `${entry.scene} ${entry.bestFor} Try 1 photo free, then plans from $29.99 with photo credits.`,
    primaryKeyword: `${entry.label.toLowerCase()} car listing photos`,
    overviewTitle: entry.label,
    overviewBody: [
      entry.scene,
      entry.bestFor,
      "Shoturo applies background directions to real uploads—keep the vehicle believable while upgrading the scene for search thumbnails.",
    ],
    internalLinks: [
      { href: "/background-library", label: "Background library hub", description: "Browse all listing background types." },
      { href: "/tools/background-remover", label: "Background remover", description: "Replace weak scenes with library backgrounds." },
      { href: "/tools/customize-background", label: "Customize background", description: "Fine-tune scenes for your gallery." },
      ...cityLinksForBackgroundLibrary().slice(0, 4),
    ],
    includeExamples: false,
    includeSteps: false,
    structuredDataName: entry.label,
  });
}

export const BACKGROUND_LIBRARY_TYPE_PAGES: MarketingSeoPage[] =
  PHOTOROOM_MIRROR_INVENTORY.backgroundLibrary.map(buildBackgroundTypePage);

export const BACKGROUND_LIBRARY_HUB_PAGE: MarketingSeoPage = buildProgrammaticMarketingPage({
  slug: "background-library",
  path: "/background-library",
  kind: "background-library",
  pageArchetype: "background-hub",
  title: "Car listing background library",
  description:
    "White, black, studio, urban, beach, and minimalist backgrounds for real vehicle uploads—built for Turo heroes and marketplace galleries.",
  metaTitle: "Car Listing Background Library | Shoturo",
  metaDescription:
    "Browse car listing backgrounds: white, studio, urban, beach, golden hour, and more. Apply to real uploads. Try 1 photo free, then plans from $29.99.",
  primaryKeyword: "background library car photos",
  overviewTitle: "Listing backgrounds that keep the real vehicle in frame",
  overviewBody: [
    "The right background makes a hero thumbnail trustworthy—wrong scenes make good cars look rushed in search.",
    "Shoturo's background library maps common listing scenes to car-specific workflows: replace weak driveways and lots without floating composites.",
    "Browse types below, or explore city guides for local background inspiration in top Turo markets.",
  ],
  examples: getHubExamples("/background-library"),
  examplesTitle: "Background upgrade on a real upload",
  includeSteps: false,
  internalLinks: [
    ...BACKGROUND_LIBRARY_TYPE_PAGES.map((page) => ({
      href: page.path,
      label: page.title.replace(" for car listing photos", ""),
      description: page.description.slice(0, 100),
    })),
    ...cityLinksForBackgroundLibrary(),
  ],
  structuredDataName: "Background library",
});

export function getBackgroundLibraryPages() {
  return [BACKGROUND_LIBRARY_HUB_PAGE, ...BACKGROUND_LIBRARY_TYPE_PAGES];
}

export function getBackgroundLibraryPageBySlug(slug: string) {
  if (slug === "background-library") return BACKGROUND_LIBRARY_HUB_PAGE;
  return BACKGROUND_LIBRARY_TYPE_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getBackgroundLibrarySlugs() {
  return BACKGROUND_LIBRARY_TYPE_PAGES.map((page) => page.slug);
}

export function getBackgroundLibrarySitePaths() {
  return getBackgroundLibraryPages().map((page) => page.path);
}
