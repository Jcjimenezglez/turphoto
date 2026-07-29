/**
 * Programmatic compare pages: Shoturo vs third-party tools for car-photo editing.
 * Claims stay high-level and category-based; verify pricing/features before major marketing pushes.
 */

import { getPrimaryKeywordForPath } from "@/lib/seo/keyword-map";

export const COMPARE_PAGES_LAST_UPDATED = "2026-07-29";

export type CompareRowId =
  | "primaryFocus"
  | "vehicleListings"
  | "preserveVehicle"
  | "carBackgrounds"
  | "batchWorkflow"
  | "easeOfUse"
  | "pricingModel"
  | "freeTier"
  | "api"
  | "mobile"
  | "video"
  | "selfHost";

export type CompetitorKind =
  | "imageGen"
  | "generalLLM"
  | "videoPlatform"
  | "devtools"
  | "designSuite"
  | "headshot"
  | "mobileEnhance"
  | "openCommunity"
  | "aggregator"
  /** Dealer / virtual-studio style tools marketed for vehicle listings */
  | "automotiveListing"
  /** Cutout and product-style backgrounds (often used for resale listings) */
  | "productCatalog";

export type CompareTableRow = {
  id: CompareRowId;
  label: string;
  shoturo: string;
  competitor: string;
};

export type CompareFaqItem = {
  question: string;
  answer: string;
};

export type CompareLink = {
  label: string;
  href: string;
};

export type ComparePricingRow = {
  label: string;
  shoturo: string;
  competitor: string;
};

export type CompareSideBySideExample = {
  title: string;
  shoturoImage: string;
  alt: string;
};

export type ComparePricingComparison = {
  rows: ComparePricingRow[];
  footnote?: string;
};

export type ComparePageDef = {
  slug: string;
  competitorName: string;
  kind: CompetitorKind;
  intro: string;
  tldr: string;
  bodyParagraphs: string[];
  tableRows: CompareTableRow[];
  faqs: CompareFaqItem[];
  heroTitle?: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  lastUpdated: string;
  lastVerifiedAt: string;
  heroImage: string;
  heroImageAlt: string;
  shoturoBestFor: string;
  competitorBestFor: string;
  verifyBeforeBuying: string[];
  sourceLinks: CompareLink[];
  pricingComparison?: ComparePricingComparison;
  sideBySideExamples?: CompareSideBySideExample[];
};

const ROW_LABELS: Record<CompareRowId, string> = {
  primaryFocus: "Primary focus",
  vehicleListings: "Built for car photos",
  preserveVehicle: "Preserves the real subject",
  carBackgrounds: "Backgrounds & lighting presets",
  batchWorkflow: "Batch-friendly for multiple angles",
  easeOfUse: "Ease of use for listing workflows",
  pricingModel: "Typical pricing model",
  freeTier: "Free tier",
  api: "Public API / developer access",
  mobile: "Mobile experience",
  video: "Video generation",
  selfHost: "Self-host / open weights",
};

const SHOTURO_COLUMN: Record<CompareRowId, string> = {
  primaryFocus: "Car photos - AI backgrounds & lighting",
  vehicleListings: "Yes—Turo hosts, selling a car online, and marketplace listings",
  preserveVehicle: "Yes - designed to keep the same uploaded subject",
  carBackgrounds: "Curated scenes and lighting for cleaner listing presentation",
  batchWorkflow: "Yes—multiple photos per session",
  easeOfUse: "Preset-based; minimal prompt engineering",
  pricingModel: "1 free photo on signup, then one-time credit plans",
  freeTier: "1 free photo on signup",
  api: "No public API (web app)",
  mobile: "Web app; works in mobile browsers",
  video: "Photo-focused (no video output)",
  selfHost: "Cloud SaaS",
};

const COMPARE_HERO_IMAGES = [
  "/gallery/ju_front_3_4-e43a1093-01cb-4a52-91a9-8829d055da07.png",
  "/gallery/ju_front_3_4-02941ee2-920d-4ca6-8cd8-1b9b74ee2ed3.png",
  "/gallery/ju_front-ed6de990-3f4b-49a5-89c5-8cb7f12c52c6.png",
  "/gallery/ju_front-e807f23d-7b05-49ab-ac22-c8fcc2ff941d.png",
  "/gallery/ju_rear_3_4-4180b3ad-2064-455d-a973-132d4db03716.png",
  "/gallery/ju_front_3_4-790d63e0-3d75-4d42-b4e8-3728616ce480.png",
  "/gallery/ju_rear_3_4-e6d49fe1-2689-4a44-a1ce-6253ae3caf3d.png",
  "/gallery/ju_front-4cd9012f-3137-4015-aca1-c0b7978f05b8.png",
  "/gallery/ju_front_3_4-26c39404-a86d-4387-b6bb-c7a50466b841.png",
  "/gallery/ju_rear_3_4-d13c8527-0ec7-45b3-8e8e-f441b03fc99c.png",
  "/gallery/ju_front_3_4-09196378-9198-4b77-b466-69b539dfe67e.png",
  "/gallery/ju_front_3_4-5bb17b02-35a6-46fe-9169-16ae92622c9a.webp",
  "/gallery/ju_front_3_4-043b4b5d-2d95-4939-8502-22255d12f7e8.png",
  "/gallery/ju_rear_3_4-00cbbdf9-81bd-4f25-afd1-13446bb3d47c.png",
  "/gallery/ju_front-0c5d4942-386a-4d50-b31a-44eb90078dc5.png",
  "/gallery/ju_rear_3_4-438773e0-1961-4364-85f4-7f84a66b934b.png",
  "/gallery/ju_front_3_4-6f111867-8d65-44bd-adad-1cd526c48310.png",
  "/gallery/ju_rear_3_4-8198bbc5-425c-4a63-b0a4-1198c67d5163.png",
  "/gallery/ju_front-45ccc87b-4347-470d-952a-9530dd9cd7c2.png",
  "/gallery/ju_front_3_4-9a5be423-8cd5-4621-8e9a-06506646f96a.png",
  "/gallery/ju_rear_3_4-3dd2e288-8e71-43e3-a17d-395b8dc1db51.png",
  "/locations/miami-beach-improved.webp",
  "/locations/rickenbacker-improved.webp",
  "/locations/design-district-improved.webp",
  "/locations/old-cutler-improved.webp",
  "/locations/key-biscayne-improved.webp",
  "/locations/wynwood-improved.webp",
  "/locations/macarthur-causeway-improved.webp",
  "/what-you-get/improved.webp",
  "/what-you-get/export.webp",
  "/what-you-get/compare-view.webp",
  "/demo/after.webp",
  "/locations/rickenbacker-causeway.webp",
];

