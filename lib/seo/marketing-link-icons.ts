import type { MarketingNavIcon } from "@/lib/marketing-nav";
import { MARKETING_NAV_GROUPS } from "@/lib/marketing-nav";

/** Direct href → icon map from Product / Solutions mega-menu items. */
const NAV_HREF_ICONS: Record<string, MarketingNavIcon> = {};

for (const group of MARKETING_NAV_GROUPS) {
  for (const column of group.columns) {
    for (const item of column.items) {
      if (item.icon) NAV_HREF_ICONS[item.href] = item.icon;
    }
    if (column.cta?.href) {
      NAV_HREF_ICONS[column.cta.href] = "arrow";
    }
  }
}

const TOOL_SLUG_ICONS: Record<string, MarketingNavIcon> = {
  "background-remover": "eraser",
  "white-background": "image",
  "black-background": "image",
  "transparent-background": "image",
  "blur-background": "image",
  "change-background-color": "wand",
  "customize-background": "wand",
  "add-background": "layers",
  "photo-enhancer": "sparkles",
  "image-brightener": "sun",
  "edit-with-ai": "wand",
  "instant-shadows": "shadow",
  "image-resizer": "crop",
  "bulk-resize-images": "resize",
  "batch-mode": "batch",
  "car-photo-beautifier": "sparkles",
  "virtual-car-photo-studio": "studio",
};

/** Fallback by path prefix (most specific first). */
const PREFIX_ICONS: Array<{ prefix: string; icon: MarketingNavIcon }> = [
  { prefix: "/tools/category/", icon: "grid" },
  { prefix: "/tools/", icon: "product" },
  { prefix: "/tools", icon: "product" },
  { prefix: "/background-library", icon: "layers" },
  { prefix: "/batch", icon: "batch" },
  { prefix: "/platforms/turo", icon: "car" },
  { prefix: "/platforms/", icon: "platform" },
  { prefix: "/use-cases/", icon: "store" },
  { prefix: "/compare/", icon: "compare" },
  { prefix: "/pricing", icon: "file" },
  { prefix: "/product", icon: "product" },
  { prefix: "/blog/", icon: "book" },
  { prefix: "/customer-stories", icon: "users" },
  { prefix: "/glossary", icon: "book" },
];

export function getMarketingNavIconForHref(href: string): MarketingNavIcon {
  const path = href.split("?")[0]?.split("#")[0] ?? href;

  if (NAV_HREF_ICONS[path]) return NAV_HREF_ICONS[path]!;

  const toolMatch = path.match(/^\/tools\/([^/]+)/);
  if (toolMatch?.[1] && TOOL_SLUG_ICONS[toolMatch[1]]) {
    return TOOL_SLUG_ICONS[toolMatch[1]]!;
  }

  for (const { prefix, icon } of PREFIX_ICONS) {
    if (path === prefix || path.startsWith(prefix)) return icon;
  }

  return "file";
}

export function getMarketingNavIconForToolSlug(slug: string): MarketingNavIcon {
  return TOOL_SLUG_ICONS[slug] ?? "product";
}
