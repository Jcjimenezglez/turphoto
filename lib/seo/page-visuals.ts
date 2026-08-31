import type { SeoExample } from "@/lib/seo/marketing-pages";

export type AfterVariant =
  | "scene"
  | "studioWhite"
  | "studioBlack"
  | "enhance"
  | "brighten"
  | "beautify"
  | "blur";

type CarKey = "cybertruck" | "silverado" | "classic" | "sedanMiami";

type BeforeAfterPair = {
  before: string;
  after: string;
  alt: string;
};

function pair(
  car: CarKey,
  afterSuffix: string,
  alt: string
): BeforeAfterPair {
  const stem = car === "sedanMiami" ? "sedan-miami" : car;
  return {
    before: `/seo-proof/${stem}-before.webp`,
    after: `/seo-proof/${stem}-${afterSuffix}.webp`,
    alt,
  };
}

const SCENE_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair(
    "cybertruck",
    "after",
    "Tesla Cybertruck, same front three-quarter view: original lot photo before, cleaner listing scene after"
  ),
  silverado: pair(
    "silverado",
    "after",
    "Chevrolet Silverado, same front three-quarter view: original lot photo before, cleaner listing scene after"
  ),
  classic: pair(
    "classic",
    "after",
    "Classic convertible, same front three-quarter view: original street photo before, cleaner listing scene after"
  ),
  sedanMiami: pair(
    "sedanMiami",
    "after",
    "Tesla Model Y, same front three-quarter view: original driveway photo before, cleaner listing scene after"
  ),
};

const STUDIO_WHITE_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair("cybertruck", "studio-white", "Background remover: Cybertruck isolated on a white studio background"),
  silverado: pair("silverado", "studio-white", "Background remover: Silverado isolated on a white studio background"),
  classic: pair("classic", "studio-white", "Background remover: classic car isolated on a white studio background"),
  sedanMiami: pair("sedanMiami", "studio-white", "Background remover: Model Y isolated on a white studio background"),
};

const STUDIO_BLACK_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair("cybertruck", "studio-black", "Black background: Cybertruck on a premium black studio background"),
  silverado: pair("silverado", "studio-black", "Black background: Silverado on a premium black studio background"),
  classic: pair("classic", "studio-black", "Black background: classic car on a premium black studio background"),
  sedanMiami: pair("sedanMiami", "studio-black", "Black background: Model Y on a premium black studio background"),
};

const ENHANCE_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair("cybertruck", "enhanced", "Photo enhancer: Cybertruck with improved clarity on the same background"),
  silverado: pair("silverado", "enhanced", "Photo enhancer: Silverado with improved clarity on the same background"),
  classic: pair("classic", "enhanced", "Photo enhancer: classic car with improved clarity on the same background"),
  sedanMiami: pair("sedanMiami", "enhanced", "Photo enhancer: Model Y with improved clarity on the same background"),
};

const BRIGHTEN_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair("cybertruck", "brightened", "Image brightener: Cybertruck lifted from dark driveway light"),
  silverado: pair("silverado", "brightened", "Image brightener: Silverado lifted from underexposed lot light"),
  classic: pair("classic", "brightened", "Image brightener: classic car lifted from flat midday light"),
  sedanMiami: pair("sedanMiami", "brightened", "Image brightener: Model Y lifted from dark waterfront light"),
};

const BEAUTIFY_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair("cybertruck", "beautified", "AI edit: Cybertruck with cleaner scene and improved presentation"),
  silverado: pair("silverado", "beautified", "AI edit: Silverado with cleaner scene and improved presentation"),
  classic: pair("classic", "beautified", "AI edit: classic car with cleaner scene and improved presentation"),
  sedanMiami: pair("sedanMiami", "beautified", "AI edit: Model Y with cleaner scene and improved presentation"),
};

const BLUR_PAIRS: Record<CarKey, BeforeAfterPair> = {
  cybertruck: pair("cybertruck", "blur-bg", "Blur background: Cybertruck sharp with soft blurred background"),
  silverado: pair("silverado", "blur-bg", "Blur background: Silverado sharp with soft blurred background"),
  classic: pair("classic", "blur-bg", "Blur background: classic car sharp with soft blurred background"),
  sedanMiami: pair("sedanMiami", "blur-bg", "Blur background: Model Y sharp with soft blurred background"),
};