const PRESETS: Record<CompetitorKind, Record<CompareRowId, string>> = {
  imageGen: {
    primaryFocus: "General AI image generation & creative visuals",
    vehicleListings: "Not specialized for automotive listings",
    preserveVehicle: "Variable—depends on prompts and model behavior",
    carBackgrounds: "Possible with prompts; no car-specific libraries",
    batchWorkflow: "Limited compared to a listing-oriented editor",
    easeOfUse: "Requires prompt craft and iteration",
    pricingModel: "Often subscription or credits (varies by product)",
    freeTier: "Sometimes limited trials—check current plans",
    api: "Varies by vendor and tier",
    mobile: "Varies by product",
    video: "Some tools offer video features",
    selfHost: "Typically cloud-only",
  },
  generalLLM: {
    primaryFocus: "Chat, reasoning, and general tasks—image features are add-ons",
    vehicleListings: "Not a dedicated vehicle listing photo product",
    preserveVehicle: "Hard to guarantee catalog-accurate vehicle fidelity",
    carBackgrounds: "Prompt-dependent; no automotive listing workflow",
    batchWorkflow: "Mostly one-at-a-time inside a chat flow",
    easeOfUse: "Easy to start; needs detailed instructions for consistent cars",
    pricingModel: "Often subscription (plan-dependent)",
    freeTier: "Often yes with usage limits",
    api: "Available on some plans",
    mobile: "Often strong apps",
    video: "Some integrations include video",
    selfHost: "No",
  },
  videoPlatform: {
    primaryFocus: "AI video generation, effects, and motion",
    vehicleListings: "Not optimized for static listing stills",
    preserveVehicle: "Motion workflows differ from catalog photo accuracy",
    carBackgrounds: "Geared to clips—not still listing packs",
    batchWorkflow: "Video project timelines—not photo batch editors",
    easeOfUse: "Requires video-oriented skills",
    pricingModel: "Often subscription or credits",
    freeTier: "Sometimes limited free tier",
    api: "Sometimes available",
    mobile: "Varies",
    video: "Core strength",
    selfHost: "Typically cloud-only",
  },
  devtools: {
    primaryFocus: "Model APIs, inference hosting, and developer workflows",
    vehicleListings: "You implement your own product experience",
    preserveVehicle: "Entirely depends on models and pipelines you choose",
    carBackgrounds: "Bring your own prompts, models, and QA",
    batchWorkflow: "Possible via code—not a turnkey listing UI",
    easeOfUse: "Engineering-heavy",
    pricingModel: "Usage-based / per-run billing common",
    freeTier: "Often starter credits",
    api: "Yes—primary interface",
    mobile: "Not the main use case",
    video: "Model-dependent",
    selfHost: "You may run locally or on your cloud",
  },
  designSuite: {
    primaryFocus: "Design templates, marketing graphics, and stock content",
    vehicleListings: "General design—not listing-first for cars",
    preserveVehicle: "Manual edits; AI features vary by tool",
    carBackgrounds: "Templates and stock—not car-specific AI scenes",
    batchWorkflow: "Possible for graphics; not tuned for vehicle sets",
    easeOfUse: "Beginner-friendly for layouts and marketing assets",
    pricingModel: "Often subscription or freemium",
    freeTier: "Often limited free tier",
    api: "Limited unless enterprise",
    mobile: "Often available",
    video: "Some suites include video tools",
    selfHost: "No",
  },
  headshot: {
    primaryFocus: "AI portraits and professional headshots",
    vehicleListings: "Wrong vertical for vehicle listing photography",
    preserveVehicle: "Optimized for people, not cars",
    carBackgrounds: "Not applicable to vehicle replacement",
    batchWorkflow: "Portrait packs—not multi-angle car sets",
    easeOfUse: "Guided portrait flows",
    pricingModel: "Usually paid packages or subscription",
    freeTier: "Rare—check vendor",
    api: "Usually no",
    mobile: "Varies",
    video: "Uncommon",
    selfHost: "No",
  },
  mobileEnhance: {
    primaryFocus: "Mobile photo enhancement, retouching, and effects",
    vehicleListings: "Casual polish—not a listing production workflow",
    preserveVehicle: "Style filters can change perceived look",
    carBackgrounds: "Limited vs dedicated car background replacement",
    batchWorkflow: "Phone-centric; limited batch for listings",
    easeOfUse: "Very easy on a phone",
    pricingModel: "Often freemium or credits",
    freeTier: "Often yes with limits",
    api: "Rare",
    mobile: "Native apps",
    video: "Sometimes",
    selfHost: "No",
  },
  openCommunity: {
    primaryFocus: "Open models, community checkpoints, and DIY tooling",
    vehicleListings: "You build the workflow—no turnkey listing app",
    preserveVehicle: "Highly dependent on skills, models, and QA",
    carBackgrounds: "Possible with the right models and prompts",
    batchWorkflow: "Feasible via scripts or UIs—not guided for cars",
    easeOfUse: "Steep learning curve",
    pricingModel: "Free self-host or platform credits",
    freeTier: "Often yes (especially if self-hosted)",
    api: "Varies by front-end",
    mobile: "Usually limited",
    video: "Extensions and workflows exist",
    selfHost: "Often yes",
  },
  aggregator: {
    primaryFocus: "Multi-model hubs for generation and experimentation",
    vehicleListings: "Generic image workflows—not automotive listing-first",
    preserveVehicle: "Model-dependent",
    carBackgrounds: "Prompt-based; no car-specific libraries",
    batchWorkflow: "Varies by feature set",
    easeOfUse: "Moderate—picker + parameters",
    pricingModel: "Credits and/or subscription",
    freeTier: "Often limited credits",
    api: "Sometimes",
    mobile: "Varies",
    video: "Sometimes",
    selfHost: "No",
  },
  automotiveListing: {
    primaryFocus: "AI or virtual imagery for automotive commerce (dealers, listings, apps)",
    vehicleListings: "Yes - positioned for vehicle sales channels (workflow varies)",
    preserveVehicle: "Varies—some lean on synthetic or template-heavy outputs",
    carBackgrounds: "Often studio, lot, or branded templates",
    batchWorkflow: "Varies—some are one-at-a-time mobile flows",
    easeOfUse: "Usually guided; less prompt-heavy than raw generators",
    pricingModel: "Often subscription, credits, or dealer packages",
    freeTier: "Sometimes trial—check vendor",
    api: "Sometimes for partners or enterprise",
    mobile: "Often strong",
    video: "Sometimes (e.g. spins or short clips)",
    selfHost: "Rare",
  },
  productCatalog: {
    primaryFocus: "Fast cutouts, background removal, and quick listing-style compositions across many categories",
    vehicleListings: "Can work for simple resale photos, but not usually car-first listing realism",
    preserveVehicle: "Depends on masking quality and subject complexity",
    carBackgrounds: "Generic templates and solids rather than Shoturo's listing-first workflow",
    batchWorkflow: "Some plans support batches; check current features",
    easeOfUse: "Fast for simple cutouts; cars may need extra review",
    pricingModel: "Often freemium or subscription",
    freeTier: "Often yes with limits",
    api: "Sometimes for commerce integrations",
    mobile: "Strong apps common",
    video: "Uncommon",
    selfHost: "No",
  },
};

