import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import {
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";
import {
  buildProgrammaticMarketingPage,
  getDefaultProgrammaticSteps,
} from "@/lib/seo/programmatic-marketing-page";
import { getToolExamples } from "@/lib/seo/page-visuals";
import { getToolKeywordFaqs } from "@/lib/seo/tool-keyword-faqs";
import { getToolMetaTitle, TOOL_PAGES_LAST_UPDATED } from "@/lib/seo/tool-meta";
import {
  buildBatchModePage,
  buildChangeBackgroundColorPage,
  buildPhotoEnhancerPage,
  buildVirtualStudioPage,
  buildWhiteBackgroundPage,
} from "@/lib/seo/tool-rich-pages";

type ToolSeed = {
  slug: string;
  title: string;
  shortLabel: string;
  benefit: string;
  keyword: string;
  overviewExtra?: string;
  faq1?: { q: string; a: string };
};

type LeanToolPageCopy = {
  examplesTitle: string;
  outcomeBlocks: { title: string; body: string }[];
};

const LEAN_TOOL_PAGE_COPY: Record<string, LeanToolPageCopy> = {
  "black-background": {
    examplesTitle: "Premium black studio heroes from real uploads",
    outcomeBlocks: [
      {
        title: "High-contrast premium frame",
        body: "Place light-colored vehicles on a pure black studio background so the silhouette pops in classified and enthusiast feeds.",
      },
      {
        title: "No studio rental",
        body: "Get a black-studio hero from the driveway or lot photo you already have—soft rim light and ground shadow included.",
      },
      {
        title: "Sports and luxury heroes",
        body: "Black backgrounds work especially well for sports cars and light paint where contrast helps the thumbnail win the click.",
      },
      {
        title: "Real vehicle trust",
        body: "Keep paint, glass, and wheels believable on black—no synthetic car surprises at pickup.",
      },
    ],
  },
  "transparent-background": {
    examplesTitle: "Cutout base for PNG export and overlays",
    outcomeBlocks: [
      {
        title: "PNG flexibility",
        body: "Isolate the car on white for a transparent PNG cutout you can drop into ads, overlays, or multi-channel layouts.",
      },
      {
        title: "Marketing composites",
        body: "Dealer ads and social creatives need a clean cutout—not a cluttered lot behind the vehicle.",
      },
      {
        title: "Same isolation, more formats",
        body: "Start from the same background removal as white-studio heroes, then export PNG when your channel needs transparency.",
      },
      {
        title: "Marketplace heroes",
        body: "For Turo and Marketplace first images, a full scene often converts better—but cutouts power your design stack.",
      },
    ],
  },
  "customize-background": {
    examplesTitle: "Brand-matched listing scenes on real photos",
    outcomeBlocks: [
      {
        title: "Fleet brand personality",
        body: "Pick scene tones that match your host or lot brand instead of random driveway colors across the gallery.",
      },
      {
        title: "Mixed inventory consistency",
        body: "Apply one customized scene direction across SUVs, sedans, and trucks so search results look intentional.",
      },
      {
        title: "No reshoot required",
        body: "Customize the background on photos you already captured—publish the same day.",
      },
      {
        title: "Real car, your scene",
        body: "Shoturo keeps the actual vehicle in frame while you choose the listing environment.",
      },
    ],
  },
  "add-background": {
    examplesTitle: "Weak lot to listing-ready scene",
    outcomeBlocks: [
      {
        title: "Empty scene to listing environment",
        body: "Replace a weak or empty lot with a deliberate listing-ready background on the photo you already have.",
      },
      {
        title: "Beyond simple removal",
        body: "Adding a background places the vehicle in a full scene with matched light—not just a cutout on white.",
      },
      {
        title: "Trust at thumbnail size",
        body: "Buyers decide on the hero before they read price. A proper listing scene beats a cluttered original lot.",
      },
      {
        title: "Same day publishing",
        body: "Refresh heroes without scheduling another shoot when the car is fine but the scene is not.",
      },
    ],
  },
  "edit-with-ai": {
    examplesTitle: "One AI pass: scene and light on real uploads",
    outcomeBlocks: [
      {
        title: "Background and light together",
        body: "Fix weak scenes and flat lighting in one listing-oriented AI workflow—no manual cutout stack.",
      },
      {
        title: "Conservative listing edits",
        body: "Improve presentation on the real car instead of generating a synthetic vehicle buyers will not receive.",
      },
      {
        title: "Faster than reshooting",
        body: "When framing is fine but the whole photo looks rushed, AI editing polishes scene and clarity together.",
      },
      {
        title: "Built for marketplaces",
        body: "Turo hosts and private sellers use AI editing to refresh heroes before they publish.",
      },
    ],
  },
  "instant-shadows": {
    examplesTitle: "Grounded listing scenes with contact shadows",
    outcomeBlocks: [
      {
        title: "No floating cutout look",
        body: "Matched ground shadows anchor the vehicle in the new listing scene so composites look photographed—not pasted.",
      },
      {
        title: "Trust on hero thumbnails",
        body: "Floating cars without tire contact are a common trust killer on marketplace heroes.",
      },
      {
        title: "Scene swap with grounding",
        body: "Replace the weak background and add natural contact shadow in one listing-ready pass.",
      },
      {
        title: "Real vehicle fidelity",
        body: "Shadows follow the actual wheels and stance on your upload—paint and glass stay believable.",
      },
    ],
  },
  "blur-background": {
    examplesTitle: "Sharp car, soft background on real photos",
    outcomeBlocks: [
      {
        title: "Focus on the vehicle",
        body: "Keep the car sharp while softening distracting driveways, bushes, or waterfront clutter behind it.",
      },
      {
        title: "When blur beats replacement",
        body: "Blur when the scene is almost fine. Replace when signs, other cars, or lot clutter steal attention.",
      },
      {
        title: "Natural depth of field",
        body: "Background blur mimics a professional lens so buyers focus on paint and trim—not the environment.",
      },
      {
        title: "Hero thumbnail clarity",
        body: "A soft background helps dark and light paint read clearly at phone thumbnail size.",
      },
    ],
  },
  "image-brightener": {
    examplesTitle: "Dark driveway to readable listing light",
    outcomeBlocks: [
      {
        title: "Lift underexposed captures",
        body: "Brighten dark driveway and garage shots so paint and trim read clearly—same location, better exposure.",
      },
      {
        title: "Without blowing highlights",
        body: "Lift shadows on paint and trim while watching hood highlights before you export for Turo or Marketplace.",
      },
      {
        title: "Night and garage heroes",
        body: "Phone captures in low light often need a brightness lift before they work as listing thumbnails.",
      },
      {
        title: "Same scene, brighter car",
        body: "Image brightener keeps the original background and makes the vehicle legible in search.",
      },
    ],
  },
  "car-photo-beautifier": {
    examplesTitle: "Scene and light polish in one pass",
    outcomeBlocks: [
      {
        title: "Full presentation polish",
        body: "Beautify combines scene cleanup, light balance, and clarity when you need a faster single-step refresh.",
      },
      {
        title: "Lot to listing-ready",
        body: "Turn a cluttered lot photo into a listing-ready hero with matched scene and light on the same truck.",
      },
      {
        title: "One pass, real upload",
        body: "No separate background removal and enhancement steps—polish presentation on the photo you already have.",
      },
      {
        title: "Real vehicle guarantee",
        body: "Beautify improves how the car looks in the listing—not what car buyers will receive.",
      },
    ],
  },
};

const LEAN_TOOL_SEEDS: ToolSeed[] = [
  {
    slug: "black-background",
    title: "Black background car photos for premium listing presentation",
    shortLabel: "Black background",
    benefit: "Give hero shots a darker, more premium frame while keeping paint, glass, and wheels believable.",
    keyword: "black background car photo",
    overviewExtra:
      "Black backgrounds work especially well for light-colored vehicles and sports cars where contrast helps the silhouette read in classified grids.",
    faq1: {
      q: "When should I use a black background on a car listing?",
      a: "Use black when you want a premium hero for luxury, sports, or light paint colors—especially on private-sale and enthusiast marketplaces.",
    },
  },
  {
    slug: "customize-background",
    title: "Customize car photo backgrounds for listing-ready scenes",
    shortLabel: "Customize background",
    benefit: "Pick scenes and tones that match your brand or marketplace without reshooting the vehicle.",
    keyword: "customize car photo background",
    overviewExtra:
      "Customization matters when you operate a branded host fleet or indie lot and need the same scene personality across SUVs, sedans, and trucks.",
    faq1: {
      q: "Can I customize backgrounds for a mixed vehicle fleet?",
      a: "Yes. Pick a scene tone that fits your brand, then apply it across different body styles on real uploads.",
    },
  },
  {
    slug: "add-background",
    title: "Add backgrounds to car listing photos from real uploads",
    shortLabel: "Add background",
    benefit: "Replace empty or weak scenes with listing-ready environments on the photo you already have.",
    keyword: "add background to car photo",
    overviewExtra:
      "Adding a background differs from simple removal—you are placing the vehicle into a deliberate listing scene with matched light.",
    faq1: {
      q: "What is the difference between adding and removing a background?",
      a: "Removal isolates the car. Adding a background places it in a new listing-ready scene—what most sellers need for trust.",
    },
  },
  {
    slug: "edit-with-ai",
    title: "Edit car listing photos with AI—background and lighting in one flow",
    shortLabel: "Edit with AI",
    benefit: "Improve background, light, and presentation on real vehicle uploads without a manual editing stack.",
    keyword: "AI car photo editor",
    overviewExtra:
      "Listing edits should stay conservative: improve scene and light on the real car instead of generating a synthetic vehicle buyers will not receive.",
    faq1: {
      q: "Is Shoturo an AI car photo editor for listings?",
      a: "Yes. Shoturo uses AI to improve background and lighting on photos you upload—built for Turo, marketplaces, and private sales.",
    },
  },
  {
    slug: "instant-shadows",
    title: "Add realistic shadows to car listing photos",
    shortLabel: "Instant shadows",
    benefit: "Ground the vehicle in the new scene so composite listing photos look like one believable shot.",
    keyword: "car photo shadows",
    overviewExtra:
      "Floating cars without ground contact are a common trust killer on marketplace heroes. Matched shadows anchor the vehicle in the new scene.",
    faq1: {
      q: "Why do car listing photos need shadows after background replacement?",
      a: "Matched ground shadows make composite photos look photographed—not pasted—which improves buyer trust on heroes and 3/4 shots.",
    },
  },
  {
    slug: "image-resizer",
    title: "Resize car listing photos for Turo, marketplaces, and classifieds",
    shortLabel: "Image resizer",
    benefit: "Export listing dimensions that fit platform requirements without distorting the vehicle.",
    keyword: "resize car listing photos",
    overviewExtra:
      "Resize after background and lighting fixes so you export one master edit to Turo, Facebook Marketplace, and classified aspect ratios.",
    faq1: {
      q: "What size should car listing photos be for Turo?",
      a: "See the Turo photo size guide in our blog for crop-safe zones; resize exports after your scene and light edits are final.",
    },
  },
  {
    slug: "bulk-resize-images",
    title: "Bulk resize car listing photos for inventory refreshes",
    shortLabel: "Bulk resize images",
    benefit: "Resize multiple gallery angles to the same output spec when you refresh a fleet or lot.",
    keyword: "bulk resize car photos",
    overviewExtra:
      "Bulk resize pairs with batch editing: fix presentation first, then export every angle to the same pixel dimensions for upload.",
    faq1: {
      q: "Can I bulk resize a full Turo gallery?",
      a: "Yes. Process multiple angles to consistent dimensions after background and lighting edits—see /batch/image-resizer for workflow detail.",
    },
  },
  {
    slug: "blur-background",
    title: "Blur car photo backgrounds to keep focus on the vehicle",
    shortLabel: "Blur background",
    benefit: "Soften distracting driveways and lots while keeping the car sharp in hero thumbnails.",
    keyword: "blur car photo background",
    overviewExtra:
      "Background blur is useful when you want to keep the original location feel but reduce clutter that competes with the vehicle in search.",
    faq1: {
      q: "Should I blur or replace a cluttered driveway background?",
      a: "Blur when the scene is almost fine. Replace when clutter, signs, or other cars steal attention from your hero.",
    },
  },
  {
    slug: "image-brightener",
    title: "Brighten dark car listing photos without blowing highlights",
    shortLabel: "Image brightener",
    benefit: "Lift flat or underexposed listing shots so paint and trim read clearly in search.",
    keyword: "brighten car listing photos",
    overviewExtra:
      "Night driveway and garage captures often need brightness lifts before they work as Turo heroes—brighten before you publish.",
    faq1: {
      q: "How do I brighten a dark car photo for a listing?",
      a: "Upload the dark original, lift exposure while watching hood highlights, and preview at phone thumbnail size before export.",
    },
  },
  {
    slug: "car-photo-beautifier",
    title: "Beautify car listing photos for Turo and marketplace galleries",
    shortLabel: "Car photo beautifier",
    benefit: "Polish presentation—background, light, and clarity—on real uploads without changing the vehicle.",
    keyword: "product beautifier",
    overviewExtra:
      "Beautify combines scene cleanup, light balance, and clarity in one pass when you need a faster single-step refresh.",
    faq1: {
      q: "What does car photo beautify mean for listings?",
      a: "It means improving overall presentation—background, lighting, and clarity—while keeping the real vehicle buyers will receive.",
    },
  },
  {
    slug: "transparent-background",
    title: "Transparent background car photos for flexible listing layouts",
    shortLabel: "Transparent background",
    benefit: "Export cutouts when you need PNG flexibility for overlays, ads, or multi-channel listings.",
    keyword: "transparent background car photo",
    overviewExtra:
      "PNG cutouts help marketing overlays and dealer ads; most marketplace heroes still need a deliberate background for trust.",
    faq1: {
      q: "When do I need a transparent background car photo?",
      a: "Use PNG cutouts for ads, composites, and design layouts. For Turo and Marketplace heroes, a full scene usually converts better.",
    },
  },
];

function mergeToolFaqs(
  slug: string,
  base: { question: string; answer: string }[]
): { question: string; answer: string }[] {
  const keywordFaqs = getToolKeywordFaqs(slug);
  const seen = new Set(base.map((item) => item.question.toLowerCase()));
  const merged = [...base];
  for (const item of keywordFaqs) {
    if (seen.has(item.question.toLowerCase())) continue;
    merged.push(item);
    seen.add(item.question.toLowerCase());
  }
  return merged.slice(0, 6);
}

function buildLeanToolPage(seed: ToolSeed): MarketingSeoPage {
  const pageCopy = LEAN_TOOL_PAGE_COPY[seed.slug];
  const defaultOutcomeBlocks = [
    {
      title: seed.benefit,
      body: seed.overviewExtra ?? seed.benefit,
    },
    {
      title: "Same day publishing",
      body: "Refresh heroes and gallery angles without scheduling another shoot.",
    },
    {
      title: "Real vehicle trust",
      body: "Keep paint, glass, and wheels believable—no synthetic car surprises at pickup.",
    },
    {
      title: "Gallery consistency",
      body: "Apply the same scene direction across hero, 3/4, and profile angles.",
    },
  ];

  return buildProgrammaticMarketingPage({
    slug: seed.slug,
    path: `/tools/${seed.slug}`,
    kind: "tool",
    pageArchetype: "tool-lean",
    title: seed.title,
    description: `${seed.benefit}—on the real photo you already have.`,
    metaTitle: getToolMetaTitle(seed.slug),
    metaDescription: `${seed.shortLabel} for car listing photos on real uploads. ${seed.benefit} Try 1 photo free, then plans from $29.99 with photo credits.`,
    overviewTitle: `${seed.shortLabel} for car listings—not generic product shots`,
    overviewBody: [
      `Guests and buyers judge the hero thumbnail in seconds. Weak scenes and flat light make good ${seed.shortLabel.toLowerCase()} workflows essential for listing CTR.`,
      seed.benefit,
      seed.overviewExtra ??
        "Shoturo keeps the real vehicle in frame and improves presentation in one listing-oriented flow.",
      "Built for Turo hosts, private sellers, and marketplace posters. Try 1 photo free; then plans from $29.99 include credits for gallery edits.",
    ],
    highlightItems: [
      seed.shortLabel,
      "Real vehicle uploads only",
      "Listing-ready exports",
      "Try 1 photo free",
    ],
    examples: getToolExamples(seed.slug),
    examplesTitle: pageCopy?.examplesTitle,
    stepItems: getDefaultProgrammaticSteps().slice(0, 3),
    outcomeBlocks: pageCopy?.outcomeBlocks ?? defaultOutcomeBlocks,
    internalLinks: [
      { href: "/tools/background-remover", label: "Background remover", description: "Start with scene cleanup." },
      { href: "/tools/photo-enhancer", label: "Photo enhancer", description: "Fix flat light on heroes." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "Host gallery guidance." },
      { href: "/pricing", label: "Pricing", description: "Credit packs from $29.99." },
    ],
    faqItems: mergeToolFaqs(
      seed.slug,
      [
        seed.faq1 ?? {
          q: `How does ${seed.shortLabel.toLowerCase()} help car listing photos?`,
          a: seed.benefit,
        },
        {
          question: "Can I try Shoturo before buying credits?",
          answer: "Yes. Sign up for 1 free photo on signup, then choose a plan from $29.99 with photo credits.",
        },
        {
          question: "Who is this workflow best for?",
          answer:
            "Turo hosts, private sellers, marketplace posters, and smaller inventory teams refreshing real uploads.",
        },
        {
          question: "Does this change the actual vehicle?",
          answer:
            "No. Shoturo improves scene and light on the car you upload—it does not generate a different vehicle.",
        },
      ].map((item) => ("q" in item ? { question: item.q, answer: item.a } : item))
    ),
    structuredDataName: seed.shortLabel,
    lastUpdated: TOOL_PAGES_LAST_UPDATED,
  });
}

function buildBackgroundRemoverPage(): MarketingSeoPage {
  const path = "/tools/background-remover";
  const steps = getDefaultProgrammaticSteps();
  const examples = getToolExamples("background-remover") ?? [];

  return {
    slug: "background-remover",
    path,
    pageArchetype: "tool-rich",
    kicker: "Tool",
    title: "Remove car photo backgrounds that cost listing clicks",
    description:
      "Go from a driveway or lot photo to a listing-ready car image—without a reshoot or a photographer wait.",
    metaTitle: getToolMetaTitle("background-remover"),
    metaDescription:
      "Background remover for car photos on real uploads. Isolate the vehicle, replace weak scenes, and relight for trust—try 1 photo free, then plans from $29.99 with photo credits.",
    overviewTitle: "Car background remover for listing photos—not generic cutouts",
    overviewBody: [
      "Guests and buyers judge the hero thumbnail in seconds. A cluttered driveway or busy lot steals attention from the car, so strong vehicles still lose opens before anyone reads the price.",
      "Manual cutouts and photographer reshoots slow gallery refreshes. A car background remover built for listings cleans the scene on the photo you already have, so you can publish faster—often the same day.",
      "Clean, consistent car listing photos build trust across Turo, Marketplace, and private-sale feeds. Isolate the vehicle, replace the weak scene, and keep paint and glass believable.",
      "Built for Turo hosts, private sellers, and marketplace posters who need better presentation on real uploads. Try 1 photo free; then plans from $29.99 include credits for gallery edits.",
    ],
    highlightItems: [
      "Car background removal with automotive relighting",
      "Remove and replace weak listing scenes on real uploads",
      "Gallery consistency across exterior angles",
      "1 free photo on signup, then paid plans with photo credits",
    ],
    examplesKicker: "Examples",
    examplesTitle: "Background remover to white studio on real car photos",
    examples,
    internalLinksTitle: "Related pages",
    internalLinks: [
      { href: "/tools/change-background-color", label: "Change background color", description: "Swap weak scene colors for a deliberate listing palette." },
      { href: "/tools/white-background", label: "White background", description: "Classic clean hero shots for classified listings." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "See when hosts refresh real listing photos with Shoturo." },
      { href: "/compare/shoturo-vs-photoroom", label: "Shoturo vs PhotoRoom", description: "Compare listing-focused edits with general product-photo tools." },
      { href: "/compare/shoturo-vs-remove-bg", label: "Shoturo vs remove.bg", description: "Compare car listing edits with generic cutout tools." },
      { href: "/pricing", label: "Pricing", description: "Try 1 photo free; then plans from $29.99 with photo credits." },
    ],
    faqItems: mergeToolFaqs("background-remover", [
      {
        question: "What is the best car background remover for Turo listing photos?",
        answer:
          "The best car background remover for Turo keeps your real vehicle intact while cleaning up the scene and light. Shoturo is built for listing photos on real uploads—not generic product cutouts.",
      },
      {
        question: "What is the difference between background removal and background replacement?",
        answer:
          "Background removal isolates the subject. Background replacement goes further by putting the vehicle in a new listing-ready scene with matched lighting—what most Turo hosts and Marketplace sellers need.",
      },
      {
        question: "Can I remove a car background online?",
        answer:
          "Yes. Upload a real car photo, choose a cleaner scene or background direction, and export a listing-ready image without using a manual background eraser.",
      },
      {
        question: "How much does Shoturo cost for car background removal?",
        answer:
          "Try 1 photo free on signup. Paid plans start at $29.99 and include photo credits for listing edits—ideal when you need a gallery upgrade without a dealer contract.",
      },
    ]),
    outcomeBlocks: [
      {
        title: "Remove the background that costs the open",
        body: "Buyers decide on your photo before they read price or trim. A background remover isolates the car on a clean white studio background so the vehicle wins the click.",
      },
      {
        title: "Isolate the car, publish the same day",
        body: "Skip photographer scheduling when the vehicle is fine but the cluttered scene is not—remove the driveway or lot and export a white-studio cutout from the upload you already have.",
      },
      {
        title: "White studio consistency across the gallery",
        body: "Apply the same removed-background / white-studio look across hero, 3/4, and profile angles so the listing looks deliberate.",
      },
      {
        title: "Real car after background removal",
        body: "Keep paint, glass, and wheels believable after you remove the original scene—no synthetic car surprises at pickup.",
      },
    ],
    structuredData: [
      buildSoftwareApplicationSchema({ name: "Shoturo Background Remover", path }),
      buildHowToSchema(path, steps),
    ],
    stepItems: steps,
    lastUpdated: TOOL_PAGES_LAST_UPDATED,
  };
}

const RICH_TOOL_BUILDERS: Record<string, () => MarketingSeoPage> = {
  "photo-enhancer": buildPhotoEnhancerPage,
  "change-background-color": buildChangeBackgroundColorPage,
  "white-background": buildWhiteBackgroundPage,
  "virtual-car-photo-studio": buildVirtualStudioPage,
  "batch-mode": buildBatchModePage,
};

export const RAW_TOOL_PAGES: MarketingSeoPage[] = [
  buildBackgroundRemoverPage(),
  ...LEAN_TOOL_SEEDS.filter((seed) => !RICH_TOOL_BUILDERS[seed.slug]).map(buildLeanToolPage),
  ...Object.values(RICH_TOOL_BUILDERS).map((builder) => builder()),
].sort((a, b) => a.path.localeCompare(b.path));

export function getRawToolPages() {
  return RAW_TOOL_PAGES;
}

export function getRawToolPageBySlug(slug: string) {
  return RAW_TOOL_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getRawToolSlugs() {
  return RAW_TOOL_PAGES.map((page) => page.slug);
}

export function getRawToolSitePaths() {
  return RAW_TOOL_PAGES.map((page) => page.path);
}
