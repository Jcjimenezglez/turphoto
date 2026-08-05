import type { SeoExample } from "@/lib/seo/marketing-pages";

type BeforeAfterPair = {
  before: string;
  after: string;
  alt: string;
};

const PAIRS: Record<string, BeforeAfterPair> = {
  cybertruck: {
    before: "/seo-proof/cybertruck-before.webp",
    after: "/seo-proof/cybertruck-after.webp",
    alt: "Background remover before and after on a Cybertruck listing photo",
  },
  silverado: {
    before: "/seo-proof/silverado-before.webp",
    after: "/seo-proof/silverado-after.webp",
    alt: "Background remover before and after on a Silverado listing photo",
  },
  classic: {
    before: "/seo-proof/classic-before.webp",
    after: "/seo-proof/classic-after.webp",
    alt: "Background remover before and after on a classic car listing photo",
  },
  sedanMiami: {
    before: "/seo-proof/sedan-miami-before.webp",
    after: "/seo-proof/sedan-miami-after.webp",
    alt: "Background remover before and after on a Miami sedan listing photo",
  },
};

const TOOL_EXAMPLE_ASSIGNMENTS: Record<
  string,
  { pair: keyof typeof PAIRS; title: string; description: string }[]
> = {
  "background-remover": [
    {
      pair: "cybertruck",
      title: "Background remover: driveway to listing scene",
      description:
        "Remove a wet driveway and fence, then place the same real Cybertruck in a cleaner listing background.",
    },
    {
      pair: "silverado",
      title: "Background remover: cluttered lot to clean hero",
      description:
        "Cut the overgrown lot and lake clutter behind a Silverado so the first image is the truck—not the scene.",
    },
    {
      pair: "classic",
      title: "Background remover: bushes to studio wall",
      description:
        "Isolate a classic car from dense foliage and replace the background for a trustworthy marketplace thumbnail.",
    },
    {
      pair: "sedanMiami",
      title: "Background remover: street clutter to Miami listing",
      description:
        "Remove distracting street and lot elements from a sedan photo and export a listing-ready background.",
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
      title: "Classified hero on white",
      description: "Place the real vehicle on a clean white scene for marketplace and classified thumbnails.",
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

function buildExample(
  assignment: { pair: keyof typeof PAIRS; title: string; description: string }
): SeoExample {
  const pair = PAIRS[assignment.pair];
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