const ROW_ORDER: CompareRowId[] = [
  "primaryFocus",
  "vehicleListings",
  "preserveVehicle",
  "carBackgrounds",
  "batchWorkflow",
  "easeOfUse",
  "pricingModel",
  "freeTier",
  "api",
  "mobile",
  "video",
  "selfHost",
];

type RawComparePage = {
  slug: string;
  competitorName: string;
  kind: CompetitorKind;
  /** Optional per-row overrides for the competitor column */
  competitorOverrides?: Partial<Record<CompareRowId, string>>;
  shoturoOverrides?: Partial<Record<CompareRowId, string>>;
  lastVerifiedAt?: string;
  sourceLinks?: CompareLink[];
  pricingComparison?: ComparePricingComparison;
  sideBySideExamples?: CompareSideBySideExample[];
};

const KIND_TLDR: Record<CompetitorKind, string> = {
  imageGen: "creative exploration, moodboards, and stylized renders",
  generalLLM: "chat, research, and general-purpose assistance",
  videoPlatform: "motion, clips, and video-first storytelling",
  devtools: "custom pipelines, APIs, and model experimentation",
  designSuite: "graphics, templates, and broad marketing assets",
  headshot: "professional portraits and people-first AI photos",
  mobileEnhance: "quick phone edits, retouching, and social-ready tweaks",
  openCommunity: "tinkering with open models and community checkpoints",
  aggregator: "trying many models from one dashboard",
  automotiveListing: "dealer-style, app-based, or synthetic vehicle listing visuals",
  productCatalog: "fast cutouts and generic backgrounds for broad listing categories",
};

const KIND_BODY_SECOND: Record<CompetitorKind, string> = {
  imageGen:
    "Creative generators are useful for ideation, but listing photos need repeatability: the same real subject, believable lighting, and backgrounds that read as a coherent photo set.",
  generalLLM:
    "A general assistant can help you brainstorm prompts, but it usually will not give you a guided editing flow built around publish-ready listing images.",
  videoPlatform:
    "If your goal is scroll-stopping clips, a video tool may fit. If your goal is a clean still set for Turo or a classifieds gallery, you still want a photo workflow built around the car.",
  devtools:
    "Platforms like this are powerful if you are shipping software. For hosts and sellers who want results in minutes, a turnkey car editor avoids building prompts, guardrails, and review steps from scratch.",
  designSuite:
    "Design suites shine for flyers, thumbnails, and social posts. Listing photos are closer to catalog photography, where clarity and consistency matter more than template variety.",
  headshot:
    "Portrait products optimize for faces and studio lighting patterns. Cars need different segmentation, reflection behavior, and background realism to look trustworthy in a listing.",
  mobileEnhance:
    "One-tap apps are great for fast sharing. A strong listing workflow usually needs more consistency than casual filters alone can give.",
  openCommunity:
    "The open ecosystem is flexible, but you are responsible for model choice, prompting, and quality control. Shoturo trades some flexibility for a focused car listing path with less trial and error.",
  aggregator:
    "Hubs are useful when you want to sample models. Shoturo is narrower on purpose: one workflow tuned for automotive stills instead of a broad playground of styles.",
  automotiveListing:
    "These tools overlap Shoturo's strongest original audience directly. The meaningful differences are how much they rely on synthetic or template imagery versus your real upload, and how quickly they produce trustworthy listing photos.",
  productCatalog:
    "Cutout apps are great for a clean subject on a simple background. Shoturo is narrower on purpose: it combines cleanup, background changes, and lighting for publish-ready listing photos rather than isolated cutouts alone.",
};

function getShoturoOverrides(
  kind: CompetitorKind,
  competitorName: string
): Partial<Record<CompareRowId, string>> {
  if (kind === "automotiveListing") {
    return {
      primaryFocus: `Real-upload car photo editing for teams comparing Shoturo with ${competitorName}`,
      preserveVehicle: "Yes - tuned to keep the same photographed vehicle believable across listing angles",
      batchWorkflow: "Batch-friendly for hosts, sellers, and smaller inventory refreshes",
      pricingModel: "Credit-based packages for listing galleries instead of a dealer software contract",
    };
  }

  if (kind === "productCatalog") {
    return {
      primaryFocus: `Car-first listing cleanup instead of generic cutouts like ${competitorName}`,
      carBackgrounds: "Curated car-friendly scenes plus lighting tuned for listings",
      batchWorkflow: "Better fit for multi-angle vehicle galleries than one-off cutouts",
      easeOfUse: "Preset-based car workflow with less cleanup after export",
    };
  }

  if (kind === "mobileEnhance") {
    return {
      primaryFocus: `Listing-ready car edits with more workflow control than quick-phone polish apps like ${competitorName}`,
      preserveVehicle: "Built to protect listing trust, not to stylize the subject aggressively",
      batchWorkflow: "Designed for repeated listing angles instead of single-photo retouching",
      pricingModel: "Pay as needed for listings, without a mobile-app subscription requirement",
    };
  }

  if (kind === "devtools" || kind === "openCommunity") {
    return {
      primaryFocus: `Turnkey car-photo workflow instead of building your own stack around ${competitorName}`,
      easeOfUse: "No engineering setup, prompts, or pipeline QA required",
      api: "No public API - optimized for sellers and hosts who want output fast",
      batchWorkflow: "Session-based editing for listing galleries instead of coded orchestration",
    };
  }

  return {
    primaryFocus: `Car-photo listing workflow instead of the broader ${competitorName} use case`,
    preserveVehicle: "Built around the real uploaded vehicle rather than broad prompt interpretation",
    batchWorkflow: "Multi-angle listing flow for hosts, marketplaces, and resale galleries",
    easeOfUse: "Preset-based editing with less prompt work and less drift between angles",
  };
}

function buildTable(
  kind: CompetitorKind,
  competitorName: string,
  competitorOverrides?: Partial<Record<CompareRowId, string>>,
  shoturoOverrides?: Partial<Record<CompareRowId, string>>
): CompareTableRow[] {
  const preset = PRESETS[kind];
  const shoturoColumn = {
    ...SHOTURO_COLUMN,
    ...getShoturoOverrides(kind, competitorName),
    ...shoturoOverrides,
  };
  return ROW_ORDER.map((id) => ({
    id,
    label: ROW_LABELS[id],
    shoturo: shoturoColumn[id],
    competitor: competitorOverrides?.[id] ?? preset[id],
  }));
}