const VARIANT_PAIRS: Record<AfterVariant, Record<CarKey, BeforeAfterPair>> = {
  scene: SCENE_PAIRS,
  studioWhite: STUDIO_WHITE_PAIRS,
  studioBlack: STUDIO_BLACK_PAIRS,
  enhance: ENHANCE_PAIRS,
  brighten: BRIGHTEN_PAIRS,
  beautify: BEAUTIFY_PAIRS,
  blur: BLUR_PAIRS,
};

type ToolExampleAssignment = {
  pair: CarKey;
  afterVariant: AfterVariant;
  title: string;
  description: string;
};

const TOOL_EXAMPLE_ASSIGNMENTS: Record<string, ToolExampleAssignment[]> = {
  "background-remover": [
    {
      pair: "cybertruck",
      afterVariant: "studioWhite",
      title: "Background remover: driveway to white studio",
      description:
        "Remove a wet driveway and fence so the same real Cybertruck sits on a clean white studio background.",
    },
    {
      pair: "silverado",
      afterVariant: "studioWhite",
      title: "Background remover: cluttered lot to white studio",
      description:
        "Cut the overgrown lot and lake clutter behind a Silverado—isolate the truck on white for a classified-ready hero.",
    },
    {
      pair: "classic",
      afterVariant: "studioWhite",
      title: "Background remover: bushes to white studio",
      description:
        "Isolate a classic car from dense foliage and export a white-background cutout for marketplace thumbnails.",
    },
    {
      pair: "sedanMiami",
      afterVariant: "studioWhite",
      title: "Background remover: waterfront to white studio",
      description:
        "Remove distracting waterfront and lot elements from a Model Y and place it on a pure white studio background.",
    },
  ],
  "white-background": [
    {
      pair: "cybertruck",
      afterVariant: "studioWhite",
      title: "White background: classified hero",
      description:
        "Place the real Cybertruck on a clean white studio background for marketplace and classified thumbnails.",
    },
    {
      pair: "silverado",
      afterVariant: "studioWhite",
      title: "White background: pickup cutout",
      description:
        "Isolate a Silverado from a busy lot onto white for a trustworthy first listing image.",
    },
    {
      pair: "classic",
      afterVariant: "studioWhite",
      title: "White background: vintage hero",
      description:
        "Export a classic car on white so paint and chrome read clearly in small search grids.",
    },
  ],
  "transparent-background": [
    {
      pair: "silverado",
      afterVariant: "studioWhite",
      title: "Transparent cutout: pickup PNG base",
      description:
        "Isolate the Silverado on white for a PNG cutout you can drop into ads, overlays, or multi-channel layouts.",
    },
    {
      pair: "classic",
      afterVariant: "studioWhite",
      title: "Transparent cutout: classic PNG base",
      description:
        "Remove the street scene behind a classic car and export a clean cutout for flexible listing layouts.",
    },
  ],
  "black-background": [
    {
      pair: "cybertruck",
      afterVariant: "studioBlack",
      title: "Black background: premium hero",
      description:
        "Place the Cybertruck on a pure black studio background for a high-contrast, premium listing thumbnail.",
    },
    {
      pair: "classic",
      afterVariant: "studioBlack",
      title: "Black background: vintage contrast",
      description:
        "Frame a light classic car on black so the silhouette pops in enthusiast and private-sale feeds.",
    },
  ],
  "change-background-color": [
    {
      pair: "cybertruck",
      afterVariant: "scene",
      title: "Background color: driveway to deliberate palette",
      description:
        "Swap weak driveway colors for a consistent listing scene tone across exterior angles.",
    },
    {
      pair: "sedanMiami",
      afterVariant: "scene",
      title: "Background color: lot to branded scene",
      description:
        "Replace busy lot backgrounds with a cleaner scene palette that matches your fleet branding.",
    },
  ],
  "add-background": [
    {
      pair: "silverado",
      afterVariant: "scene",
      title: "Add background: lot to listing scene",
      description:
        "Replace an empty or weak lot with a deliberate listing-ready environment on the photo you already have.",
    },
    {
      pair: "sedanMiami",
      afterVariant: "scene",
      title: "Add background: waterfront upgrade",
      description:
        "Add a premium listing background behind a Model Y without reshooting the vehicle.",
    },
  ],
  "customize-background": [
    {
      pair: "classic",
      afterVariant: "scene",
      title: "Customize background: street to branded scene",
      description:
        "Pick a scene tone that matches your brand or marketplace instead of the original street clutter.",
    },
    {
      pair: "cybertruck",
      afterVariant: "scene",
      title: "Customize background: driveway to fleet look",
      description:
        "Customize the scene behind a Cybertruck so the gallery matches your host or lot identity.",
    },
  ],
  "virtual-car-photo-studio": [
    {
      pair: "classic",
      afterVariant: "scene",
      title: "Virtual studio: casual capture to gallery",
      description:
        "Unify backgrounds across angles so the listing feels like one deliberate studio shoot.",
    },
    {
      pair: "sedanMiami",
      afterVariant: "scene",
      title: "Virtual studio: location-style scene",
      description:
        "Keep the real Model Y while upgrading to a premium, consistent listing environment.",
    },
    {
      pair: "silverado",
      afterVariant: "scene",
      title: "Virtual studio: fleet consistency",
      description:
        "Apply the same virtual studio scene across pickup heroes for inventory that looks professionally managed.",
    },
  ],
  "instant-shadows": [
    {
      pair: "silverado",
      afterVariant: "scene",
      title: "Instant shadows: grounded hero",
      description:
        "Replace the weak lot and add a natural ground shadow so the Silverado looks photographed in the new scene.",
    },
    {
      pair: "cybertruck",
      afterVariant: "scene",
      title: "Instant shadows: contact shadow",
      description:
        "Ground the Cybertruck in the listing scene with believable tire contact—no floating cutout look.",
    },
  ],
  "photo-enhancer": [
    {
      pair: "silverado",
      afterVariant: "enhance",
      title: "Photo enhancer: flat lot to readable hero",
      description:
        "Improve clarity and exposure on the same Silverado lot photo—background stays, the truck reads clearly.",
    },
    {
      pair: "classic",
      afterVariant: "enhance",
      title: "Photo enhancer: harsh light balanced",
      description:
        "Even out blown highlights on hoods and windshields without changing the street behind the car.",
    },
  ],
  "image-brightener": [
    {
      pair: "cybertruck",
      afterVariant: "brighten",
      title: "Image brightener: dark driveway lifted",
      description:
        "Lift underexposed driveway light so paint and trim read clearly—same location, brighter presentation.",
    },
    {
      pair: "sedanMiami",
      afterVariant: "brighten",
      title: "Image brightener: waterfront exposure fix",
      description:
        "Brighten a dark waterfront capture so the Model Y stands out at phone thumbnail size.",
    },
  ],
  "car-photo-beautifier": [
    {
      pair: "sedanMiami",
      afterVariant: "beautify",
      title: "Beautifier: scene and light polish",
      description:
        "Clean the background, relight the vehicle, and polish presentation in one pass on a real Model Y upload.",
    },
    {
      pair: "silverado",
      afterVariant: "beautify",
      title: "Beautifier: lot to listing-ready",
      description:
        "Turn a cluttered lot photo into a listing-ready hero with matched scene and light on the same truck.",
    },
  ],
  "edit-with-ai": [
    {
      pair: "cybertruck",
      afterVariant: "beautify",
      title: "Edit with AI: driveway to listing photo",
      description:
        "Use AI editing to fix background and lighting on a real Cybertruck upload—no manual cutout stack.",
    },
    {
      pair: "classic",
      afterVariant: "beautify",
      title: "Edit with AI: street to presentation",
      description:
        "Improve background, light, and clarity on a classic car photo in one listing-oriented workflow.",
    },
  ],
  "batch-mode": [
    {
      pair: "silverado",
      afterVariant: "scene",
      title: "Batch mode: fleet hero refresh",
      description:
        "Apply the same background and light direction across multiple Silverado angles in one session.",
    },
    {
      pair: "cybertruck",
      afterVariant: "scene",
      title: "Batch mode: consistent gallery tone",
      description:
        "Refresh a multi-angle Cybertruck gallery with one scene direction—publish the same day.",
    },
  ],
  "blur-background": [
    {
      pair: "classic",
      afterVariant: "blur",
      title: "Blur background: bushes softened",
      description:
        "Keep the classic car sharp while softening distracting foliage behind it for a cleaner hero thumbnail.",
    },
    {
      pair: "sedanMiami",
      afterVariant: "blur",
      title: "Blur background: waterfront depth",
      description:
        "Blur the busy waterfront behind a Model Y so buyers focus on the vehicle, not the scene clutter.",
    },
  ],
};

