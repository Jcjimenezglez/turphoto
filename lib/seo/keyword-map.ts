/**
 * Target keyword → URL map for Shoturo SEO.
 * Steal proven PhotoRoom commercial head terms as primaries; car photography is on-page context.
 * One PRIMARY keyword per marketing URL. Use for internal linking, GSC, and content briefs.
 */

export type KeywordIntent = "solution" | "problem" | "comparison" | "local";

/** P0 = ship now; P1 = high-value expansion; P2 = long-tail / deprecated / support copy */
export type KeywordPriority = "p0" | "p1" | "p2";

export type KeywordCluster =
  | "tool-background"
  | "tool-enhance"
  | "tool-studio"
  | "listing-core"
  | "platform-turo"
  | "platform-marketplace"
  | "platform-classifieds"
  | "role-dealer"
  | "role-private-seller"
  | "affordability"
  | "sell-portal-photos"
  | "comparison"
  | "problem"
  | "local"
  | "brand";

export type KeywordTarget = {
  keyword: string;
  intent: KeywordIntent;
  /** Path starting with / */
  targetPath: string;
  priority: KeywordPriority;
  cluster?: KeywordCluster;
  /** Exactly one P0 PRIMARY per targetPath in SEO_KEYWORD_MAP */
  isPrimary?: boolean;
  notes?: string;
};

/** Canonical primary keyword per marketing URL (source of truth). */
export const PAGE_PRIMARY_KEYWORDS: Record<string, string> = {
  "/": "ai photo editor and listing studio for car photography",
  "/product": "step by step ai photo editor car listing",
  "/tools": "ai photo editor",
  "/tools/category/background-editing": "background editing",
  "/tools/category/photo-enhancement": "photo enhancement",
  "/tools/category/batch-editing": "batch editing",
  "/tools/category/resize-export": "resize export",
  "/tool-categories": "photo editing tools",
  "/use-cases/vehicle-listing-photos": "vehicle listing photos",
  "/use-cases/sell-car-online": "sell car online photos",
  "/use-cases/marketplace-listings": "marketplace listing photos",
  "/use-cases/dealer-inventory-photos": "dealer inventory photos",
  "/use-cases/ecommerce-product-photos": "e-commerce listing photos",
  "/use-cases/carmax-sell-car-photos": "photos before selling to CarMax",
  "/use-cases/carvana-sell-car-photos": "photos before selling to Carvana",
  "/use-cases/indie-used-car-lots": "indie used car lot listing photos",
  "/use-cases/side-hustle-hosts": "side hustle host listing photos",
  "/use-cases/car-flippers-wholesale": "car flipper listing photos",
  "/use-cases/dealership-dms": "dealership DMS photo workflow",
  "/use-cases/automotive-photographers": "automotive photographer listing photos",
  "/tools/background-remover": "background remover",
  "/tools/change-background-color": "change background color",
  "/tools/photo-enhancer": "photo enhancer",
  "/tools/white-background": "white background",
  "/tools/black-background": "black background",
  "/tools/customize-background": "customize background",
  "/tools/add-background": "add background",
  "/tools/edit-with-ai": "edit with ai",
  "/tools/instant-shadows": "instant shadows",
  "/tools/image-resizer": "image resizer",
  "/tools/bulk-resize-images": "bulk resize images",
  "/tools/batch-mode": "batch photo editor",
  "/tools/blur-background": "blur background",
  "/tools/image-brightener": "image brightener",
  "/tools/car-photo-beautifier": "product beautifier",
  "/tools/transparent-background": "transparent background",
  "/tools/virtual-car-photo-studio": "virtual studio",
  "/batch": "batch photo editor for car photos",
  "/glossary": "car listing photo glossary",
  "/background-library": "background library car photos",
  "/customer-stories": "customer stories car listings",
  "/platforms/turo": "Turo listing photos",
  "/platforms/facebook-marketplace": "Facebook Marketplace car photos",
  "/platforms/ebay": "eBay car listing pictures",
  "/platforms/cargurus": "CarGurus listing photos",
  "/platforms/autotrader": "Autotrader listing photos",
  "/platforms/craigslist-cars": "Craigslist car photos",
  "/platforms/shopify": "Shopify product photos",
  "/platforms/amazon": "Amazon listing photos",
  "/platforms/cars-com": "Cars.com listing photos",
  "/compare/shoturo-vs-photoroom": "PhotoRoom alternative",
  "/compare/shoturo-vs-spyne": "Spyne alternative",
  "/compare/shoturo-vs-carbg": "CarBG alternative",
  "/compare/shoturo-vs-canva": "Shoturo vs Canva",
  "/compare/shoturo-vs-autofox": "Autofox alternative",
  "/compare/shoturo-vs-motorcut": "MotorCut alternative",
  "/compare/shoturo-vs-remove-bg": "remove.bg alternative",
  "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026": "best ai photo editor for car listings",
  "/blog/turo-listing-photo-checklist-for-hosts": "Turo listing photo checklist",
  "/blog/turo-listing-photos-click-through-and-bookings": "improve Turo listing photos",
  "/blog/turo-listing-photo-mistakes-that-cost-clicks": "Turo host photo mistakes",
  "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace":
    "remove background from car photo for turo and marketplace",
  "/blog/car-photo-editor-pricing-private-seller-vs-dealership": "ai photo editor pricing private sellers dealerships",
  "/blog/shoturo-vs-spyne-private-seller-vs-dealership": "Shoturo vs Spyne for dealerships",
  "/blog/turo-listing-photos-complete-guide-2026": "turo photo guide",
  "/blog/turo-listing-photo-size-and-crop-safe-zone": "turo photo size",
  "/blog/turo-photos-more-bookings-less-editing": "best photos for turo bookings",
  "/blog/autofox-alternative-for-turo-hosts": "alternatives to autofox",
  "/blog/alternative-to-motorcut-for-car-listings": "alternative to motorcut",
  "/blog/spyne-and-car-studio-alternatives-for-sellers": "best spyne alternatives",
  "/blog/best-ai-photo-editing-software-for-turo-hosts-2026": "best AI photo editing software for Turo hosts",
  "/blog/best-ai-photo-editor-for-car-photos-2026": "best AI photo editor in 2026 for car photos",
  "/blog/car-background-removal-for-listings": "car background removal",
  "/blog/edit-car-photos-for-facebook-marketplace": "how to edit car photos for facebook marketplace",
  "/blog/remove-background-from-car-photo-guide": "remove background from car photo",
  "/blog/photoroom-alternative-for-car-listings": "photoroom alternative for car listings",
  "/blog/car-photo-background-changer-guide": "car photo background changer",
  "/blog/turo-damage-claim-90-plan-lessons": "Turo damage claim 90 percent plan",
};