function buildDecisionAngles(kind: CompetitorKind, competitorName: string) {
  if (kind === "automotiveListing") {
    return {
      shoturoBestFor:
        "Hosts, private sellers, and smaller inventory teams that already have real photos and want cleaner listing-ready output fast.",
      competitorBestFor: `${competitorName} makes more sense if its broader dealer tooling, automation, or bundled workflow is the real buying reason for your team.`,
      verifyBeforeBuying: [
        "How synthetic or template-heavy the output feels compared with your real upload",
        "Whether pricing starts at self-serve or only makes sense at dealer volume",
        "How many listing angles you can process without manual cleanup after export",
      ],
    };
  }

  if (kind === "productCatalog") {
    return {
      shoturoBestFor:
        "Vehicle listings where you want better scene realism, lighting, and consistency across multiple car angles.",
      competitorBestFor: `${competitorName} fits faster if the job is only a clean cutout or a generic commerce thumbnail.`,
      verifyBeforeBuying: [
        "How well each tool handles reflections and windows on real cars",
        "Whether the output still looks like a believable marketplace listing photo",
        "How much manual fixing is needed after masking complex edges",
      ],
    };
  }

  if (kind === "devtools" || kind === "openCommunity") {
    return {
      shoturoBestFor:
        "Operators who want a ready-to-use workflow instead of building prompts, guardrails, and QA around car listing images.",
      competitorBestFor: `${competitorName} is better if your team wants raw model access and is comfortable owning the pipeline.`,
      verifyBeforeBuying: [
        "Whether you need software infrastructure or just listing-ready output",
        "How much QA is required to keep one real vehicle consistent across angles",
        "The engineering time hidden behind a lower API or open-model cost",
      ],
    };
  }

  return {
    shoturoBestFor:
      "Sellers and hosts who care more about believable real-photo listings than about broad creative generation or social content.",
    competitorBestFor: `${competitorName} is better if the main goal is broad creative experimentation outside vehicle listings.`,
    verifyBeforeBuying: [
      "How much prompt work is needed to stay close to the real uploaded car",
      "Whether the product is optimized for still listings or for a different medium",
      "How repeatable the workflow is across a full gallery, not just one hero image",
    ],
  };
}

function buildFaqs(name: string, kind: CompetitorKind): CompareFaqItem[] {
  const whenThem =
    kind === "devtools"
      ? `${name} is a strong choice when you are building a custom product and want raw model access.`
      : kind === "openCommunity"
        ? `${name} is a strong fit if you enjoy tuning models and workflows yourself.`
        : kind === "videoPlatform"
          ? `${name} is a strong fit when video is the deliverable, not a ten-photo listing gallery.`
          : kind === "headshot"
            ? `${name} is a strong fit when you need people portraits—not vehicle catalog photos.`
            : kind === "automotiveListing"
              ? `${name} can fit dealer or seller workflows that prioritize its templates, automation, or bundled offering—compare output style to your marketplace’s trust bar.`
              : kind === "productCatalog"
                ? `${name} is a strong fit for quick cutouts and simple backgrounds across broad listing categories, while Shoturo stays focused on car-photo workflows.`
                : `${name} is a strong fit when you want broad creative or general-purpose AI features beyond car listings.`;

  const q1Answer =
    kind === "automotiveListing"
      ? `${name} is aimed at vehicle commerce in some form, but products differ: some emphasize synthetic or studio-style renders, others are mobile-first one-shots. Shoturo focuses on starting from your real photo, then swapping background and lighting while keeping the same vehicle believable across a multi-angle listing set.`
      : kind === "productCatalog"
        ? `Yes for basic cutouts and simple listing thumbnails. For Turo-style galleries, you often need several exterior and interior angles with consistent scene language—not only a single cutout. Shoturo is built specifically for that automotive listing workflow.`
        : `You can sometimes approximate results, but ${name} is not built as an automotive listing editor. Shoturo is designed around real vehicle photos, background replacement, and lighting choices that suit Turo, resale, and inventory listings.`;

  return [
    {
      question: `Can I use ${name} for car listing photos?`,
      answer: q1Answer,
    },
    {
      question: `Does ${name} keep my car looking exactly the same?`,
      answer:
        kind === "headshot"
          ? `${name} is built around people and portraits, not vehicle catalog accuracy. For listing photos, Shoturo focuses on preserving the vehicle you photographed—paint, trim, modifications, and visible condition—while changing the scene.`
          : kind === "automotiveListing"
            ? `Approaches vary: some automotive apps prioritize a polished marketing look that may feel more synthetic. Shoturo is designed to treat your upload as ground truth for the vehicle and change mainly the environment and light.`
            : kind === "productCatalog"
              ? `Cutout tools focus on separating the subject from the background; complex car reflections can be tricky. Shoturo is tuned for vehicle segmentation and listing realism rather than generic product masking.`
              : `With general generators and chat tools, outputs can drift or reinterpret details. Shoturo focuses on preserving the vehicle you photographed—paint, trim, modifications, and visible condition—while changing the scene.`,
    },
    {
      question: `Which is faster for a full set of listing angles?`,
      answer: `Shoturo is built for batch-friendly listing workflows: upload multiple angles and iterate on backgrounds and lighting with a consistent look. ${name} may be slower or more manual for that specific job depending on how you use it.`,
    },
    {
      question: `When does ${name} make more sense than Shoturo?`,
      answer: `${whenThem} Shoturo is the better match when you want turnkey, car-first listing photos without building a custom pipeline.`,
    },
    {
      question: "Is Shoturo only for Turo?",
      answer:
        "No. Hosts use it heavily for Turo, but it is also useful for private-sale listings and marketplace photos whenever you need listing-ready stills.",
    },
  ];
}