const HUB_EXAMPLES: Record<string, CarKey> = {
  "/batch": "silverado",
  "/background-library": "sedanMiami",
  "/glossary": "classic",
  "/tools": "cybertruck",
  "/car-background": "sedanMiami",
  "/sell-car-photos": "classic",
  "/for-dealers": "silverado",
  "/guides": "cybertruck",
  "/guides/car-photography": "sedanMiami",
  "/guides/how-to-take-car-photos-for-sale": "classic",
  "/guides/car-photography-tips": "cybertruck",
  "/guides/edit-car-photos-without-photoshop": "sedanMiami",
  "/guides/turo-photos": "classic",
};

function resolvePair(assignment: ToolExampleAssignment): BeforeAfterPair {
  return VARIANT_PAIRS[assignment.afterVariant][assignment.pair];
}

function buildExample(assignment: ToolExampleAssignment): SeoExample {
  const resolved = resolvePair(assignment);
  return {
    title: assignment.title,
    description: assignment.description,
    beforeImage: resolved.before,
    afterImage: resolved.after,
    alt: resolved.alt,
    beforeAlt: `Before: ${resolved.alt}`,
    afterAlt: `After: ${resolved.alt}`,
  };
}

function listingPair(input: {
  title: string;
  description: string;
  beforeImage: string;
  afterImage: string;
  car: string;
  view: string;
  beforeScene: string;
  afterScene: string;
}): SeoExample {
  const beforeAlt = `Before: ${input.car}, ${input.view}, ${input.beforeScene}`;
  const afterAlt = `After: the same ${input.car}, ${input.view}, ${input.afterScene}`;
  return {
    title: input.title,
    description: input.description,
    beforeImage: input.beforeImage,
    afterImage: input.afterImage,
    alt: `${input.car}, ${input.view}: ${input.beforeScene} before, ${input.afterScene} after`,
    beforeAlt,
    afterAlt,
  };
}

