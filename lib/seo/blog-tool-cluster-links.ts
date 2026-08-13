import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";

type ClusterLink = { href: string; label: string; description: string };

/** Tool pages to surface on blog posts that share keyword clusters (commercial intent). */
const TOOL_LINK_COPY: Record<string, ClusterLink> = {
  "/tools/background-remover": {
    href: "/tools/background-remover",
    label: "Background remover",
    description: "Remove or replace weak backgrounds on real vehicle listing photos.",
  },
  "/tools/white-background": {
    href: "/tools/white-background",
    label: "White background",
    description: "Classified and marketplace heroes on a clean white studio scene.",
  },
  "/tools/change-background-color": {
    href: "/tools/change-background-color",
    label: "Change background color",
    description: "Swap weak driveway or lot scenes for a deliberate listing palette.",
  },
  "/tools/add-background": {
    href: "/tools/add-background",
    label: "Add background",
    description: "Place the vehicle in a full listing-ready scene on the photo you have.",
  },
  "/tools/photo-enhancer": {
    href: "/tools/photo-enhancer",
    label: "Photo enhancer",
    description: "Fix flat light and clarity on the same background—no scene swap required.",
  },
  "/tools/image-brightener": {
    href: "/tools/image-brightener",
    label: "Image brightener",
    description: "Lift dark driveway and garage shots before you publish the hero.",
  },
  "/tools/edit-with-ai": {
    href: "/tools/edit-with-ai",
    label: "Edit with AI",
    description: "Background and lighting cleanup in one listing-oriented workflow.",
  },
  "/tools/virtual-car-photo-studio": {
    href: "/tools/virtual-car-photo-studio",
    label: "Virtual studio",
    description: "Consistent gallery scenes across exterior angles without a reshoot.",
  },
  "/tools/batch-mode": {
    href: "/tools/batch-mode",
    label: "Batch photo editor",
    description: "Apply the same scene direction across a full vehicle gallery.",
  },
  "/tools/image-resizer": {
    href: "/tools/image-resizer",
    label: "Image resizer",
    description: "Export Turo and marketplace dimensions after your edits are final.",
  },
  "/tools/bulk-resize-images": {
    href: "/tools/bulk-resize-images",
    label: "Bulk resize images",
    description: "Resize every gallery angle to the same output spec for upload.",
  },
};

/** Blog slug → tool paths to prepend when not already linked. */
const BLOG_TOOL_CLUSTER_PATHS: Record<string, string[]> = {
  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace": [
    "/tools/change-background-color",
  ],
  "turo-listing-photos-click-through-and-bookings": ["/tools/photo-enhancer"],
  "turo-listing-photo-mistakes-that-cost-clicks": [
    "/tools/photo-enhancer",
    "/tools/image-brightener",
  ],
  "turo-listing-photos-complete-guide-2026": [
    "/tools/photo-enhancer",
    "/tools/virtual-car-photo-studio",
  ],
  "turo-listing-photo-size-and-crop-safe-zone": [
    "/tools/image-resizer",
    "/tools/bulk-resize-images",
  ],
  "turo-photos-more-bookings-less-editing": ["/tools/photo-enhancer"],
  "car-background-removal-for-listings": ["/tools/white-background"],
  "edit-car-photos-for-facebook-marketplace": ["/tools/image-brightener"],
  "tips-for-selling-a-car-on-facebook-marketplace": ["/tools/image-brightener"],
  "how-to-enhance-car-listing-photos": ["/tools/photo-enhancer"],
  "remove-background-from-car-photo-guide": ["/tools/white-background"],
  "photoroom-alternative-for-car-listings": [
    "/tools/edit-with-ai",
    "/tools/photo-enhancer",
  ],
  "car-photo-background-changer-guide": ["/tools/add-background"],
  "best-ai-photo-editing-software-for-turo-hosts-2026": [
    "/tools/photo-enhancer",
    "/tools/virtual-car-photo-studio",
    "/tools/batch-mode",
  ],
  "best-ai-photo-editor-for-car-photos-2026": [
    "/tools/edit-with-ai",
    "/tools/photo-enhancer",
    "/tools/background-remover",
  ],
};

export function mergeBlogToolClusterLinks(page: MarketingSeoPage): MarketingSeoPage {
  const paths = BLOG_TOOL_CLUSTER_PATHS[page.slug];
  if (!paths?.length) return page;

  const existing = new Set((page.internalLinks ?? []).map((link) => link.href));
  const prepend: ClusterLink[] = [];

  for (const path of paths) {
    if (existing.has(path)) continue;
    const copy = TOOL_LINK_COPY[path];
    if (!copy) continue;
    prepend.push(copy);
    existing.add(path);
  }

  if (!prepend.length) return page;

  return {
    ...page,
    internalLinks: [...prepend, ...(page.internalLinks ?? [])],
  };
}