function buildPage(raw: RawComparePage): ComparePageDef {
  const { slug, competitorName, kind, competitorOverrides, shoturoOverrides } = raw;
  const compareIndex = RAW_COMPARE_PAGES.findIndex((page) => page.slug === slug);
  const tableRows = buildTable(kind, competitorName, competitorOverrides, shoturoOverrides);
  const decisionAngles = buildDecisionAngles(kind, competitorName);
  const tldr =
    kind === "automotiveListing"
      ? `Shoturo edits your real car photos: background, lighting, and multi-angle galleries for hosts and private sellers. ${competitorName} often targets dealer-style inventory or synthetic listing visuals. Check their live samples against your vehicle count.`
      : kind === "productCatalog"
        ? `${competitorName} is strong at fast cutouts and simple backgrounds across many product types. Shoturo is narrower: car listing stills with backgrounds and lighting tuned for vehicles and multi-photo galleries.`
        : `Shoturo is built for car listing photos from your real upload: backgrounds, lighting, and a multi-angle gallery flow. ${competitorName} is stronger for ${KIND_TLDR[kind]}.`;

  const intro =
    slug === "shoturo-vs-photoroom"
      ? `${competitorName} is a popular ai photo editor for product and listing cutouts. If you need a PhotoRoom alternative built for car listings—Turo, online car sales, Facebook Marketplace, eBay, or classifieds—this page explains how Shoturo's workflow differs.`
      : slug === "shoturo-vs-autofox"
        ? `If you searched for an Autofox alternative, you are usually comparing dealer merchandising stacks against pay-as-you-go listing edits on real photos. This page explains when Shoturo fits Turo hosts with one or two vehicles—not full inventory automation.`
        : slug === "shoturo-vs-motorcut"
          ? `If you searched for a MotorCut alternative, you want automotive background cleanup without a heavy manual workflow. This page compares MotorCut-style listing imagery with Shoturo's real-upload editor for Turo hosts and private sellers.`
          : slug === "shoturo-vs-carbg"
            ? `If you searched for CarBG or a CarBG alternative, you want automotive background replacement that still looks like your actual vehicle in search. This page compares CarBG-style car background tools with Shoturo's real-upload editor for Turo hosts, private sellers, and small lots.`
            : slug === "shoturo-vs-remove-bg"
              ? `If you searched for a remove.bg alternative for cars, you usually want more than a flat cutout. This page compares remove.bg-style background removal with Shoturo's listing workflow—real vehicle uploads, scene replacement, and lighting for Turo and marketplaces.`
              : `${competitorName} is a popular choice in the AI image ecosystem. If you are comparing options for vehicle listing photos—Turo, online car sales, Facebook Marketplace, eBay, or classifieds—this page explains how that experience differs from Shoturo's focused workflow.`;

  const bodyParagraphs = [
    "Shoturo starts from real photos of a specific vehicle. It replaces weak backgrounds and improves lighting while keeping the car consistent across shots, which is what buyers and renters use to judge condition.",
    KIND_BODY_SECOND[kind],
    ...(slug === "shoturo-vs-photoroom"
      ? [
          "Pricing snapshot (verify live plans): Shoturo offers 1 free photo on signup, then one-time plans with photo credits—Casual host is $29.99 for 35 edits (about $0.86 per finished photo), so 10 listing photos are roughly $9 with room for retries. That fits Turo hosts, private sellers, and smaller lots alike. PhotoRoom is often subscription or mobile-credit based for general product cutouts; monthly cost depends on plan and export limits.",
        ]
      : slug === "shoturo-vs-spyne"
        ? [
            "Pricing snapshot (verify live plans): Shoturo starts with 1 free photo on signup; paid plans start at $29.99 with included photo credits (Casual host, about $0.86 per edit). That suits Turo gallery refreshes, private-sale listings, and batch inventory edits without a standing contract. Spyne often quotes custom dealer plans oriented around inventory scale and merchandising automation.",
          ]
        : slug === "shoturo-vs-autofox"
          ? [
              "Pricing snapshot (verify live plans): Shoturo offers 1 free photo on signup, then one-time plans with photo credits—Casual host is $29.99 for 35 edits (about $0.86 per finished photo)—so refreshing a full Turo gallery costs roughly $9 on a paid plan. Autofox is typically positioned around dealer merchandising, where pricing tends to assume inventory volume rather than one or two vehicles.",
              "If you are shortlisting Autofox alternatives, the practical filter is volume: dealer platforms (Autofox, Spyne, Car Studio AI) make sense when you process whole inventories on a contract; pay-as-you-go editors like Shoturo make sense when you have real photos of one or a few cars and want listing-ready output today. General cutout apps (PhotoRoom, remove.bg-style tools) are a third lane—fast for simple cutouts, weaker on automotive scene realism and lighting.",
            ]
          : slug === "shoturo-vs-motorcut"
            ? [
                "Pricing snapshot (verify live plans): Shoturo's one-time plans (Casual host: $29.99 for 35 edits, about $0.86 per finished photo) mean a 10-photo listing gallery runs roughly $9 with nothing recurring. MotorCut-style tools often lean on subscription or package pricing aimed at people editing car photos regularly—compare against how often you actually refresh listings.",
                "When people search for an alternative to MotorCut, the usual reasons are pricing model, output realism, or workflow fit. The main lanes to compare: automotive listing tools (MotorCut, CarBG, Spyne), pay-as-you-go real-photo editors (Shoturo), and generic cutout apps (PhotoRoom). If your goal is a believable multi-angle Turo or resale gallery from photos you already took, prioritize tools that preserve the real vehicle and relight it into the new scene rather than pasting a cutout over a template.",
              ]
            : slug === "shoturo-vs-carbg"
              ? [
                  "Pricing snapshot (verify live plans): Shoturo offers 1 free photo on signup, then one-time plans with photo credits—Casual host is $29.99 for 35 edits (about $0.86 per finished photo)—so a 10-photo Turo or resale gallery costs roughly $9 with included photo credits. CarBG and similar automotive background tools may use per-image credits or package pricing; verify live plans against how many vehicles you refresh per month.",
                  "CarBG centers on car background replacement. Shoturo adds curated automotive scenes, lighting consistency, and batch-friendly multi-angle workflows. If you only need one hero background swap, either lane can work. If you need a full listing gallery from real photos, compare whether the car looks relit into the scene across every angle—not pasted onto a flat template.",
                ]
              : []),
  ];
  const isAutomotiveAlternative = kind === "automotiveListing";
  const comparePath = `/compare/${slug}`;
  const primaryKeyword =
    getPrimaryKeywordForPath(comparePath) ?? `Shoturo vs ${competitorName}`;

  const metaTitle =
    slug === "shoturo-vs-photoroom"
      ? "PhotoRoom Alternative for Car Listings | Shoturo"
      : slug === "shoturo-vs-autofox"
        ? "Autofox Alternative for Car Listings (2026) | Shoturo"
        : slug === "shoturo-vs-motorcut"
          ? "MotorCut Alternative — Car Listing Photos | Shoturo"
          : slug === "shoturo-vs-carbg"
            ? "CarBG Alternative — Car Background Tool | Shoturo"
            : slug === "shoturo-vs-spyne"
              ? "Spyne Alternative for Car Listing Photos | Shoturo"
              : slug === "shoturo-vs-remove-bg"
                ? "remove.bg Alternative for Car Listings | Shoturo"
                : slug === "shoturo-vs-car-studio-ai"
                  ? "Car Studio AI Alternative for Car Listings | Shoturo"
                  : slug === "shoturo-vs-car-photo-booth"
                    ? "Car Photo Booth Alternative for Listings | Shoturo"
                    : primaryKeyword.startsWith("Shoturo vs")
                      ? `${primaryKeyword} (2026) | Shoturo`
                      : isAutomotiveAlternative
                        ? `Shoturo vs ${competitorName}: Car Listing Alternative (2026) | Shoturo`
                        : `Shoturo vs ${competitorName} for Car Listings (2026) | Shoturo`;

  const heroTitle =
    slug === "shoturo-vs-autofox"
      ? "Autofox alternative for car listings"
      : slug === "shoturo-vs-motorcut"
        ? "MotorCut alternative for car listing photos"
        : slug === "shoturo-vs-carbg"
          ? "CarBG alternative for car listing photos"
          : slug === "shoturo-vs-spyne"
            ? "Spyne alternative for car listing photos"
            : slug === "shoturo-vs-photoroom"
              ? "PhotoRoom alternative for car listings"
              : slug === "shoturo-vs-remove-bg"
                ? "remove.bg alternative for car listings"
                : slug === "shoturo-vs-car-studio-ai"
                  ? "Car Studio AI alternative for car listings"
                  : slug === "shoturo-vs-car-photo-booth"
                    ? "Car Photo Booth alternative for car listings"
                    : undefined;

  const metaDescription =
    slug === "shoturo-vs-photoroom"
      ? "PhotoRoom alternative for car listings. Compare Shoturo for real uploads, background edits, lighting, and listing-ready stills on Turo and marketplaces."
      : slug === "shoturo-vs-autofox"
        ? "Autofox alternative for car listings and Turo hosts. Compare Shoturo vs Autofox for real uploads, pay-as-you-go credits (~$1/edit), and listing-ready stills."
        : slug === "shoturo-vs-motorcut"
          ? "MotorCut alternative for car listing photos. Compare real-upload background cleanup, lighting, and pay-as-you-go credits vs automotive listing tools."
          : slug === "shoturo-vs-carbg"
            ? "CarBG alternative for car background replacement on listing photos. Compare Shoturo vs CarBG for real uploads, lighting, batch galleries, and pay-as-you-go credits."
            : slug === "shoturo-vs-spyne"
              ? "Spyne alternative for car listing photos. Compare Shoturo for real uploads and pay-as-you-go credits vs dealer merchandising stacks."
              : slug === "shoturo-vs-remove-bg"
                ? "remove.bg alternative for car listings. Compare generic cutouts with Shoturo's real-upload background and lighting workflow for Turo and marketplaces."
                : isAutomotiveAlternative
                  ? `Looking for a ${competitorName} alternative for Turo or vehicle listing photos? Compare Shoturo for real uploads, background edits, lighting, and listing-ready stills.`
                  : `Compare Shoturo and ${competitorName} for vehicle listing photos. See which option is built for car backgrounds, batch edits, and Turo-ready stills.`;

  const faqs =
    slug === "shoturo-vs-photoroom"
      ? [
          ...buildFaqs(competitorName, kind),
          {
            question: "Is Shoturo more affordable than PhotoRoom for a private seller listing one car?",
            answer:
              "For Turo hosts, private sellers, or anyone with one listing who only needs a handful of edits, Shoturo's free trial photo plus one-time plans (Casual host: $29.99 for 35 credits ≈ $0.86 per finished edit) often cost less than keeping a PhotoRoom subscription active. PhotoRoom can fit better if you already use it for many product categories. Shoturo: about $9 for 10 listing edits; PhotoRoom: often monthly on paid plans—verify current pricing on PhotoRoom's site.",
          },
          {
            question: "PhotoRoom vs Shoturo pricing for 10 car listing photos",
            answer:
              "Shoturo starts with 1 free photo on signup, then charges per finished edit via one-time plans with photo credits—roughly $9 for 10 photos on Casual host ($29.99 / 35 credits), whether you are refreshing a Turo gallery or a private-sale listing. PhotoRoom is often subscription or credit-based for general product photos; monthly cost depends on plan and export limits. Use this page's comparison table for workflow fit, then confirm live competitor pricing before buying.",
          },
        ]
      : slug === "shoturo-vs-spyne"
        ? [
            ...buildFaqs(competitorName, kind),
            {
              question: "What should a small used car dealership expect to pay monthly for AI photo editing?",
              answer:
                "Shoturo starts with 1 free photo on signup; paid plans start at $29.99 with included photo credits (Casual host ≈ $0.86/edit). A Turo host refreshing a gallery might use Casual host; a 50-unit lot with two angles might budget a Fleet or Large fleet plan per refresh wave. Spyne often quotes custom dealer plans built for inventory scale—compare whether you need platform automation or flexible per-photo credits.",
            },
            {
              question: "Is Shoturo cheaper than Spyne for low-volume inventory?",
              answer:
                "Often yes at low volume for Turo hosts, private sellers, and smaller lots: Shoturo's pay-as-you-go packs avoid a standing monthly contract. Spyne makes more sense when dealer merchandising automation and bundled workflow are the main buying reasons. Verify Spyne's current packaging for your listing volume.",
            },
          ]
        : slug === "shoturo-vs-autofox"
      ? [
          ...buildFaqs(competitorName, kind),
          {
            question: "What is the best Autofox alternative?",
            answer:
              "For Turo hosts with one or a few vehicles, compare whether you need dealer-scale Autofox merchandising or pay-as-you-go credits to refresh real photos you already captured. Shoturo focuses on listing presentation on real uploads; verify Autofox's current packaging for your volume.",
          },
          {
            question: "Is Autofox worth it for one Turo listing?",
            answer:
              "Autofox is often discussed in dealer and inventory contexts. If you host one or a few vehicles on Turo, compare whether you need a merchandising platform or flexible credits to refresh real photos you already took. Shoturo fits pay-as-you-go listing galleries; verify Autofox's current packaging for your volume.",
          },
          {
            question: "How much does an Autofox alternative cost for a 10-photo listing gallery?",
            answer:
              "With Shoturo's Casual host plan ($29.99 for 35 credits, about $0.86 per finished edit), a 10-photo Turo or resale gallery costs roughly $9 one-time. Dealer merchandising platforms usually price around inventory volume or contracts, so compare against how many vehicles you actually list. Verify Autofox's current pricing on their site before deciding.",
          },
        ]
      : slug === "shoturo-vs-motorcut"
        ? [
            ...buildFaqs(competitorName, kind),
            {
              question: "What is the best alternative to MotorCut?",
              answer:
                "If you need automotive background cleanup on real listing photos—not synthetic renders—compare MotorCut's current workflow with Shoturo's pay-as-you-go editor for Turo hosts and private sellers.",
            },
            {
              question: "Is MotorCut a good fit for Turo hosts?",
              answer:
                "MotorCut targets automotive listing imagery. Turo hosts often compare it when refreshing one gallery on real photos; check whether you need subscription-style packages or flexible per-photo credits.",
            },
            {
              question: "What should I compare when looking at alternatives to MotorCut?",
              answer:
                "Three things decide it in practice: pricing model (subscription or packages vs pay-as-you-go credits), output realism (does the car look relit into the new scene or pasted onto a template), and batch workflow (can you keep one real vehicle consistent across a multi-angle gallery). Shoturo is built around real uploads with credits from about $0.86 per finished edit; verify MotorCut's current offer for your volume.",
            },
            {
              question: "How much does a MotorCut alternative cost for 10 Turo listing photos?",
              answer:
                "With Shoturo's Casual host plan ($29.99 for 35 credits, about $0.86 per finished edit), a 10-photo Turo gallery costs roughly $9 one-time. MotorCut pricing depends on their current package or subscription model—compare against how often you refresh listings. Verify live MotorCut rates before buying.",
            },
          ]
        : slug === "shoturo-vs-carbg"
          ? [
              ...buildFaqs(competitorName, kind),
              {
                question: "What is the best CarBG alternative?",
                answer:
                  "For Turo hosts and private sellers refreshing real listing photos, compare whether CarBG's background workflow fits your volume or whether pay-as-you-go credits with lighting and batch galleries (Shoturo) match how often you edit. Verify CarBG's current packaging on their site.",
              },
              {
                question: "Is CarBG good for Turo listing photos?",
                answer:
                  "CarBG targets car background replacement, which Turo hosts need when driveways or lots look messy. Compare output realism on your real hero at phone thumbnail size—and whether you need one background swap or a consistent multi-angle gallery.",
              },
              {
                question: "Shoturo vs CarBG pricing for 10 listing photos",
                answer:
                  "Shoturo's Casual host plan ($29.99 for 35 credits, about $0.86 per finished edit) covers a typical 10-photo gallery for roughly $9 one-time. CarBG pricing depends on their current credit or package model—confirm live rates before buying.",
              },
              {
                question: "What should I compare when shortlisting CarBG alternatives?",
                answer:
                  "Pricing shape (per-image credits vs subscription), whether the real vehicle stays believable after background replacement, lighting consistency across angles, and batch workflow for full Turo or resale galleries—not only a single hero cutout.",
              },
            ]
          : buildFaqs(competitorName, kind);

  return {
    slug,
    competitorName,
    kind,
    intro,
    tldr,
    bodyParagraphs,
    tableRows,
    faqs,
    metaTitle,
    metaDescription,
    primaryKeyword,
    heroTitle,
    lastUpdated: COMPARE_PAGES_LAST_UPDATED,
    lastVerifiedAt: raw.lastVerifiedAt ?? COMPARE_PAGES_LAST_UPDATED,
    heroImage: COMPARE_HERO_IMAGES[compareIndex % COMPARE_HERO_IMAGES.length],
    heroImageAlt: `Shoturo workflow example for teams comparing against ${competitorName}`,
    shoturoBestFor: decisionAngles.shoturoBestFor,
    competitorBestFor: decisionAngles.competitorBestFor,
    verifyBeforeBuying: decisionAngles.verifyBeforeBuying,
    sourceLinks: raw.sourceLinks ?? [],
    pricingComparison: raw.pricingComparison,
    sideBySideExamples: raw.sideBySideExamples,
  };
}