/** Tool starters and marketing pages share these regenerated listing stills. */
const STARTER_TOOL_EXAMPLES: Record<string, SeoExample[]> = {
  "background-remover": [
    listingPair({
      title: "Background remover: BMW M4 to transparent cutout",
      description:
        "Isolate a green BMW M4 from Art Deco street clutter onto a checkerboard cutout for ads, overlays, and marketplace layouts.",
      beforeImage: "/starters/before-remove-background-bmw.webp",
      afterImage: "/starters/remove-background-bmw.webp",
      car: "green BMW M4",
      view: "front three-quarter view",
      beforeScene: "on a sunny Art Deco street with palm trees",
      afterScene: "isolated on a transparent checkerboard with a grounded shadow",
    }),
    listingPair({
      title: "Background remover: Porsche 911 to white studio",
      description:
        "Remove the waterfront driveway behind a Porsche 911 Cabriolet and place the same car on a clean white studio floor.",
      beforeImage: "/starters/before-studio-white-porsche.webp",
      afterImage: "/starters/studio-white-porsche.webp",
      car: "gray Porsche 911 Cabriolet",
      view: "front three-quarter view",
      beforeScene: "on a sunny waterfront driveway",
      afterScene: "on a white studio cyclorama",
    }),
  ],
  "transparent-background": [
    listingPair({
      title: "Transparent cutout: BMW M4 PNG base",
      description:
        "Export a checkerboard-ready BMW M4 cutout you can drop into ads, overlays, or multi-channel layouts.",
      beforeImage: "/starters/before-remove-background-bmw.webp",
      afterImage: "/starters/remove-background-bmw.webp",
      car: "green BMW M4",
      view: "front three-quarter view",
      beforeScene: "on a sunny Art Deco street",
      afterScene: "on a transparent checkerboard PNG base",
    }),
    listingPair({
      title: "Same background: Silverado kept in scene",
      description:
        "When you do not want a cutout, keep the original waterfront behind a Chevrolet Silverado and only clean the photo.",
      beforeImage: "/locations/chevy-silverado-original.webp",
      afterImage: "/starters/studio-same-background.webp",
      car: "Chevrolet Silverado",
      view: "front three-quarter view",
      beforeScene: "in the original waterfront parking scene",
      afterScene: "in the same waterfront scene with cleaner listing presentation",
    }),
  ],
  "white-background": [
    listingPair({
      title: "White studio: Porsche 911 classified hero",
      description:
        "Place a real Porsche 911 Cabriolet on a clean white studio cyclorama with a natural tire contact shadow.",
      beforeImage: "/starters/before-studio-white-porsche.webp",
      afterImage: "/starters/studio-white-porsche.webp",
      car: "gray Porsche 911 Cabriolet",
      view: "front three-quarter view",
      beforeScene: "on a waterfront driveway",
      afterScene: "on a white studio background",
    }),
    listingPair({
      title: "Neutral studio: G-Class on light gray",
      description:
        "A Mercedes-Benz G-Class on light gray studio when you want classified-clean without a stark white floor.",
      beforeImage: "/starters/before-studio-light-gray-g-class.webp",
      afterImage: "/starters/studio-light-gray-g-class.webp",
      car: "light gray Mercedes-Benz G-Class",
      view: "front three-quarter view",
      beforeScene: "on an outdoor dealer lot",
      afterScene: "on a light gray studio background",
    }),
  ],
  "black-background": [
    listingPair({
      title: "Black studio: Thunderbird premium hero",
      description:
        "Frame a light-blue Ford Thunderbird on a pure black studio floor so chrome and silhouette pop in enthusiast feeds.",
      beforeImage: "/starters/before-studio-black-thunderbird.webp",
      afterImage: "/starters/studio-black-thunderbird.webp",
      car: "powder-blue Ford Thunderbird convertible",
      view: "front three-quarter view",
      beforeScene: "on a residential street",
      afterScene: "on a black studio background",
    }),
    listingPair({
      title: "Gray studio: Cybertruck contrast",
      description:
        "A stainless Cybertruck on medium gray studio with grounded tire shadows for a quieter classified look.",
      beforeImage: "/starters/before-studio-gray-cybertruck.webp",
      afterImage: "/starters/studio-gray-cybertruck.webp",
      car: "Tesla Cybertruck",
      view: "front three-quarter view",
      beforeScene: "on an outdoor industrial lot",
      afterScene: "on a gray studio background",
    }),
  ],
  "change-background-color": [
    listingPair({
      title: "Navy studio: Mustang GT",
      description:
        "Swap a busy driveway for a solid navy studio behind a Ford Mustang GT, with contact shadows in the same color family.",
      beforeImage: "/starters/before-studio-navy-mustang.webp",
      afterImage: "/starters/studio-navy-mustang.webp",
      car: "red Ford Mustang GT",
      view: "front three-quarter view",
      beforeScene: "on a suburban driveway",
      afterScene: "on a navy studio background",
    }),
    listingPair({
      title: "Forest studio: Hummer EV",
      description:
        "Place a bronze GMC Hummer EV on a forest studio cyclorama instead of a residential driveway.",
      beforeImage: "/starters/before-studio-forest-hummer.webp",
      afterImage: "/starters/studio-forest-hummer.webp",
      car: "bronze GMC Hummer EV",
      view: "front three-quarter view",
      beforeScene: "on a residential driveway",
      afterScene: "on a forest-green studio background",
    }),
    listingPair({
      title: "Plum studio: Range Rover Sport",
      description:
        "A white Range Rover Sport on plum studio color for a branded fleet or luxury listing thumbnail.",
      beforeImage: "/starters/before-studio-plum-range-rover.webp",
      afterImage: "/starters/studio-plum-range-rover.webp",
      car: "white Range Rover Sport",
      view: "side profile",
      beforeScene: "in a sunny modern courtyard",
      afterScene: "on a plum studio background",
    }),
    listingPair({
      title: "Sand studio: Jeep Wrangler",
      description:
        "Solid sand studio behind a Jeep Wrangler Rubicon—same real vehicle, deliberate listing palette.",
      beforeImage: "/starters/before-studio-sand-jeep.webp",
      afterImage: "/starters/studio-sand-jeep.webp",
      car: "tan Jeep Wrangler Rubicon",
      view: "front three-quarter view",
      beforeScene: "on an outdoor lot with trees and water behind it",
      afterScene: "on a sand studio background",
    }),
  ],
  "virtual-car-photo-studio": [
    listingPair({
      title: "Virtual studio: Porsche on white",
      description:
        "Unify a gallery with a white-studio hero on a real Porsche 911 upload.",
      beforeImage: "/starters/before-studio-white-porsche.webp",
      afterImage: "/starters/studio-white-porsche.webp",
      car: "gray Porsche 911 Cabriolet",
      view: "front three-quarter view",
      beforeScene: "on a waterfront driveway",
      afterScene: "in a virtual white studio",
    }),
    listingPair({
      title: "Virtual studio: G-Class on light gray",
      description:
        "A Mercedes-Benz G-Class on light gray studio for a consistent inventory look without a physical bay.",
      beforeImage: "/starters/before-studio-light-gray-g-class.webp",
      afterImage: "/starters/studio-light-gray-g-class.webp",
      car: "light gray Mercedes-Benz G-Class",
      view: "front three-quarter view",
      beforeScene: "on an outdoor lot",
      afterScene: "in a virtual light gray studio",
    }),
  ],
  "instant-shadows": [
    listingPair({
      title: "Instant shadows: Mustang on navy",
      description:
        "Ground a Ford Mustang GT on navy studio with tire-contact shadows—not a floating gray oval.",
      beforeImage: "/starters/before-studio-navy-mustang.webp",
      afterImage: "/starters/studio-navy-mustang.webp",
      car: "red Ford Mustang GT",
      view: "front three-quarter view",
      beforeScene: "on a suburban driveway",
      afterScene: "on navy studio with natural contact shadows",
    }),
    listingPair({
      title: "Instant shadows: Jeep on sand",
      description:
        "A Jeep Wrangler sitting on sand studio with contact shadows in the same warm floor color.",
      beforeImage: "/starters/before-studio-sand-jeep.webp",
      afterImage: "/starters/studio-sand-jeep.webp",
      car: "tan Jeep Wrangler Rubicon",
      view: "front three-quarter view",
      beforeScene: "on an outdoor lot",
      afterScene: "on sand studio with grounded contact shadows",
    }),
  ],
  "photo-enhancer": [
    listingPair({
      title: "Photo enhancer: Silverado kept in place",
      description:
        "Improve clarity on a Chevrolet Silverado while keeping the original waterfront — same background, cleaner listing photo.",
      beforeImage: "/locations/chevy-silverado-original.webp",
      afterImage: "/starters/studio-same-background.webp",
      car: "Chevrolet Silverado",
      view: "front three-quarter view",
      beforeScene: "in the original waterfront scene",
      afterScene: "in the same waterfront scene with cleaner listing presentation",
    }),
  ],
};