const DEPRECATED_PRIMARY_PATTERNS = [/ai car photo editor/i, /car photo editor/i];

function entry(
  keyword: string,
  targetPath: string,
  intent: KeywordIntent,
  priority: KeywordPriority,
  options?: { cluster?: KeywordCluster; notes?: string; isPrimary?: boolean }
): KeywordTarget {
  return {
    keyword,
    targetPath,
    intent,
    priority,
    cluster: options?.cluster,
    isPrimary: options?.isPrimary,
    notes: options?.notes,
  };
}

export const SEO_KEYWORD_MAP: KeywordTarget[] = [
  // —— P0 PRIMARY: homepage + tools hub (steal PhotoRoom heads) ——
  entry("ai photo editor and listing studio for car photography", "/", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
    notes:
      "PRIMARY: matches live home title. Listing studio + car photography framing; /tools owns naked ai photo editor.",
  }),
  entry("ai photo editor for car listings", "/", "solution", "p1", {
    cluster: "listing-core",
    notes: "Legacy qualified phrasing; support/FAQ only — not the primary.",
  }),
  entry("ai photo editor", "/tools", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "PRIMARY: PhotoRoom hub head term. /tools owns this; home uses listing-studio framing.",
  }),
  entry("photo editor", "/", "solution", "p1", {
    cluster: "listing-core",
    notes: "Generic head; support copy on home — vertical context is car photography.",
  }),
  entry("background editing", "/tools/category/background-editing", "solution", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("photo enhancement", "/tools/category/photo-enhancement", "solution", "p1", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("batch editing", "/tools/category/batch-editing", "solution", "p1", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("resize export", "/tools/category/resize-export", "solution", "p1", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("photo editing tools", "/tool-categories", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "Category hub; /tools owns ai photo editor.",
  }),
  entry("vehicle listing photo workflow", "/product", "solution", "p0", {
    cluster: "listing-core",
    notes: "Secondary label for /product; primary is step-by-step car listing workflow.",
  }),
  entry("step by step ai photo editor car listing", "/product", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "PRIMARY: how to improve listing photos without a photographer.",
  }),
  entry("vehicle listing photos", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("sell car online photos", "/use-cases/sell-car-online", "solution", "p0", {
    cluster: "role-private-seller",
    isPrimary: true,
  }),
  entry("marketplace listing photos", "/use-cases/marketplace-listings", "solution", "p0", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("dealer inventory photos", "/use-cases/dealer-inventory-photos", "solution", "p0", {
    cluster: "role-dealer",
    isPrimary: true,
  }),
  entry("ai car photo editor for dealerships", "/use-cases/dealer-inventory-photos", "solution", "p2", {
    cluster: "role-dealer",
    notes: "DEPRECATED primary pattern; keep as support only.",
  }),
  entry("best ai photo editor for dealership listings", "/use-cases/dealer-inventory-photos", "solution", "p1", {
    cluster: "role-dealer",
    notes: "Support variant on dealer inventory page.",
  }),
  entry("e-commerce listing photos", "/use-cases/ecommerce-product-photos", "solution", "p2", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "Secondary use case; car photos remain primary product identity.",
  }),
  entry("photos before selling to CarMax", "/use-cases/carmax-sell-car-photos", "solution", "p1", {
    cluster: "sell-portal-photos",
    isPrimary: true,
    notes: "Do not target transactional CarMax sell keywords.",
  }),
  entry("photos before selling to Carvana", "/use-cases/carvana-sell-car-photos", "solution", "p1", {
    cluster: "sell-portal-photos",
    isPrimary: true,
  }),
  entry("indie used car lot listing photos", "/use-cases/indie-used-car-lots", "solution", "p0", {
    cluster: "role-dealer",
    isPrimary: true,
    notes: "PRIMARY for indie / independent used-car lot Solutions page.",
  }),
  entry("ai car photo editor for independent dealerships", "/use-cases/indie-used-car-lots", "solution", "p2", {
    cluster: "role-dealer",
    notes: "DEPRECATED primary pattern; keep as support only.",
  }),
  entry("side hustle host listing photos", "/use-cases/side-hustle-hosts", "solution", "p0", {
    cluster: "platform-turo",
    isPrimary: true,
    notes: "PRIMARY for 1–3 car side-hustle host Solutions page.",
  }),
  entry("car flipper listing photos", "/use-cases/car-flippers-wholesale", "solution", "p0", {
    cluster: "role-private-seller",
    isPrimary: true,
    notes: "PRIMARY for flipper / wholesale Solutions page.",
  }),
  entry("dealership DMS photo workflow", "/use-cases/dealership-dms", "solution", "p1", {
    cluster: "role-dealer",
    isPrimary: true,
    notes: "Honest fit page vs Spyne/Autofox/DMS stacks.",
  }),
  entry("automotive photographer listing photos", "/use-cases/automotive-photographers", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "Partner / studio workflow—not replace-the-photographer messaging.",
  }),

  // —— P0 PRIMARY: tools (stolen PhotoRoom heads; car context on-page) ——
  entry("car image background remover", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Support long-tail; primary is naked background remover.",
  }),
  entry("ai car background remover for dealerships", "/tools/background-remover", "solution", "p2", {
    cluster: "tool-background",
    notes: "Demoted invented commercial; support/FAQ only.",
  }),
  entry("background remover", "/tools/background-remover", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
    notes: "PRIMARY: stolen PhotoRoom tool head term.",
  }),
  entry("background remover for Turo listing photos", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Turo-qualified support variant on remover tool page.",
  }),
  entry("remove background from Turo car photos", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Turo-qualified support variant on remover tool page.",
  }),
  entry("remove background", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Generic long-tail; primary is background remover.",
  }),
  entry("car background replacement", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "Demoted invented commercial; support only — primary is change background color.",
  }),
  entry("change background color", "/tools/change-background-color", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
    notes: "PRIMARY: stolen PhotoRoom tool head term.",
  }),
  entry("ai car photo editor background replacement", "/tools/change-background-color", "solution", "p2", {
    cluster: "tool-background",
    notes: "DEPRECATED primary pattern; keep as support only.",
  }),
  entry("change car photo background for listings", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "Support variant; primary is change background color.",
  }),
  entry("background changer", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "Generic shorthand on changer tool page.",
  }),
  entry("car image enhancer", "/tools/photo-enhancer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Demoted invented commercial; support only — primary is photo enhancer.",
  }),
  entry("photo enhancer", "/tools/photo-enhancer", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
    notes: "PRIMARY: stolen PhotoRoom tool head term (title may also say Image Enhancer).",
  }),
  entry("virtual studio", "/tools/virtual-car-photo-studio", "solution", "p0", {
    cluster: "tool-studio",
    isPrimary: true,
    notes: "PRIMARY: naked studio term; Turo/car context on-page.",
  }),
  entry("virtual studio for Turo host photos", "/tools/virtual-car-photo-studio", "solution", "p1", {
    cluster: "tool-studio",
    notes: "Demoted qualified primary; support only.",
  }),
  entry("virtual photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", {
    cluster: "tool-studio",
    notes: "Generic shorthand on studio tool page.",
  }),

  entry("white background", "/tools/white-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("black background", "/tools/black-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("customize background", "/tools/customize-background", "solution", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("add background", "/tools/add-background", "solution", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("edit with ai", "/tools/edit-with-ai", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("instant shadows", "/tools/instant-shadows", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("image resizer", "/tools/image-resizer", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("bulk resize images", "/tools/bulk-resize-images", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("batch photo editor", "/tools/batch-mode", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
    notes: "PRIMARY: stolen PhotoRoom batch language; /batch hub uses car-qualified variant.",
  }),
  entry("blur background", "/tools/blur-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("image brightener", "/tools/image-brightener", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("product beautifier", "/tools/car-photo-beautifier", "solution", "p1", {
    cluster: "tool-enhance",
    isPrimary: true,
    notes: "PRIMARY: PhotoRoom product-beautifier head; car context on-page.",
  }),
  entry("car photo beautifier", "/tools/car-photo-beautifier", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Car-qualified support variant.",
  }),
  entry("transparent background", "/tools/transparent-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("batch photo editor for car photos", "/batch", "solution", "p1", {
    cluster: "tool-enhance",
    isPrimary: true,
    notes: "Batch hub; tool page owns naked batch photo editor.",
  }),
  entry("batch car photo editing", "/batch", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Legacy phrasing; support only.",
  }),
  entry("car listing photo glossary", "/glossary", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("background library car photos", "/background-library", "solution", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("customer stories car listings", "/customer-stories", "solution", "p1", {
    cluster: "brand",
    isPrimary: true,
  }),

  entry("enhance Turo listing photos", "/tools/photo-enhancer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Turo-qualified support variant on enhancer tool page.",
  }),

  // —— P0 PRIMARY: platforms ——
  entry("Turo listing photos", "/platforms/turo", "solution", "p0", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("Facebook Marketplace car photos", "/platforms/facebook-marketplace", "solution", "p0", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("eBay car listing pictures", "/platforms/ebay", "solution", "p0", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("CarGurus listing photos", "/platforms/cargurus", "solution", "p1", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("Autotrader listing photos", "/platforms/autotrader", "solution", "p1", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("Craigslist car photos", "/platforms/craigslist-cars", "solution", "p1", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("Shopify product photos", "/platforms/shopify", "solution", "p1", {
    cluster: "platform-marketplace",
    isPrimary: true,
    notes: "Vehicle inventory angle on-page.",
  }),
  entry("Amazon listing photos", "/platforms/amazon", "solution", "p1", {
    cluster: "platform-marketplace",
    isPrimary: true,
    notes: "Auto listing angle on-page.",
  }),

  // —— P0 PRIMARY: comparisons ——
  entry("PhotoRoom alternative", "/compare/shoturo-vs-photoroom", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
    notes: "Compare page; not homepage P0. Commercial alternative intent.",
  }),
  entry("Spyne alternative", "/compare/shoturo-vs-spyne", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("Shoturo vs Spyne", "/compare/shoturo-vs-spyne", "comparison", "p1", {
    cluster: "comparison",
    notes: "Support label; primary is Spyne alternative.",
  }),
  entry("CarBG alternative", "/compare/shoturo-vs-carbg", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("Shoturo vs CarBG", "/compare/shoturo-vs-carbg", "comparison", "p1", {
    cluster: "comparison",
    notes: "Support label; primary is CarBG alternative.",
  }),
  entry("carbg", "/compare/shoturo-vs-carbg", "comparison", "p1", {
    cluster: "comparison",
    notes: "GSC brand query; FAQs on compare page.",
  }),
  entry("carbg alternative", "/compare/shoturo-vs-carbg", "comparison", "p1", {
    cluster: "comparison",
    notes: "FAQ variant on shoturo-vs-carbg compare page.",
  }),
  entry("Shoturo vs Canva", "/compare/shoturo-vs-canva", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("Autofox alternative", "/compare/shoturo-vs-autofox", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("MotorCut alternative", "/compare/shoturo-vs-motorcut", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("Shoturo vs Autofox", "/compare/shoturo-vs-autofox", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("Shoturo vs MotorCut", "/compare/shoturo-vs-motorcut", "comparison", "p1", {
    cluster: "comparison",
  }),

  // —— Blog / guides: P1–P2 (informational; not conversion P0) ——
  entry("best ai photo editor for car listings", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("Turo listing photo checklist", "/blog/turo-listing-photo-checklist-for-hosts", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("improve Turo listing photos", "/blog/turo-listing-photos-click-through-and-bookings", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("Turo host photo mistakes", "/blog/turo-listing-photo-mistakes-that-cost-clicks", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("remove background from car photo", "/blog/remove-background-from-car-photo-guide", "problem", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("cheapest way to remove car photo background", "/blog/remove-background-from-car-photo-guide", "problem", "p2", {
    cluster: "affordability",
    notes: "FAQ variant on remove-background guide; tool page also targets cheapest way.",
  }),
  entry("remove background from car photo for turo", "/blog/remove-background-from-car-photo-guide", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on remove-background guide.",
  }),
  entry("remove background from car photo for turo and marketplace", "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("ai photo editor pricing", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p1", {
    cluster: "affordability",
    notes: "Secondary shorthand for pricing blog.",
  }),
  entry("ai photo editor pricing private sellers dealerships", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p1", {
    cluster: "affordability",
    isPrimary: true,
  }),
  entry("ai photo editor pricing private sellers dealerships", "/pricing/private-sellers-vs-dealerships", "solution", "p1", {
    cluster: "affordability",
    notes: "Pricing guide URL for workflow-based credit planning.",
  }),
  entry("Shoturo vs Spyne for dealerships", "/blog/shoturo-vs-spyne-private-seller-vs-dealership", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("turo photo guide", "/blog/turo-listing-photos-complete-guide-2026", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("turo picture guide", "/blog/turo-listing-photos-complete-guide-2026", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on Turo pillar; no separate URL.",
  }),
  entry("turo photos", "/blog/turo-listing-photos-complete-guide-2026", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on Turo pillar.",
  }),
  entry("turo photography", "/blog/turo-listing-photos-complete-guide-2026", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on Turo pillar; includes pro photography program.",
  }),
  entry("turo photo size", "/blog/turo-listing-photo-size-and-crop-safe-zone", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("turo image dimensions", "/blog/turo-listing-photo-size-and-crop-safe-zone", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on crop safe zone post.",
  }),
  entry("turo listing photo crop", "/blog/turo-listing-photo-size-and-crop-safe-zone", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on crop safe zone post.",
  }),
  entry("turo crop safe zone", "/blog/turo-listing-photo-size-and-crop-safe-zone", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on crop safe zone post.",
  }),
  entry("best photos for turo bookings", "/blog/turo-photos-more-bookings-less-editing", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("mood house media best photos for turo bookings", "/blog/turo-photos-more-bookings-less-editing", "problem", "p2", {
    cluster: "platform-turo",
    notes: "GSC long-tail variant; FAQ on bookings blog post.",
  }),
  entry("moodhousemedia best photos for turo bookings", "/blog/turo-photos-more-bookings-less-editing", "problem", "p2", {
    cluster: "platform-turo",
    notes: "GSC long-tail variant; FAQ on bookings blog post.",
  }),
  entry("turo photos more bookings", "/blog/turo-photos-more-bookings-less-editing", "problem", "p2", {
    cluster: "platform-turo",
    notes: "Slug-aligned variant on bookings blog post.",
  }),
  entry("car background removal", "/blog/car-background-removal-for-listings", "problem", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car image background remover", "/blog/car-background-removal-for-listings", "problem", "p2", {
    cluster: "tool-background",
    notes: "FAQ variant on car background removal blog — tool page owns commercial primary.",
  }),
  entry("car background remover", "/blog/car-background-removal-for-listings", "problem", "p2", {
    cluster: "tool-background",
    notes: "FAQ variant on car background removal blog post.",
  }),
  entry("automotive background removal", "/blog/car-background-removal-for-listings", "problem", "p2", {
    cluster: "tool-background",
    notes: "FAQ variant on car background removal blog post.",
  }),
  entry("how to edit car photos for facebook marketplace", "/blog/edit-car-photos-for-facebook-marketplace", "problem", "p1", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("how to edit photos on facebook marketplace", "/blog/edit-car-photos-for-facebook-marketplace", "problem", "p2", {
    cluster: "platform-marketplace",
    notes: "FAQ variant on Marketplace editing blog post.",
  }),
  entry("photoroom alternative for car listings", "/blog/photoroom-alternative-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("PhotoRoom alternative for car photos", "/compare/shoturo-vs-photoroom", "comparison", "p1", {
    cluster: "comparison",
    notes: "Compare page primary; blog post supports car-listings variant.",
  }),
  entry("car photo background changer", "/blog/car-photo-background-changer-guide", "problem", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car photo background changer for listings", "/blog/car-photo-background-changer-guide", "problem", "p2", {
    cluster: "tool-background",
    notes: "FAQ variant on background changer guide.",
  }),
  entry("car background replacement tool", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on background-changer tool page.",
  }),
  entry("change background car photo", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on background-changer tool page.",
  }),
  entry("turo host photo checklist", "/blog/turo-listing-photo-checklist-for-hosts", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant on checklist blog post.",
  }),
  entry("shoturo turo listing photo checklist", "/blog/turo-listing-photo-checklist-for-hosts", "problem", "p2", {
    cluster: "platform-turo",
    notes: "Brand variant on checklist blog post.",
  }),
  entry("best AI photo editor for Turo hosts", "/blog/best-ai-photo-editing-software-for-turo-hosts-2026", "solution", "p1", {
    cluster: "platform-turo",
    notes: "FAQ variant on Turo AI editor roundup.",
  }),
  entry("best tool for Turo listing photos", "/platforms/turo", "solution", "p1", {
    cluster: "platform-turo",
    notes: "FAQ variant on /platforms/turo.",
  }),
  entry("turo listing photos guide", "/blog/turo-listing-photos-complete-guide-2026", "problem", "p2", {
    cluster: "platform-turo",
    notes: "FAQ variant routes to pillar guide.",
  }),
  entry("alternatives to autofox", "/blog/autofox-alternative-for-turo-hosts", "comparison", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
    notes: "PRIMARY for autofox alternative blog; GSC plural variant.",
  }),
  entry("autofox alternative for turo", "/blog/autofox-alternative-for-turo-hosts", "comparison", "p1", {
    cluster: "platform-turo",
    notes: "Support variant; primary is alternatives to autofox.",
  }),
  entry("alternative to motorcut", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("alternatives to motorcut", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
    notes: "FAQ plural variant on motorcut alternative blog post.",
  }),
  entry("motorcut alternative for private sellers", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p2", {
    cluster: "comparison",
    notes: "FAQ variant on motorcut alternative blog post.",
  }),
  entry("best spyne alternatives", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("alternatives to car studio ai", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p1", {
    cluster: "comparison",
    notes: "FAQ variant on Spyne/Car Studio alternatives blog post.",
  }),
  entry("best alternative to spyne ai automotive photography", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p2", {
    cluster: "comparison",
    notes: "FAQ variant on Spyne/Car Studio alternatives blog post.",
  }),
  entry("best spyne alternatives automotive product photography", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p2", {
    cluster: "comparison",
    notes: "FAQ variant on Spyne/Car Studio alternatives blog post.",
  }),
  entry("Shoturo vs Car Studio AI", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p2", {
    cluster: "comparison",
    notes: "Links to /compare/shoturo-vs-car-studio-ai from blog post.",
  }),
  entry("best AI photo editing software for Turo hosts", "/blog/best-ai-photo-editing-software-for-turo-hosts-2026", "solution", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
    notes: "Turo-specific AI editor roundup; informational P1.",
  }),
  entry("Turo damage claim 90 percent plan", "/blog/turo-damage-claim-90-plan-lessons", "problem", "p2", {
    cluster: "platform-turo",
    isPrimary: true,
    notes: "Host experience post; not commercial conversion P0.",
  }),
  entry("best AI photo editor in 2026 for car photos", "/blog/best-ai-photo-editor-for-car-photos-2026", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "2026 car-photo roundup; informational P1.",
  }),

  // —— Secondary variants (same URL, not primary) ——
  entry("AI photo editor for car listings", "/use-cases/vehicle-listing-photos", "solution", "p1", {
    cluster: "listing-core",
  }),
  entry("AI photo editor for Turo", "/platforms/turo", "solution", "p1", { cluster: "platform-turo" }),
  entry("professional car photos to sell online", "/use-cases/sell-car-online", "solution", "p1", {
    cluster: "role-private-seller",
  }),
  entry("remove background from car photo", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Tool page secondary; blog guide owns how-to primary.",
  }),
  entry("enhance car listing photos", "/tools/photo-enhancer", "solution", "p1", {
    cluster: "tool-enhance",
  }),
  entry("photo enhancer for car listings", "/tools/photo-enhancer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "FAQ variant on photo-enhancer tool page.",
  }),
  entry("Shoturo vs Canva car photos", "/compare/shoturo-vs-canva", "comparison", "p1", { cluster: "comparison" }),
  entry("Turo testimonials car photo tool", "/testimonials", "solution", "p1", { cluster: "platform-turo" }),
  entry("most affordable AI photo editing tools for private sellers", "/use-cases/sell-car-online", "solution", "p1", {
    cluster: "affordability",
  }),
  entry("affordable AI photo editor private seller", "/tools/background-remover", "solution", "p1", {
    cluster: "affordability",
  }),
  entry("top AI tools for car listing photos background and lighting", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("best AI photo editor for car dealership listings", "/use-cases/dealer-inventory-photos", "solution", "p1", {
    cluster: "role-dealer",
  }),

  // —— P1: expansion ——
  entry("improve CarGurus car photos", "/platforms/cargurus", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("Craigslist car listing pictures", "/platforms/craigslist-cars", "solution", "p1", {
    cluster: "platform-classifieds",
  }),
  entry("Cars.com listing photos", "/platforms/cars-com", "solution", "p1", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("remove.bg alternative", "/compare/shoturo-vs-remove-bg", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("remove.bg alternative for car listings", "/compare/shoturo-vs-remove-bg", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("AI photo editor car dealership inventory", "/use-cases/dealer-inventory-photos", "solution", "p1", {
    cluster: "role-dealer",
  }),
  entry("vehicle inventory photography", "/use-cases/dealer-inventory-photos", "solution", "p1", {
    cluster: "role-dealer",
  }),
  entry("white background car photo", "/tools/white-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "White-background tool owns classified hero variant.",
  }),
  entry("car listing background editor", "/tools/change-background-color", "solution", "p1", { cluster: "tool-background" }),
  entry("AI car photo editing", "/use-cases/vehicle-listing-photos", "solution", "p1", {
    cluster: "listing-core",
  }),
  entry("edit car photos with AI", "/use-cases/vehicle-listing-photos", "solution", "p1", { cluster: "listing-core" }),
  entry("Amazon auto listing photos", "/platforms/amazon", "solution", "p1", { cluster: "platform-marketplace" }),
  entry("Shopify vehicle inventory photos", "/platforms/shopify", "solution", "p1", {
    cluster: "platform-marketplace",
  }),

  // —— Tool long-tail per page (car-qualified variants) ——
  entry("car background remover", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Tool owns commercial — blog post is FAQ support.",
  }),
  entry("instant car background removal", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on background-remover tool page.",
  }),
  entry("ai car background removal", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on background-remover tool page.",
  }),
  entry("automotive background removal", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Tool page support — blog owns educational primary.",
  }),
  entry("remove car background", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
    notes: "Colloquial variant on background-remover tool page.",
  }),
  entry("bg remove car", "/tools/background-remover", "solution", "p2", {
    cluster: "tool-background",
    notes: "Colloquial variant; FAQ only.",
  }),
  entry("white background car listing", "/tools/white-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Car-qualified variant on white-background tool page.",
  }),
  entry("car on white background", "/tools/white-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on white-background tool page.",
  }),
  entry("classified white background car photo", "/tools/white-background", "solution", "p2", {
    cluster: "tool-background",
    notes: "Classified-specific FAQ on white-background tool page.",
  }),
  entry("transparent background car photo", "/tools/transparent-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Car-qualified variant on transparent-background tool page.",
  }),
  entry("car png cutout", "/tools/transparent-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Export intent variant on transparent-background tool page.",
  }),
  entry("car photo transparent png", "/tools/transparent-background", "solution", "p2", {
    cluster: "tool-background",
    notes: "FAQ variant on transparent-background tool page.",
  }),
  entry("black background car photo", "/tools/black-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Car-qualified variant on black-background tool page.",
  }),
  entry("car on black background", "/tools/black-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on black-background tool page.",
  }),
  entry("premium black car listing photo", "/tools/black-background", "solution", "p2", {
    cluster: "tool-background",
    notes: "Premium hero intent on black-background tool page.",
  }),
  entry("car photo background changer", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "Tool page owns commercial — blog guide is educational support.",
  }),
  entry("change car background photo", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on change-background-color tool page.",
  }),
  entry("listing background color car", "/tools/change-background-color", "solution", "p2", {
    cluster: "tool-background",
    notes: "Gallery consistency variant on change-background-color tool page.",
  }),
  entry("add background to car photo", "/tools/add-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "How-to variant on add-background tool page.",
  }),
  entry("car photo with new background", "/tools/add-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "FAQ variant on add-background tool page.",
  }),
  entry("replace empty car background", "/tools/add-background", "solution", "p2", {
    cluster: "tool-background",
    notes: "Weak-scene intent on add-background tool page.",
  }),
  entry("customize car listing background", "/tools/customize-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Fleet brand variant on customize-background tool page.",
  }),
  entry("brand car photo background", "/tools/customize-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Brand intent on customize-background tool page.",
  }),
  entry("fleet car background consistency", "/tools/customize-background", "solution", "p2", {
    cluster: "tool-background",
    notes: "Multi-vehicle variant on customize-background tool page.",
  }),
  entry("virtual car photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", {
    cluster: "tool-studio",
    notes: "Car-qualified variant on virtual-car-photo-studio tool page.",
  }),
  entry("online car photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", {
    cluster: "tool-studio",
    notes: "FAQ variant on virtual-car-photo-studio tool page.",
  }),
  entry("car listing virtual studio", "/tools/virtual-car-photo-studio", "solution", "p2", {
    cluster: "tool-studio",
    notes: "Listing intent on virtual-car-photo-studio tool page.",
  }),
  entry("car photo ground shadow", "/tools/instant-shadows", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "FAQ variant on instant-shadows tool page.",
  }),
  entry("add shadow to car listing photo", "/tools/instant-shadows", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Listing intent on instant-shadows tool page.",
  }),
  entry("car photo shadows", "/tools/instant-shadows", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Shorthand variant on instant-shadows tool page.",
  }),
  entry("improve car photo quality listing", "/tools/photo-enhancer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Quality intent on photo-enhancer tool page.",
  }),
  entry("fix flat car listing photo", "/tools/photo-enhancer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Flat-light problem variant on photo-enhancer tool page.",
  }),
  entry("car photo clarity enhancer", "/tools/photo-enhancer", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Clarity variant on photo-enhancer tool page.",
  }),
  entry("brighten dark car photo", "/tools/image-brightener", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Dark-capture variant on image-brightener tool page.",
  }),
  entry("fix underexposed car listing photo", "/tools/image-brightener", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Underexposure problem on image-brightener tool page.",
  }),
  entry("brighten car listing photos", "/tools/image-brightener", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Listing plural variant on image-brightener tool page.",
  }),
  entry("beautify car listing photos", "/tools/car-photo-beautifier", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Listing plural variant on car-photo-beautifier tool page.",
  }),
  entry("polish car listing photo", "/tools/car-photo-beautifier", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Single-photo polish intent on car-photo-beautifier tool page.",
  }),
  entry("car photo makeover listing", "/tools/car-photo-beautifier", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Informal variant on car-photo-beautifier tool page.",
  }),
  entry("ai car photo editor listing", "/tools/edit-with-ai", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Listing-qualified AI editor on edit-with-ai tool page.",
  }),
  entry("edit car listing with ai", "/tools/edit-with-ai", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "FAQ variant on edit-with-ai tool page.",
  }),
  entry("ai car photo editing tool", "/tools/edit-with-ai", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Support variant on edit-with-ai tool page.",
  }),
  entry("batch edit car listing photos", "/tools/batch-mode", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Fleet gallery variant on batch-mode tool page.",
  }),
  entry("bulk edit car photos listing", "/tools/batch-mode", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Bulk intent on batch-mode tool page.",
  }),
  entry("edit multiple car listing photos", "/tools/batch-mode", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Multi-angle variant on batch-mode tool page.",
  }),
  entry("blur car photo background", "/tools/blur-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Car-qualified blur variant on blur-background tool page.",
  }),
  entry("car background blur listing", "/tools/blur-background", "solution", "p1", {
    cluster: "tool-background",
    notes: "Listing intent on blur-background tool page.",
  }),
  entry("depth of field car listing photo", "/tools/blur-background", "solution", "p2", {
    cluster: "tool-background",
    notes: "Photography-language variant on blur-background tool page.",
  }),
  entry("resize car listing photos", "/tools/image-resizer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Listing resize intent on image-resizer tool page.",
  }),
  entry("car photo size for turo", "/tools/image-resizer", "solution", "p1", {
    cluster: "platform-turo",
    notes: "Turo dimension FAQ on image-resizer tool page.",
  }),
  entry("resize car photos for marketplace", "/tools/image-resizer", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Marketplace export variant on image-resizer tool page.",
  }),
  entry("bulk resize car listing photos", "/tools/bulk-resize-images", "solution", "p1", {
    cluster: "tool-enhance",
    notes: "Inventory bulk resize on bulk-resize-images tool page.",
  }),
  entry("resize car inventory photos batch", "/tools/bulk-resize-images", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Dealer/lot variant on bulk-resize-images tool page.",
  }),

  // —— P2: deprecated / ambiguous / reject ——
  entry("AI car photo editor", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary: low Planner volume; use vehicle listing photos or homepage ai photo editor.",
  }),
  entry("car photo editor", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary: 10-100 searches; FAQ secondary only.",
  }),
  entry("car listing photo editor", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary: long-tail support copy only.",
  }),
  entry("best AI car photo editor 2026", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED: slug retained; visible title uses best ai photo editor for car listings.",
  }),
  entry("auto background remover", "/tools/background-remover", "solution", "p2", {
    cluster: "tool-background",
    notes: "Ambiguous: automatic vs automotive.",
  }),
  entry("photo auto enhancer", "/tools/photo-enhancer", "solution", "p2", {
    cluster: "tool-enhance",
  }),
  entry("auto photo editor", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
  }),
  entry("improve car thumbnail click through listing", "/blog/turo-listing-photos-click-through-and-bookings", "problem", "p2", {
    cluster: "problem",
  }),
  entry("car photo lighting for listings", "/lighting/sunset", "problem", "p2", { cluster: "local" }),
  entry("Miami car listing photos", "/usa/miami", "local", "p2", { cluster: "local" }),
  entry("Shoturo FAQ car photos", "/faq", "problem", "p2", { cluster: "brand" }),
  entry("photoroom app car listing", "/compare/shoturo-vs-photoroom", "comparison", "p2", { cluster: "comparison" }),
  entry("carmax sell my car", "/use-cases/carmax-sell-car-photos", "solution", "p2", {
    cluster: "sell-portal-photos",
    notes: "REJECT primary targeting: transactional CarMax intent.",
  }),
  entry("carvana sell my car", "/use-cases/carvana-sell-car-photos", "solution", "p2", {
    cluster: "sell-portal-photos",
    notes: "REJECT primary targeting: transactional Carvana intent.",
  }),
  entry("ai photo generator car", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "REJECT generation positioning.",
  }),
  entry("ai image generator", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "REJECT: not Shoturo product shape.",
  }),
];

