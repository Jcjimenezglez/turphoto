import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { getPrimaryKeywordForPath } from "@/lib/seo/keyword-map";
import { PHOTOROOM_MIRROR_INVENTORY } from "@/lib/seo/photoroom-mirror-inventory";
import { buildProgrammaticMarketingPage } from "@/lib/seo/programmatic-marketing-page";

type ToolCategoryDef = {
  slug: string;
  title: string;
  description: string;
  toolSlugs: string[];
  highlights: string[];
};

const TOOL_CATEGORIES: ToolCategoryDef[] = [
  {
    slug: "background-editing",
    title: "AI background editing tools for car photos",
    description:
      "Remove, replace, blur, and customize backgrounds on real vehicle uploads—built for Turo heroes and marketplace thumbnails.",
    toolSlugs: [
      "background-remover",
      "white-background",
      "black-background",
      "change-background-color",
      "customize-background",
      "add-background",
      "blur-background",
      "transparent-background",
    ],
    highlights: [
      "Isolate the real vehicle—not generic product cutouts",
      "Replace weak driveways and lots with listing-ready scenes",
      "White, black, and custom color backgrounds for gallery consistency",
      "Blur or transparent exports when the workflow calls for it",
    ],
  },
  {
    slug: "photo-enhancement",
    title: "AI photo enhancement tools for car photos",
    description:
      "Brighten flat light, beautify presentation, add shadows, and edit with AI on real uploads—without generating synthetic vehicles.",
    toolSlugs: [
      "photo-enhancer",
      "image-brightener",
      "car-photo-beautifier",
      "instant-shadows",
      "edit-with-ai",
      "virtual-car-photo-studio",
    ],
    highlights: [
      "Enhancement tuned for paint, glass, and reflections",
      "Ground shadows that keep composites believable",
      "Virtual studio consistency across gallery angles",
      "AI edits that start from your upload, not a blank canvas",
    ],
  },
  {
    slug: "batch-editing",
    title: "Batch editing tools for car photo galleries",
    description:
      "Edit multiple listing photos in one session—backgrounds, polish, and export specs for Turo fleets and lot refreshes.",
    toolSlugs: ["batch-mode", "bulk-resize-images"],
    highlights: [
      "Apply the same scene direction across a gallery set",
      "Faster refreshes when you manage multiple vehicles",
      "Pairs with /batch workflows for resize and format jobs",
      "Credit-based pricing without a forced subscription",
    ],
  },
  {
    slug: "resize-export",
    title: "Resize and export tools for car photos",
    description:
      "Resize car photos for Turo, marketplaces, and classifieds—single images or bulk exports from the same edited masters.",
    toolSlugs: ["image-resizer", "bulk-resize-images"],
    highlights: [
      "Platform-friendly dimensions without distorting the vehicle",
      "Bulk resize for inventory waves and fleet updates",
      "Export after background and lighting fixes",
      "JPEG-first workflow with PNG and WebP batch options via /batch",
    ],
  },
];

function toolLink(slug: string) {
  const label = slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    href: `/tools/${slug}`,
    label,
    description: `Open the ${label.toLowerCase()} tool for car listing photos.`,
  };
}

function buildToolCategoryPage(def: ToolCategoryDef): MarketingSeoPage {
  const path = `/tools/category/${def.slug}`;
  return buildProgrammaticMarketingPage({
    slug: def.slug,
    path,
    kind: "tool-category",
    pageArchetype: "tool-category",
    title: def.title,
    description: def.description,
    metaTitle: `${def.title.split(" for")[0]} | Shoturo`,
    metaDescription: `${def.description} Browse tools and try 1 photo free, then plans from $29.99 with photo credits.`,
    primaryKeyword: getPrimaryKeywordForPath(path),
    overviewTitle: def.title.split(" for")[0] ?? def.title,
    overviewBody: [
      def.description,
      ...def.highlights.map((item) => `• ${item}`),
      "Pick a tool below to improve real vehicle uploads—background, lighting, and export in one listing-oriented flow.",
    ],
    highlightItems: def.highlights,
    includeExamples: false,
    includeSteps: false,
    internalLinks: [
      { href: "/tools", label: "All tools", description: "Browse the full Shoturo tool index." },
      ...def.toolSlugs.map(toolLink),
      { href: "/pricing", label: "Pricing", description: "Try 1 photo free; then plans from $29.99." },
    ],
    structuredDataName: def.title.split(" for")[0] ?? def.slug,
  });
}

export const TOOL_CATEGORY_PAGES: MarketingSeoPage[] = TOOL_CATEGORIES.map(buildToolCategoryPage);

export const TOOL_CATEGORY_HUB_PAGE: MarketingSeoPage = buildProgrammaticMarketingPage({
  slug: "tool-categories",
  path: "/tool-categories",
  kind: "tool-category",
  title: "Photo editing tools for car photography",
  description:
    "Background editing, photo enhancement, batch workflows, and resize/export—organized for car photography on real uploads.",
  metaTitle: "Photo Editing Tools for Car Photography | Shoturo",
  metaDescription:
    "Browse Shoturo photo editing tools by category: background editing, enhancement, batch, and resize/export for car photos.",
  primaryKeyword: getPrimaryKeywordForPath("/tool-categories"),
  overviewTitle: "Find the right photo fix faster",
  overviewBody: [
    "Distracting backgrounds and flat light make good cars look forgettable in search. Start with the category that matches what is hurting your hero thumbnail.",
    "Each category links to individual tools with car-photography guidance—not generic product-photo workflows.",
    "Inventory mirrors Photoroom category structure adapted for Turo, marketplace, and private-sale listings.",
  ],
  internalLinks: TOOL_CATEGORY_PAGES.map((page) => ({
    href: page.path,
    label: page.overviewTitle ?? page.title,
    description: page.description.slice(0, 100),
  })),
  structuredDataName: "Tool categories",
});

/** Slugs from inventory */
export const TOOL_CATEGORY_SLUGS = PHOTOROOM_MIRROR_INVENTORY.toolCategories;

export function getToolCategoryPages() {
  return TOOL_CATEGORY_PAGES;
}

export function getToolCategoryHubPage() {
  return TOOL_CATEGORY_HUB_PAGE;
}

export function getToolCategoryPageBySlug(slug: string) {
  return TOOL_CATEGORY_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getToolCategorySlugs() {
  return TOOL_CATEGORY_PAGES.map((page) => page.slug);
}

export function getToolCategorySitePaths() {
  return TOOL_CATEGORY_PAGES.map((page) => page.path);
}