export function getToolExamples(slug: string): SeoExample[] | undefined {
  const starter = STARTER_TOOL_EXAMPLES[slug];
  if (starter?.length) return starter;
  const assignments = TOOL_EXAMPLE_ASSIGNMENTS[slug];
  if (!assignments?.length) return undefined;
  return assignments.map(buildExample);
}

/** First after-image for in-app tool tiles (home dashboard). */
export function getToolPreviewImage(slug: string): { src: string; alt: string } {
  const examples = getToolExamples(slug);
  const first = examples?.[0];
  if (first?.afterImage) {
    return { src: first.afterImage, alt: first.alt ?? first.title };
  }
  const fallback = SCENE_PAIRS.sedanMiami;
  return { src: fallback.after, alt: fallback.alt };
}

export function getHubExamples(path: string): SeoExample[] | undefined {
  const pairKey = HUB_EXAMPLES[path];
  if (!pairKey) return undefined;
  const pair = SCENE_PAIRS[pairKey];
  return [
    {
      title: "Listing-ready presentation",
      description: "Same real vehicle, cleaner background and lighting for search thumbnails.",
      beforeImage: pair.before,
      afterImage: pair.after,
      alt: pair.alt,
      beforeAlt: `Before: ${pair.alt}`,
      afterAlt: `After: ${pair.alt}`,
    },
  ];
}