const PRIORITY_ORDER: Record<KeywordPriority, number> = { p0: 0, p1: 1, p2: 2 };

function normalizePath(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

/** Primary keyword for a path, from PAGE_PRIMARY_KEYWORDS. */
export function getPrimaryKeywordForPath(path: string): string | undefined {
  return PAGE_PRIMARY_KEYWORDS[normalizePath(path)];
}

/** Non-primary keywords mapped to a path, sorted by priority. */
export function getSecondaryKeywordsForPath(path: string): KeywordTarget[] {
  const normalized = normalizePath(path);
  return SEO_KEYWORD_MAP.filter((item) => item.targetPath === normalized && !item.isPrimary).sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );
}

/** Group keywords by intent for reporting. */
export function getKeywordMapByIntent(): Record<KeywordIntent, KeywordTarget[]> {
  const out: Record<KeywordIntent, KeywordTarget[]> = {
    solution: [],
    problem: [],
    comparison: [],
    local: [],
  };
  for (const item of SEO_KEYWORD_MAP) {
    out[item.intent].push(item);
  }
  return out;
}

/** Group keywords by priority (P0 first within each group). */
export function getKeywordMapByPriority(): Record<KeywordPriority, KeywordTarget[]> {
  const out: Record<KeywordPriority, KeywordTarget[]> = { p0: [], p1: [], p2: [] };
  for (const item of SEO_KEYWORD_MAP) {
    out[item.priority].push(item);
  }
  return out;
}

/** Keywords mapped to a path, sorted by priority (primary first). */
export function getKeywordsForPath(path: string): KeywordTarget[] {
  const normalized = normalizePath(path);
  return SEO_KEYWORD_MAP.filter((item) => item.targetPath === normalized).sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
  });
}

/** Unique target paths that have at least one P0 keyword. */
export function getP0TargetPaths(): string[] {
  return [...new Set(SEO_KEYWORD_MAP.filter((item) => item.priority === "p0").map((item) => item.targetPath))].sort();
}

/** Entries flagged in notes as poor primary targets (for content QA). */
export function getRejectedPrimaryKeywords(): KeywordTarget[] {
  return SEO_KEYWORD_MAP.filter((item) => item.notes?.includes("REJECT"));
}

/** Whether a keyword string matches deprecated low-volume primary patterns. */
export function isDeprecatedPrimaryKeyword(keyword: string): boolean {
  return DEPRECATED_PRIMARY_PATTERNS.some((pattern) => pattern.test(keyword));
}
