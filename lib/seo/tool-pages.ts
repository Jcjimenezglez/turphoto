import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import {
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";
import {
  buildProgrammaticMarketingPage,
  getDefaultProgrammaticSteps,
} from "@/lib/seo/programmatic-marketing-page";

type ToolSeed = {
  slug: string;
  title: string;
  shortLabel: string;
  benefit: string;
  keyword: string;
};

const TOOL_SEEDS: ToolSeed[] = [
  {
    slug: "photo-enhancer",
    title: "Enhance car listing photos that look flat in search",
    shortLabel: "Photo enhancer",
    benefit: "Brighten flat light, improve clarity, and make your vehicle readable in Turo and marketplace thumbnails.",
    keyword: "car image enhancer",
  },
  {
    slug: "white-background",
    title: "White background car photos for clean listing galleries",
    shortLabel: "White background",
    benefit: "Place your real vehicle on a clean white scene that reads clearly in classified and marketplace thumbnails.",
    keyword: "white background car photo",
  },
  {
    slug: "black-background",
    title: "Black background car photos for premium listing presentation",
    shortLabel: "Black background",
    benefit: "Give hero shots a darker, more premium frame while keeping paint, glass, and wheels believable.",
    keyword: "black background car photo",
  },
  {
    slug: "change-background-color",
    title: "Change car photo background color for listing consistency",
    shortLabel: "Change background color",
    benefit: "Swap weak driveway or lot colors for a deliberate listing palette across your gallery.",
    keyword: "change car photo background color",
  },
  {
    slug: "customize-background",
    title: "Customize car photo backgrounds for listing-ready scenes",
    shortLabel: "Customize background",
    benefit: "Pick scenes and tones that match your brand or marketplace without reshooting the vehicle.",
    keyword: "customize car photo background",
  },
  {
    slug: "add-background",
    title: "Add backgrounds to car listing photos from real uploads",
    shortLabel: "Add background",
    benefit: "Replace empty or weak scenes with listing-ready environments on the photo you already have.",
    keyword: "add background to car photo",
  },
  {
    slug: "edit-with-ai",
    title: "Edit car listing photos with AI—background and lighting in one flow",
    shortLabel: "Edit with AI",
    benefit: "Improve background, light, and presentation on real vehicle uploads without a manual editing stack.",
    keyword: "AI car photo editor",
  },
  {
    slug: "instant-shadows",
    title: "Add realistic shadows to car listing photos",
    shortLabel: "Instant shadows",
    benefit: "Ground the vehicle in the new scene so composite listing photos look like one believable shot.",
    keyword: "car photo shadows",
  },
  {
    slug: "image-resizer",
    title: "Resize car listing photos for Turo, marketplaces, and classifieds",
    shortLabel: "Image resizer",
    benefit: "Export listing dimensions that fit platform requirements without distorting the vehicle.",
    keyword: "resize car listing photos",
  },
  {
    slug: "bulk-resize-images",
    title: "Bulk resize car listing photos for inventory refreshes",
    shortLabel: "Bulk resize",
    benefit: "Resize multiple gallery angles to the same output spec when you refresh a fleet or lot.",
    keyword: "bulk resize car photos",
  },
  {
    slug: "batch-mode",
    title: "Batch edit car listing photos faster",
    shortLabel: "Batch mode",
    benefit: "Apply the same background and lighting direction across multiple real uploads in one session.",
    keyword: "batch car photo editing",
  },
  {
    slug: "blur-background",
    title: "Blur car photo backgrounds to keep focus on the vehicle",
    shortLabel: "Blur background",
    benefit: "Soften distracting driveways and lots while keeping the car sharp in hero thumbnails.",
    keyword: "blur car photo background",
  },
  {
    slug: "image-brightener",
    title: "Brighten dark car listing photos without blowing highlights",
    shortLabel: "Image brightener",
    benefit: "Lift flat or underexposed listing shots so paint and trim read clearly in search.",
    keyword: "brighten car listing photos",
  },
  {
    slug: "car-photo-beautifier",
    title: "Beautify car listing photos for Turo and marketplace galleries",
    shortLabel: "Car photo beautifier",
    benefit: "Polish presentation—background, light, and clarity—on real uploads without changing the vehicle.",
    keyword: "car photo beautifier",
  },
  {
    slug: "transparent-background",
    title: "Transparent background car photos for flexible listing layouts",
    shortLabel: "Transparent background",
    benefit: "Export cutouts when you need PNG flexibility for overlays, ads, or multi-channel listings.",
    keyword: "transparent background car photo",
  },
  {
    slug: "virtual-car-photo-studio",
    title: "Virtual car photo studio for consistent listing galleries",
    shortLabel: "Virtual car photo studio",
    benefit: "Unify backgrounds and lighting across angles so every shot feels like one deliberate gallery.",
    keyword: "virtual car photo studio",
  },
];

function buildStandardToolPage(seed: ToolSeed): MarketingSeoPage {
  return buildProgrammaticMarketingPage({
    slug: seed.slug,
    path: `/tools/${seed.slug}`,
    kind: "tool",
    title: seed.title,
    description: `${seed.benefit}—on the real photo you already have.`,
    metaTitle: `${seed.shortLabel} for Car Listings | Shoturo`,
    metaDescription: `${seed.shortLabel} for car listing photos on real uploads. ${seed.benefit} Try 1 photo free, then plans from $29.99 with photo credits.`,
    primaryKeyword: seed.keyword,
    overviewTitle: `${seed.shortLabel} built for car listings—not generic product shots`,
    overviewBody: [
      `Guests and buyers judge the hero thumbnail in seconds. When ${seed.shortLabel.toLowerCase()} is missing from your workflow, good cars still lose opens because the scene or light looks rushed.`,
      `${seed.benefit} Shoturo keeps the real vehicle in frame and improves presentation in one listing-oriented flow.`,
      "Built for Turo hosts, private sellers, and marketplace posters. Try 1 photo free; then plans from $29.99 include credits for gallery edits.",
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background remover", description: "Start with isolation when the scene hurts trust." },
      { href: "/tools/batch-mode", label: "Batch mode", description: "Refresh multiple listing angles in one session." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "See how cleaner photos help hero shots in search." },
      { href: "/pricing", label: "Pricing", description: "Try 1 photo free; then plans from $29.99 with photo credits." },
    ],
    structuredDataName: seed.shortLabel,
  });
}

/** Rich PhotoRoom mirror page for /tools/background-remover */
function buildBackgroundRemoverPage(): MarketingSeoPage {
  const path = "/tools/background-remover";
  const steps = getDefaultProgrammaticSteps();

  return {
    slug: "background-remover",
    path,
    kicker: "Tool",
    title: "Remove car photo backgrounds that cost listing clicks",
    description:
      "Go from a driveway or lot photo to a listing-ready car image—without a reshoot or a photographer wait.",
    metaTitle: "Car Background Remover for Listings | Shoturo",
    metaDescription:
      "Car background remover for listing photos on real uploads. Isolate the vehicle, replace weak scenes, and relight for trust—try 1 photo free, then plans from $29.99 with photo credits.",
    primaryKeyword: "car image background remover",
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
    examplesTitle: "Where car-photo background removal helps most",
    examples: [
      {
        title: "Private-sale hero image",
        description:
          "Clean up a driveway or lot photo so the first image looks more trustworthy before buyers open the listing.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Private seller car photo before and after background removal",
      },
      {
        title: "Turo-ready upgrade",
        description:
          "Replace a distracting original scene and improve lighting so the same real car feels more polished in search results.",
        beforeImage: "/seo-proof/silverado-before.webp",
        afterImage: "/seo-proof/silverado-after.webp",
        alt: "Turo car photo before and after background removal",
      },
      {
        title: "Marketplace clarity",
        description:
          "Make car selling photos easier to trust when the original background makes the listing feel casual or rushed.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Car selling photo before and after Shoturo cleanup",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      { href: "/tools/change-background-color", label: "Change background color", description: "Swap weak scene colors for a deliberate listing palette." },
      { href: "/tools/white-background", label: "White background", description: "Classic clean hero shots for classified listings." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "See when hosts refresh real listing photos with Shoturo." },
      { href: "/compare/shoturo-vs-photoroom", label: "Shoturo vs PhotoRoom", description: "Compare listing-focused edits with general product-photo tools." },
      { href: "/compare/shoturo-vs-remove-bg", label: "Shoturo vs remove.bg", description: "Compare car listing edits with generic cutout tools." },
      { href: "/pricing", label: "Pricing", description: "Try 1 photo free; then plans from $29.99 with photo credits." },
    ],
    faqItems: [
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
    ],
    structuredData: [
      buildSoftwareApplicationSchema({ name: "Shoturo Background Remover", path }),
      buildHowToSchema(path, steps),
    ],
    stepItems: steps,
    lastUpdated: MARKETING_SEO_LAST_UPDATED,
  };
}

export const RAW_TOOL_PAGES: MarketingSeoPage[] = [
  buildBackgroundRemoverPage(),
  ...TOOL_SEEDS.map(buildStandardToolPage),
];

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
