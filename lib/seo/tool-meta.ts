import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";

/** Bump when tool landing copy, meta, or examples change materially (sitemap lastmod). */
export const TOOL_PAGES_LAST_UPDATED = "2026-08-05";

/**
 * SERP titles: lead with the p0 PhotoRoom primary (PAGE_PRIMARY_KEYWORDS), not car-qualified long-tail.
 * Validator synonyms in scripts/validate-seo-keywords.ts must still match these strings.
 */
const TOOL_META_TITLES: Record<string, string> = {
  "background-remover": "Background Remover for Car Photos | Shoturo",
  "photo-enhancer": "Photo Enhancer for Car Photos | Shoturo",
  "change-background-color": "Change Background Color for Car Photos | Shoturo",
  "white-background": "White Background for Car Photos | Shoturo",
  "black-background": "Black Background for Car Photos | Shoturo",
  "customize-background": "Customize Background for Car Photos | Shoturo",
  "add-background": "Add Background for Car Photos | Shoturo",
  "edit-with-ai": "Edit with AI for Car Photos | Shoturo",
  "instant-shadows": "Instant Shadows for Car Photos | Shoturo",
  "image-resizer": "Image Resizer for Car Photos | Shoturo",
  "bulk-resize-images": "Bulk Resize Images for Car Photos | Shoturo",
  "batch-mode": "Batch Photo Editor for Car Photos | Shoturo",
  "blur-background": "Blur Background for Car Photos | Shoturo",
  "image-brightener": "Image Brightener for Car Photos | Shoturo",
  "car-photo-beautifier": "Product Beautifier for Car Photos | Shoturo",
  "transparent-background": "Transparent Background for Car Photos | Shoturo",
  "virtual-car-photo-studio": "Virtual Studio for Car Photos | Shoturo",
};

export function getToolMetaTitle(slug: string): string {
  const titled = TOOL_META_TITLES[slug];
  if (titled) return titled;

  const primary = PAGE_PRIMARY_KEYWORDS[`/tools/${slug}`];
  if (!primary) return `Car Photo Tool | Shoturo`;

  const words = primary.split(" ");
  const head = words
    .map((word, index) => {
      if (word === "ai" || word === "AI") return "AI";
      if (index > 0 && (word === "with" || word === "for" || word === "and")) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
  return `${head} for Car Photos | Shoturo`;
}
