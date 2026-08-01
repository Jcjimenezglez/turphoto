import type {
  MarketingSeoPage,
  MarketingStep,
  SeoExample,
  SeoFaqItem,
  SeoLink,
} from "@/lib/seo/marketing-pages";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import {
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";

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

const DEFAULT_EXAMPLES: SeoExample[] = [
  {
    title: "Driveway to listing-ready",
    description:
      "Swap a distracting original scene for one that makes the car look deliberate and easier to trust in search.",
    beforeImage: "/seo-proof/cybertruck-before.webp",
    afterImage: "/seo-proof/cybertruck-after.webp",
    alt: "Before and after listing photo with improved background",
  },
  {
    title: "Lot clutter to cleaner scene",
    description:
      "Replace busy trees and harsh shadows with a clearer sky so the vehicle reads in Marketplace thumbnails.",
    beforeImage: "/seo-proof/silverado-before.webp",
    afterImage: "/seo-proof/silverado-after.webp",
    alt: "Pickup truck listing photo before and after cleanup",
  },
  {
    title: "Flat light to clearer hero",
    description:
      "Improve lighting and presentation so the same real car feels more professional without a reshoot.",
    beforeImage: "/seo-proof/classic-before.webp",
    afterImage: "/seo-proof/classic-after.webp",
    alt: "Classic car listing photo with improved presentation",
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
  {
    href: "/compare/shoturo-vs-photoroom",
    label: "Shoturo vs PhotoRoom",
    description: "Compare listing-focused edits with general product-photo tools.",
  },
];

function defaultFaqs(label: string): SeoFaqItem[] {
  return [
    {
      question: `How does Shoturo handle ${label} for car listing photos?`,
      answer:
        "Shoturo starts from a real vehicle upload—not a synthetic car. You improve background, lighting, and presentation in one workflow, then export a listing-ready image for Turo, marketplaces, or private sales.",
    },
    {
      question: "Can I try Shoturo before buying credits?",
      answer:
        "Yes. Sign up for 1 free photo on signup, then choose a plan from $29.99 with photo credits when you need more gallery edits.",
    },
    {
      question: "Who is this workflow best for?",
      answer:
        "Turo hosts, private sellers, marketplace posters, and smaller inventory teams who need cleaner listing photos without scheduling another shoot.",
    },
    {
      question: "Does this replace a professional photographer?",
      answer:
        "It helps when you already have a usable photo but the scene or light hurts trust. If the hero is clipped, blurry, or missing angles, fix capture first—Shoturo improves presentation, not missing shots.",
    },
  ];
}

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

export function buildProgrammaticMarketingPage(
  input: ProgrammaticMarketingPageInput
): MarketingSeoPage {
  const label = input.structuredDataName ?? input.title;
  const steps = input.stepItems ?? DEFAULT_STEPS;

  return {
    slug: input.slug,
    path: input.path,
    kicker: input.kicker ?? kickerForKind(input.kind),
    title: input.title,
    description: input.description,
    metaTitle: input.metaTitle,
    metaDescription: input.metaDescription,
    primaryKeyword: input.primaryKeyword,
    overviewTitle: input.overviewTitle,
    overviewBody: input.overviewBody,
    highlightItems: input.highlightItems ?? [
      "Built for real vehicle listing photos",
      "Background and lighting improvements in one flow",
      "Useful for Turo hosts, marketplaces, and private sellers",
      "Try 1 photo free; then plans from $29.99 with photo credits",
    ],
    examplesKicker: input.examplesKicker ?? "Examples",
    examplesTitle: input.examplesTitle ?? "What better listing photos look like",
    examples: input.examples ?? DEFAULT_EXAMPLES,
    internalLinksTitle: input.internalLinksTitle ?? "Related pages",
    internalLinks: input.internalLinks ?? DEFAULT_INTERNAL_LINKS,
    faqItems: input.faqItems ?? defaultFaqs(label.toLowerCase()),
    structuredData: [
      buildSoftwareApplicationSchema({ name: `Shoturo ${label}`, path: input.path }),
      buildHowToSchema(input.path, steps),
    ],
    stepItems: steps,
    lastUpdated: input.lastUpdated ?? MARKETING_SEO_LAST_UPDATED,
    indexable: input.indexable,
  };
}

export function getDefaultProgrammaticSteps() {
  return DEFAULT_STEPS;
}
