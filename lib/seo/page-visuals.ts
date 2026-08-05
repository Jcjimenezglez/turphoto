import type { SeoExample } from "@/lib/seo/marketing-pages";

type BeforeAfterPair = {
  before: string;
  after: string;
  alt: string;
};

/** Scene-replacement afters (listing environments). */
const PAIRS: Record<string, BeforeAfterPair> = {
  cybertruck: {
    before: "/seo-proof/cybertruck-before.webp",
    after: "/seo-proof/cybertruck-after.webp",
    alt: "Car listing photo before and after scene cleanup on a Cybertruck",
  },
  silverado: {
    before: "/seo-proof/silverado-before.webp",
    after: "/seo-proof/silverado-after.webp",
    alt: "Car listing photo before and after scene cleanup on a Silverado",
  },
  classic: {
    before: "/seo-proof/classic-before.webp",
    after: "/seo-proof/classic-after.webp",
    alt: "Car listing photo before and after scene cleanup on a classic car",
  },
  sedanMiami: {
    before: "/seo-proof/sedan-miami-before.webp",
    after: "/seo-proof/sedan-miami-after.webp",
    alt: "Car listing photo before and after scene cleanup on a Model Y",
  },
};

/**
 * True background-remover / white-studio afters (PhotoRoom-style cutouts).
 * Same befores as PAIRS; after is pure white studio.
 */
const STUDIO_PAIRS: Record<string, BeforeAfterPair> = {
  cybertruck: {
    before: "/seo-proof/cybertruck-before.webp",
    after: "/seo-proof/cybertruck-studio-white.webp",
    alt: "Background remover: Cybertruck isolated on a white studio background",
  },
  silverado: {
    before: "/seo-proof/silverado-before.webp",
    after: "/seo-proof/silverado-studio-white.webp",
    alt: "Background remover: Silverado isolated on a white studio background",
  },
  classic: {
    before: "/seo-proof/classic-before.webp",
    after: "/seo-proof/classic-studio-white.webp",
    alt: "Background remover: classic car isolated on a white studio background",
  },
  sedanMiami: {
    before: "/seo-proof/sedan-miami-before.webp",
    after: "/seo-proof/sedan-miami-studio-white.webp",
    alt: "Background remover: Model Y isolated on a white studio background",
  },
};

const TOOL_EXAMPLE_ASSIGNMENTS: Record<
  string,
  { pair: keyof typeof PAIRS; title: string; description: string; studio?: boolean }[]
> = {
  "background-remover": [
    {
      pair: "cybertruck",
      studio: true,
      title: "Background remover: driveway to white studio",
      description:
        "Remove a wet driveway and fence so the same real Cybertruck sits on a clean white studio background.",
    },
    {
      pair: "silverado",
      studio: true,
      title: "Background remover: cluttered lot to white studio",
      description:
        "Cut the overgrown lot and lake clutter behind a Silverado—isolate the truck on white for a classified-ready hero.",
    },
    {
      pair: "classic",
      studio: true,
      title: "Background remover: bushes to white studio",
      description:
        "Isolate a classic car from dense foliage and export a white-background cutout for marketplace thumbnails.",
    },
    {
      pair: "sedanMiami",
      studio: true,
      title: "Background remover: waterfront to white studio",
      description:
        "Remove distracting waterfront and lot elements from a Model Y and place it on a pure white studio background.",
    },
  ],
  "photo-enhancer": [
    {
      pair: "silverado",
      title: "Flat lot light to readable hero",
      description: "Lift underexposed lot shots so paint and trim read clearly in Turo search thumbnails.",
    },
    {
      pair: "classic",
      title: "Harsh midday to balanced exposure",
      description: "Even out blown highlights on hoods and windshields without losing the real vehicle.",
    },
  ],
  "change-background-color": [
    {
      pair: "cybertruck",
      title: "Driveway clutter to deliberate palette",
      description: "Swap weak driveway colors for a consistent gallery tone across exterior angles.",
    },
    {
      pair: "sedanMiami",
      title: "Miami lot to cleaner scene",
      description: "Replace busy lot backgrounds with a scene that matches your fleet branding.",
    },
  ],
  "white-background": [
    {
      pair: "cybertruck",
      studio: true,
      title: "Classified hero on white",
      description: "Place the real vehicle on a clean white studio background for marketplace and classified thumbnails.",
    },
    {
      pair: "silverado",
      studio: true,
      title: "Pickup cutout on white",
      description: "Isolate a Silverado from a busy lot for a clean white-background listing hero.",
    },
  ],
  "virtual-car-photo-studio": [
    {
      pair: "classic",
      title: "Casual capture to studio-style gallery",
      description: "Unify backgrounds across angles so the listing feels like one deliberate shoot.",
    },
    {
      pair: "sedanMiami",
      title: "Location-style scene replacement",
      description: "Keep the real car while upgrading to a premium listing environment.",
    },
  ],
  "batch-mode": [
    {
      pair: "silverado",
      title: "Fleet refresh in one session",
      description: "Apply the same background and light direction across multiple listing angles.",
    },
  ],
};

const HUB_EXAMPLES: Record<string, keyof typeof PAIRS> = {
  "/batch": "silverado",
  "/background-library": "sedanMiami",
  "/glossary": "classic",
  "/tools": "cybertruck",
};

function resolvePair(
  assignment: { pair: keyof typeof PAIRS; studio?: boolean }
): BeforeAfterPair {
  if (assignment.studio) return STUDIO_PAIRS[assignment.pair]!;
  return PAIRS[assignment.pair]!;
}

function buildExample(assignment: {
  pair: keyof typeof PAIRS;
  title: string;
  description: string;
  studio?: boolean;
}): SeoExample {
  const pair = resolvePair(assignment);
  return {
    title: assignment.title,
    description: assignment.description,
    beforeImage: pair.before,
    afterImage: pair.after,
    alt: pair.alt,
  };
}

export function getToolExamples(slug: string): SeoExample[] | undefined {
  const assignments = TOOL_EXAMPLE_ASSIGNMENTS[slug];
  if (!assignments?.length) return undefined;
  return assignments.map(buildExample);
}

export function getHubExamples(path: string): SeoExample[] | undefined {
  const pairKey = HUB_EXAMPLES[path];
  if (!pairKey) return undefined;
  const pair = PAIRS[pairKey];
  return [
    {
      title: "Listing-ready presentation",
      description: "Same real vehicle, cleaner background and lighting for search thumbnails.",
      beforeImage: pair.before,
      afterImage: pair.after,
      alt: pair.alt,
    },
  ];
}
