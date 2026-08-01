import type {
  MarketingSeoPage,
  MarketingStep,
  SeoExample,
  SeoFaqItem,
  SeoLink,
} from "@/lib/seo/marketing-pages";
import type { PageArchetype } from "@/lib/seo/page-archetypes";
import {
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";

const PROGRAMMATIC_LAST_UPDATED = "2026-08-01";

export type ProgrammaticPageKind =
  | "tool"
  | "glossary"
  | "batch"
  | "background-library"
  | "customer-story"
  | "tool-category";

export type ProgrammaticMarketingPageInput = {
  slug: string;
  path: string;
  kind: ProgrammaticPageKind;
  pageArchetype?: PageArchetype;
  kicker?: string;
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword?: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems?: string[];
  examplesKicker?: string;
  examplesTitle?: string;
  examples?: SeoExample[];
  internalLinksTitle?: string;
  internalLinks?: SeoLink[];
  faqItems?: SeoFaqItem[];
  stepItems?: MarketingStep[];
  structuredDataName?: string;
  lastUpdated?: string;
  indexable?: boolean;
  outcomeBlocks?: { title: string; body: string }[];
  /** When false, omit examples even if archetype allows them */
  includeExamples?: boolean;
  /** When false, omit steps even if archetype allows them */
  includeSteps?: boolean;
};

const DEFAULT_STEPS: MarketingStep[] = [
  {
    title: "Upload",
    description:
      "Start with a real car photo from your phone or camera—the same vehicle buyers will see.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a real car listing photo to Shoturo",
  },
  {
    title: "Change background",
    description:
      "Replace a weak driveway, lot, or street scene—or clean it up—while keeping the vehicle believable.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a background for a listing photo",
  },
  {
    title: "Improve lighting",
    description:
      "Brighten flat light and even out exposure so the car looks clearer and more professional in thumbnails.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Adjust lighting for a car listing photo",
  },
  {
    title: "Download",
    description: "Export a listing-ready image for Turo, Marketplace, or a private-sale post.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Download an improved listing photo",
  },
];

const DEFAULT_INTERNAL_LINKS: SeoLink[] = [
  {
    href: "/tools/background-remover",
    label: "Car background remover",
    description: "Isolate the vehicle and replace weak listing scenes.",
  },
  {
    href: "/platforms/turo",
    label: "Turo listing photos",
    description: "See how cleaner photos help hero shots in Turo search.",
  },
  {
    href: "/pricing",
    label: "Pricing",
    description: "Try 1 photo free; then plans from $29.99 with photo credits.",
  },
  {
    href: "/use-cases/sell-car-online",
    label: "Sell a car online",
    description: "Listing workflow for private sellers and marketplaces.",
  },
];

function kickerForKind(kind: ProgrammaticPageKind): string {
  switch (kind) {
    case "tool":
      return "Tool";
    case "glossary":
      return "Glossary";
    case "batch":
      return "Batch editing";
    case "background-library":
      return "Background library";
    case "customer-story":
      return "Customer story";
    case "tool-category":
      return "Tool category";
  }
}

function archetypeForKind(kind: ProgrammaticPageKind, slug: string): PageArchetype {
  switch (kind) {
    case "glossary":
      return slug === "glossary" ? "glossary-hub" : "glossary-term";
    case "batch":
      return slug === "batch" ? "batch-hub" : "batch-workflow";
    case "background-library":
      return slug === "background-library" ? "background-hub" : "background-type";
    case "customer-story":
      return slug === "customer-stories" ? "customer-stories-hub" : "customer-story";
    case "tool-category":
      return "tool-category";
    case "tool":
      return "tool-lean";
  }
}

export function buildProgrammaticMarketingPage(
  input: ProgrammaticMarketingPageInput
): MarketingSeoPage {
  const label = input.structuredDataName ?? input.title;
  const pageArchetype = input.pageArchetype ?? archetypeForKind(input.kind, input.slug);
  const steps = input.includeSteps === false ? [] : (input.stepItems ?? []);

  return {
    slug: input.slug,
    path: input.path,
    pageArchetype,
    kicker: input.kicker ?? kickerForKind(input.kind),
    title: input.title,
    description: input.description,
    metaTitle: input.metaTitle,
    metaDescription: input.metaDescription,
    primaryKeyword: input.primaryKeyword,
    overviewTitle: input.overviewTitle,
    overviewBody: input.overviewBody,
    highlightItems: input.highlightItems ?? [],
    examplesKicker: input.examplesKicker,
    examplesTitle: input.examplesTitle ?? "",
    examples: input.includeExamples === false ? [] : (input.examples ?? []),
    internalLinksTitle: input.internalLinksTitle ?? "Related pages",
    internalLinks: input.internalLinks ?? DEFAULT_INTERNAL_LINKS,
    faqItems: input.faqItems ?? [],
    structuredData:
      steps.length > 0
        ? [
            buildSoftwareApplicationSchema({ name: `Shoturo ${label}`, path: input.path }),
            buildHowToSchema(input.path, steps),
          ]
        : [buildSoftwareApplicationSchema({ name: `Shoturo ${label}`, path: input.path })],
    stepItems: steps,
    outcomeBlocks: input.outcomeBlocks,
    lastUpdated: input.lastUpdated ?? PROGRAMMATIC_LAST_UPDATED,
    indexable: input.indexable,
  };
}

export function getDefaultProgrammaticSteps() {
  return DEFAULT_STEPS;
}
