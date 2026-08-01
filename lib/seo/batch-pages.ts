import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { PHOTOROOM_MIRROR_INVENTORY } from "@/lib/seo/photoroom-mirror-inventory";
import { buildProgrammaticMarketingPage } from "@/lib/seo/programmatic-marketing-page";

const BATCH_LABELS: Record<string, { label: string; summary: string; workflow: string }> = {
  "background-remover": {
    label: "Batch background remover",
    summary: "Remove or replace weak backgrounds across multiple listing angles in one session.",
    workflow: "Upload a gallery set, isolate each vehicle, and apply a consistent scene direction.",
  },
  "change-background-color": {
    label: "Batch background color change",
    summary: "Swap scene colors to a unified palette across inventory or fleet photos.",
    workflow: "Pick a target color or tone, then apply it across exterior angles for gallery consistency.",
  },
  "ai-backgrounds": {
    label: "Batch AI backgrounds",
    summary: "Generate listing-ready background directions for multiple car photos at once.",
    workflow: "Choose a scene style, then run the same background direction across the batch.",
  },
  "ai-shadows": {
    label: "Batch AI shadows",
    summary: "Add matched ground shadows so composite listing photos look grounded.",
    workflow: "Apply shadow settings once, then export believable composites for the full gallery.",
  },
  "adjust-product-photos": {
    label: "Batch adjust listing photos",
    summary: "Tune exposure, contrast, and clarity across a set of vehicle stills.",
    workflow: "Fix flat light and dull contrast on multiple uploads before publishing.",
  },
  "align-product-photos": {
    label: "Batch align listing photos",
    summary: "Standardize framing and orientation across gallery angles.",
    workflow: "Keep hero and 3/4 shots visually aligned so the listing feels intentional.",
  },
  "image-resizer": {
    label: "Batch image resizer",
    summary: "Export multiple listing photos to the same dimensions and aspect ratio.",
    workflow: "Resize a full gallery to Turo, marketplace, or classified specs in one pass.",
  },
  "add-watermark": {
    label: "Batch add watermark",
    summary: "Overlay a dealer or host logo across inventory photos.",
    workflow: "Apply a subtle watermark position consistently—avoid covering the hero subject.",
  },
  "add-text": {
    label: "Batch add text",
    summary: "Add price, promo, or contact text overlays across listing exports.",
    workflow: "Use sparingly on heroes; text overlays can reduce click-through in search feeds.",
  },
  "add-logo": {
    label: "Batch add logo",
    summary: "Brand multiple listing photos with the same logo placement.",
    workflow: "Keep logos small on thumbnails so the vehicle stays the focal point.",
  },
  "add-reflections": {
    label: "Batch add reflections",
    summary: "Enhance floor or surface reflections for studio-style listing presentation.",
    workflow: "Match reflection intensity across angles for a unified virtual-studio look.",
  },
  "add-photo-effects": {
    label: "Batch photo effects",
    summary: "Apply subtle effects that improve presentation without changing the vehicle.",
    workflow: "Prefer light polish over heavy filters—buyers need to trust the real car.",
  },
  "add-photo-filters": {
    label: "Batch photo filters",
    summary: "Apply color grading consistently across a listing gallery.",
    workflow: "Use neutral grades for trust; save stylized filters for marketing extras.",
  },
  "convert-to-jpg": {
    label: "Batch convert to JPG",
    summary: "Export listing sets as JPEG for marketplace and Turo uploads.",
    workflow: "Convert masters after background and lighting edits to platform-friendly JPEGs.",
  },
  "convert-to-png": {
    label: "Batch convert to PNG",
    summary: "Export transparent or lossless PNGs for ads and layered marketing assets.",
    workflow: "Use PNG when you need transparency; JPEG remains default for listing heroes.",
  },
  "convert-to-webp": {
    label: "Batch convert to WebP",
    summary: "Compress gallery exports for fast web delivery without huge file sizes.",
    workflow: "Convert finished edits to WebP for landing pages and hosted galleries.",
  },
};

function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildBatchSubPage(slug: string): MarketingSeoPage {
  const entry = BATCH_LABELS[slug] ?? {
    label: titleCaseSlug(slug),
    summary: `Batch ${titleCaseSlug(slug).toLowerCase()} for car listing photo workflows.`,
    workflow: "Upload multiple real vehicle photos and apply consistent settings across the set.",
  };

  return buildProgrammaticMarketingPage({
    slug,
    path: `/batch/${slug}`,
    kind: "batch",
    title: `${entry.label} for car listing photos`,
    description: `${entry.summary} Built for Turo hosts, private sellers, and inventory refreshes.`,
    metaTitle: `${entry.label} | Batch Car Photo Editing | Shoturo`,
    metaDescription: `${entry.summary} Batch-edit car listing photos on real uploads. Try 1 photo free, then plans from $29.99 with photo credits.`,
    primaryKeyword: `batch ${slug.replace(/-/g, " ")} car photos`,
    overviewTitle: entry.label,
    overviewBody: [
      entry.summary,
      entry.workflow,
      "Shoturo batch workflows start from real vehicle uploads—improve presentation across a gallery without scheduling another shoot.",
    ],
    internalLinks: [
      { href: "/batch", label: "Batch hub", description: "Browse all batch listing-photo workflows." },
      { href: "/tools/batch-mode", label: "Batch mode tool", description: "Edit multiple listing photos in one session." },
      { href: "/tools/background-remover", label: "Background remover", description: "Clean scenes before batch export." },
      { href: "/pricing", label: "Pricing", description: "Credit packs for fleet and inventory refreshes." },
    ],
    structuredDataName: entry.label,
  });
}

export const BATCH_SUB_PAGES: MarketingSeoPage[] =
  PHOTOROOM_MIRROR_INVENTORY.batch.map(buildBatchSubPage);

export const BATCH_HUB_PAGE: MarketingSeoPage = buildProgrammaticMarketingPage({
  slug: "batch",
  path: "/batch",
  kind: "batch",
  title: "Batch edit car listing photos faster",
  description:
    "Background removal, resizing, format conversion, and presentation fixes across multiple real vehicle uploads—built for Turo fleets and inventory refreshes.",
  metaTitle: "Batch Car Photo Editing for Listings | Shoturo",
  metaDescription:
    "Batch-edit car listing photos: backgrounds, shadows, resize, and export. Real uploads for Turo hosts and sellers. Try 1 photo free, then plans from $29.99.",
  primaryKeyword: "batch car photo editing",
  overviewTitle: "Batch workflows for listing galleries—not one-off cutouts",
  overviewBody: [
    "Hosts and sellers rarely fix one photo. Turo fleets, marketplace batches, and lot refreshes need the same background, light, and export spec across every angle.",
    "Shoturo batch pages map common multi-photo jobs—background cleanup, resize, format conversion, and subtle polish—to car listing context.",
    "Pick a batch workflow below, upload your real gallery, and export listing-ready sets the same day.",
  ],
  internalLinks: BATCH_SUB_PAGES.map((page) => ({
    href: page.path,
    label: page.title.replace(" for car listing photos", ""),
    description: page.description.slice(0, 100),
  })),
  structuredDataName: "Batch editing",
});

export function getBatchPages() {
  return [BATCH_HUB_PAGE, ...BATCH_SUB_PAGES];
}

export function getBatchPageBySlug(slug: string) {
  if (slug === "batch") return BATCH_HUB_PAGE;
  return BATCH_SUB_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getBatchSlugs() {
  return ["batch", ...BATCH_SUB_PAGES.map((page) => page.slug)];
}

export function getBatchSitePaths() {
  return getBatchPages().map((page) => page.path);
}