const RAW_COMPARE_PAGES: RawComparePage[] = [
  { slug: "shoturo-vs-midjourney", competitorName: "Midjourney", kind: "imageGen" },
  { slug: "shoturo-vs-chatgpt", competitorName: "ChatGPT", kind: "generalLLM" },
  { slug: "shoturo-vs-gemini", competitorName: "Gemini", kind: "generalLLM" },
  { slug: "shoturo-vs-headshot-pro", competitorName: "Headshot Pro", kind: "headshot" },
  { slug: "shoturo-vs-runway", competitorName: "Runway", kind: "videoPlatform" },
  { slug: "shoturo-vs-kling-ai", competitorName: "Kling AI", kind: "videoPlatform" },
  { slug: "shoturo-vs-luma", competitorName: "Luma", kind: "videoPlatform" },
  { slug: "shoturo-vs-pika", competitorName: "Pika", kind: "videoPlatform" },
  { slug: "shoturo-vs-higgsfield", competitorName: "Higgsfield", kind: "videoPlatform" },
  { slug: "shoturo-vs-freepik", competitorName: "Freepik", kind: "designSuite" },
  { slug: "shoturo-vs-krea", competitorName: "Krea", kind: "imageGen" },
  { slug: "shoturo-vs-leonardo-ai", competitorName: "Leonardo AI", kind: "imageGen" },
  { slug: "shoturo-vs-ideogram", competitorName: "Ideogram", kind: "imageGen" },
  {
    slug: "shoturo-vs-stable-diffusion",
    competitorName: "Stable Diffusion",
    kind: "openCommunity",
  },
  {
    slug: "shoturo-vs-magnific",
    competitorName: "Magnific",
    kind: "imageGen",
    competitorOverrides: {
      primaryFocus: "AI upscaling, enhancement, and detail refinement",
    },
  },
  { slug: "shoturo-vs-adobe-firefly", competitorName: "Adobe Firefly", kind: "designSuite" },
  { slug: "shoturo-vs-claude", competitorName: "Claude", kind: "generalLLM" },
  { slug: "shoturo-vs-fal", competitorName: "FAL", kind: "devtools" },
  { slug: "shoturo-vs-replicate", competitorName: "Replicate", kind: "devtools" },
  { slug: "shoturo-vs-getimg", competitorName: "getimg.ai", kind: "aggregator" },
  { slug: "shoturo-vs-canva", competitorName: "Canva", kind: "designSuite" },
  {
    slug: "shoturo-vs-bing-image-creator",
    competitorName: "Bing Image Creator",
    kind: "generalLLM",
  },
  { slug: "shoturo-vs-openart", competitorName: "OpenArt", kind: "aggregator" },
  { slug: "shoturo-vs-meta-ai", competitorName: "Meta AI", kind: "generalLLM" },
  {
    slug: "shoturo-vs-car-photo-booth",
    competitorName: "Car Photo Booth",
    kind: "automotiveListing",
  },
  {
    slug: "shoturo-vs-spyne",
    competitorName: "Spyne",
    kind: "automotiveListing",
    sideBySideExamples: [
      {
        title: "Host gallery refresh without a dealer stack",
        shoturoImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Car listing photo after Shoturo cleanup for Turo hosts",
      },
      {
        title: "Real upload → listing-ready still",
        shoturoImage: "/seo-proof/silverado-after.webp",
        alt: "Pickup listing photo after Shoturo background and lighting",
      },
    ],
    competitorOverrides: {
      primaryFocus: "AI imaging and workflows aimed at dealers and automotive retail",
      batchWorkflow: "Often oriented around inventory scale—confirm current product",
      pricingModel: "Typically custom or contact-sales leaning for dealer workflows",
      freeTier: "Check current trial availability on the vendor site",
      api: "Check current partner or enterprise access",
    },
  },
  {
    slug: "shoturo-vs-car-studio-ai",
    competitorName: "Car Studio AI",
    kind: "automotiveListing",
    competitorOverrides: {
      primaryFocus: "Automotive studio-style imagery and listing presentation workflows",
      preserveVehicle: "Varies—check how synthetic the final look becomes for your workflow",
      batchWorkflow: "Often oriented around inventory volume and repeated dealership output",
      pricingModel: "Usually plan-based or custom—verify current packaging",
      video: "Check current motion or merchandising add-ons",
    },
  },
  {
    slug: "shoturo-vs-autofox",
    competitorName: "Autofox",
    kind: "automotiveListing",
    sourceLinks: [
      { label: "Autofox website", href: "https://www.autofox.ai" },
      { label: "Car background remover", href: "https://shoturo.com/tools/car-photo-background-removal" },
      { label: "Shoturo pricing", href: "https://shoturo.com/pricing" },
    ],
    pricingComparison: {
      rows: [
        {
          label: "Pricing model",
          shoturo: "One-time credit packs (pay-as-you-go)",
          competitor: "Often dealer-focused plans or custom sales—verify on vendor site",
        },
        {
          label: "25 listing edits",
          shoturo: "$29.99 Casual host (about $0.86 per finished photo)",
          competitor: "Typically quoted for inventory volume, not one Turo gallery",
        },
        {
          label: "10-photo Turo gallery",
          shoturo: "About $10 one-time (10 credits from a 25-pack)",
          competitor: "Verify current Autofox packaging for low-volume hosts",
        },
        {
          label: "Monthly subscription",
          shoturo: "None required",
          competitor: "May assume recurring dealer merchandising contracts",
        },
      ],
      footnote:
        "Shoturo prices are current credit packs on shoturo.com/pricing. Autofox pricing changes—confirm live rates before buying.",
    },
    sideBySideExamples: [
      {
        title: "Driveway hero → listing-ready scene",
        shoturoImage: "/seo-proof/cybertruck-after.webp",
        alt: "Turo listing photo after Shoturo background and lighting cleanup",
      },
      {
        title: "Real upload preserved across angles",
        shoturoImage: "/seo-proof/classic-after.webp",
        alt: "Improved car listing photo with consistent presentation",
      },
    ],
    competitorOverrides: {
      primaryFocus: "Automotive listing visuals and dealer-oriented merchandising workflows",
      pricingModel: "Often dealer-focused pricing or custom plans",
      batchWorkflow: "Often built around dealer inventory scale or merchandising packages",
      freeTier: "Verify current trial availability",
      api: "Check partner access and implementation scope",
    },
  },
  {
    slug: "shoturo-vs-motorcut",
    competitorName: "MotorCut",
    kind: "automotiveListing",
    sourceLinks: [
      { label: "MotorCut website", href: "https://www.motorcut.com" },
      { label: "Car background remover", href: "https://shoturo.com/tools/car-photo-background-removal" },
      { label: "Shoturo pricing", href: "https://shoturo.com/pricing" },
    ],
    pricingComparison: {
      rows: [
        {
          label: "Pricing model",
          shoturo: "One-time credit packs (pay-as-you-go)",
          competitor: "Often package or subscription pricing—verify on vendor site",
        },
        {
          label: "25 listing edits",
          shoturo: "$29.99 Casual host (about $0.86 per finished photo)",
          competitor: "Depends on current MotorCut plan or credit bundle",
        },
        {
          label: "10-photo Turo gallery",
          shoturo: "About $10 one-time (10 credits from a 25-pack)",
          competitor: "Compare MotorCut's per-image or monthly cost for your refresh frequency",
        },
        {
          label: "Best for",
          shoturo: "Turo hosts and private sellers with real uploads",
          competitor: "Automotive listing imagery workflows—confirm batch fit",
        },
      ],
      footnote:
        "Shoturo prices are current credit packs on shoturo.com/pricing. MotorCut pricing changes—confirm live rates before buying.",
    },
    sideBySideExamples: [
      {
        title: "Parking-lot capture → cleaner listing scene",
        shoturoImage: "/seo-proof/silverado-after.webp",
        alt: "Car listing photo after Shoturo scene replacement and relighting",
      },
      {
        title: "Before and after on a real Turo upload",
        shoturoImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Before and after car background cleanup for listings",
      },
    ],
    competitorOverrides: {
      primaryFocus: "Automotive photo cleanup and listing imagery",
      easeOfUse: "More guided than raw generators—confirm current workflow depth",
      pricingModel: "Verify whether the current offer is package-based or subscription-led",
      batchWorkflow: "Check how repeated multi-angle sets are handled today",
      carBackgrounds: "Automotive-specific cleanup focus—compare realism and control depth",
    },
  },
  {
    slug: "shoturo-vs-carbg",
    competitorName: "CarBG",
    kind: "automotiveListing",
    sideBySideExamples: [
      {
        title: "Car background swap on a real upload",
        shoturoImage: "/seo-proof/classic-after.webp",
        alt: "Classic car listing photo after Shoturo background replacement",
      },
      {
        title: "Listing-ready scene with matched light",
        shoturoImage: "/seo-proof/cybertruck-after.webp",
        alt: "Vehicle listing photo after Shoturo scene and lighting cleanup",
      },
    ],
    competitorOverrides: {
      primaryFocus: "Car background replacement and automotive scene cleanup",
      carBackgrounds: "Centered on car backgrounds—compare realism and workflow breadth",
      preserveVehicle: "Check how closely the real uploaded vehicle stays intact",
      pricingModel: "Verify current self-serve versus custom pricing",
      free tiers: "Check current trial or starter tier status",
    },
  },
  {
    slug: "shoturo-vs-photoroom",
    competitorName: "PhotoRoom",
    kind: "productCatalog",
    sideBySideExamples: [
      {
        title: "Product cutout lane vs car listing scene",
        shoturoImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Car listing photo after Shoturo background and lighting for marketplaces",
      },
      {
        title: "Real vehicle kept believable",
        shoturoImage: "/seo-proof/silverado-after.webp",
        alt: "Pickup listing photo after Shoturo cleanup for car listings",
      },
    ],
  },
  {
    slug: "shoturo-vs-remove-bg",
    competitorName: "remove.bg",
    kind: "productCatalog",
    sourceLinks: [
      { label: "remove.bg website", href: "https://www.remove.bg" },
      { label: "Car background remover", href: "https://shoturo.com/tools/car-photo-background-removal" },
      { label: "Shoturo pricing", href: "https://shoturo.com/pricing" },
    ],
    sideBySideExamples: [
      {
        title: "Beyond a flat cutout",
        shoturoImage: "/seo-proof/classic-after.webp",
        alt: "Car listing photo after Shoturo scene replacement versus a plain cutout",
      },
      {
        title: "Listing-ready light and scene",
        shoturoImage: "/seo-proof/cybertruck-after.webp",
        alt: "Vehicle photo after Shoturo background and lighting for listings",
      },
    ],
    competitorOverrides: {
      primaryFocus: "Fast background removal and cutouts across many subject types",
      carBackgrounds: "Strong at isolation; weaker at automotive scene realism and relighting",
      preserveVehicle: "Keeps the subject; listing realism depends on what you place behind it",
      pricingModel: "Credits or subscription—verify current remove.bg plans",
      free tiers: "Limited free previews—check current free tier limits",
      batchWorkflow: "API and batch cutouts—confirm automotive listing fit",
    },
  },
  { slug: "shoturo-vs-remini", competitorName: "Remini", kind: "mobileEnhance" },
  { slug: "shoturo-vs-lensa", competitorName: "Lensa", kind: "mobileEnhance" },
];

export const COMPARE_PAGES: ComparePageDef[] = RAW_COMPARE_PAGES.map(buildPage);

const pageBySlug = new Map(COMPARE_PAGES.map((p) => [p.slug, p]));

export function getAllComparePages(): ComparePageDef[] {
  return COMPARE_PAGES;
}

export function getComparePageBySlug(slug: string): ComparePageDef | undefined {
  return pageBySlug.get(slug);
}

export function getCompareSlugs(): string[] {
  return COMPARE_PAGES.map((p) => p.slug);
}

/** Paths without leading slash, for sitemap */
export function getCompareSitePaths(): string[] {
  return ["compare", ...COMPARE_PAGES.map((p) => `compare/${p.slug}`)];
}
