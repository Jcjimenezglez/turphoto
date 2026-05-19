/**
 * Target keyword → primary URL map for Shoturo SEO (editorial + programmatic).
 * Car/listing-qualified variants derived from Photoroom-style Planner exports (May 2026).
 * Use for internal linking, GSC refresh prioritization, and new content briefs.
 */

export type KeywordIntent = "solution" | "problem" | "comparison" | "local";

/** P0 = ship now; P1 = high-value expansion; P2 = long-tail / ambiguous / support copy */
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
  | "sell-portal-photos"
  | "comparison"
  | "problem"
  | "local"
  | "brand";

export type KeywordTarget = {
  /** Primary query or tight variant */
  keyword: string;
  intent: KeywordIntent;
  /** Path starting with / */
  targetPath: string;
  priority: KeywordPriority;
  cluster?: KeywordCluster;
  notes?: string;
};

function entry(
  keyword: string,
  targetPath: string,
  intent: KeywordIntent,
  priority: KeywordPriority,
  options?: { cluster?: KeywordCluster; notes?: string }
): KeywordTarget {
  return {
    keyword,
    targetPath,
    intent,
    priority,
    cluster: options?.cluster,
    notes: options?.notes,
  };
}

export const SEO_KEYWORD_MAP: KeywordTarget[] = [
  // —— P0: Core listing + AI car editor (Photoroom head terms → car-qualified) ——
  entry("AI car photo editor", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
    notes: "Car-qualified variant of high-volume 'ai photo editor'.",
  }),
  entry("best AI car photo editor for listings", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
  }),
  entry("car listing photo editor", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
  }),
  entry("AI car listing photos", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
  }),
  entry("vehicle listing photos", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
  }),
  entry("AI photo editor for car listings", "/use-cases/vehicle-listing-photos", "solution", "p0", {
    cluster: "listing-core",
  }),
  entry("vehicle listing photo workflow", "/product", "solution", "p0", { cluster: "listing-core" }),
  entry("best AI car photo editor 2026", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p0", {
    cluster: "listing-core",
  }),

  // —— P0: Tools (background / enhance) ——
  entry("AI background remover car photos", "/tools/background-remover", "solution", "p0", {
    cluster: "tool-background",
  }),
  entry("remove background from car photo", "/tools/car-photo-background-removal", "solution", "p0", {
    cluster: "tool-background",
  }),
  entry("car photo background removal", "/tools/car-photo-background-removal", "solution", "p0", {
    cluster: "tool-background",
  }),
  entry("car background remove", "/tools/car-photo-background-removal", "solution", "p0", {
    cluster: "tool-background",
    notes: "Keyword Planner wording; use natural phrasing on-page.",
  }),
  entry("AI background changer car listing", "/tools/background-changer", "solution", "p0", {
    cluster: "tool-background",
  }),
  entry("change background car photo", "/tools/background-changer", "solution", "p0", {
    cluster: "tool-background",
    notes: "Photoroom cluster: 'photo editor to change background' → car listing.",
  }),
  entry("car photo background changer", "/tools/background-changer", "solution", "p0", {
    cluster: "tool-background",
  }),
  entry("replace car photo background", "/tools/background-changer", "solution", "p0", {
    cluster: "tool-background",
  }),
  entry("enhance car listing photos", "/tools/photo-enhancer", "solution", "p0", {
    cluster: "tool-enhance",
  }),
  entry("car listing photo touch up", "/tools/photo-enhancer", "solution", "p0", {
    cluster: "tool-enhance",
    notes: "Photoroom cluster: photo touch up → listing cars.",
  }),
  entry("car photo enhancer", "/tools/photo-enhancer", "solution", "p0", { cluster: "tool-enhance" }),

  // —— P0: Turo ——
  entry("AI photo editor for Turo", "/platforms/turo", "solution", "p0", { cluster: "platform-turo" }),
  entry("Turo listing photos", "/platforms/turo", "solution", "p0", { cluster: "platform-turo" }),
  entry("Turo photo editor", "/platforms/turo", "solution", "p0", { cluster: "platform-turo" }),
  entry("improve Turo listing photos", "/blog/turo-listing-photos-click-through-and-bookings", "problem", "p0", {
    cluster: "platform-turo",
  }),
  entry("Turo listing photo checklist", "/blog/turo-listing-photo-checklist-for-hosts", "problem", "p0", {
    cluster: "platform-turo",
  }),
  entry("Turo host photo mistakes", "/blog/turo-listing-photo-mistakes-that-cost-clicks", "problem", "p0", {
    cluster: "platform-turo",
  }),
  entry("remove background car photo Turo", "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace", "problem", "p0", {
    cluster: "platform-turo",
  }),
  entry("Turo host pricing photo credits", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p0", {
    cluster: "platform-turo",
  }),
  entry("Turo testimonials car photo tool", "/testimonials", "solution", "p0", { cluster: "platform-turo" }),

  // —— P0: Sell online + marketplaces ——
  entry("sell car online photos", "/use-cases/sell-car-online", "solution", "p0", { cluster: "role-private-seller" }),
  entry("professional car photos to sell online", "/use-cases/sell-car-online", "solution", "p0", {
    cluster: "role-private-seller",
  }),
  entry("marketplace listing photos cars", "/use-cases/marketplace-listings", "solution", "p0", {
    cluster: "platform-marketplace",
  }),
  entry("Facebook Marketplace car photos", "/platforms/facebook-marketplace", "solution", "p0", {
    cluster: "platform-marketplace",
  }),
  entry("eBay car listing pictures", "/platforms/ebay", "solution", "p0", { cluster: "platform-marketplace" }),

  // —— P0: Comparisons (Photoroom brand + automotive alts) ——
  entry("Shoturo vs PhotoRoom car listing", "/compare/shoturo-vs-photoroom", "comparison", "p0", {
    cluster: "comparison",
  }),
  entry("PhotoRoom alternative for car photos", "/compare/shoturo-vs-photoroom", "comparison", "p0", {
    cluster: "comparison",
  }),
  entry("PhotoRoom for car listings", "/compare/shoturo-vs-photoroom", "comparison", "p0", { cluster: "comparison" }),
  entry("best PhotoRoom alternative car listing", "/compare/shoturo-vs-photoroom", "comparison", "p0", {
    cluster: "comparison",
  }),
  entry("Shoturo vs Spyne", "/compare/shoturo-vs-spyne", "comparison", "p0", { cluster: "comparison" }),
  entry("Shoturo vs CarBG", "/compare/shoturo-vs-carbg", "comparison", "p0", { cluster: "comparison" }),
  entry("Shoturo vs Canva car photos", "/compare/shoturo-vs-canva", "comparison", "p0", { cluster: "comparison" }),

  // —— P1: Classifieds / auto marketplaces (gap vs Photoroom product pages) ——
  entry("CarGurus listing photos", "/platforms/cargurus", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("improve CarGurus car photos", "/platforms/cargurus", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("Autotrader listing photos", "/platforms/autotrader", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("Autotrader car photo editor", "/platforms/autotrader", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("Craigslist car photos", "/platforms/craigslist-cars", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("Craigslist car listing pictures", "/platforms/craigslist-cars", "solution", "p1", {
    cluster: "platform-classifieds",
  }),
  entry("Cars.com listing photos", "/use-cases/vehicle-listing-photos", "solution", "p1", {
    cluster: "platform-classifieds",
    notes: "No dedicated page yet; route to vehicle-listing-photos until /platforms/cars-com exists.",
  }),

  // —— P1: Dealer / inventory (product photography cluster → vehicles) ——
  entry("AI photo editor car dealership inventory", "/use-cases/dealer-inventory-photos", "solution", "p1", {
    cluster: "role-dealer",
  }),
  entry("dealer inventory photos", "/use-cases/dealer-inventory-photos", "solution", "p1", { cluster: "role-dealer" }),
  entry("dealership photo editor", "/use-cases/dealer-inventory-photos", "solution", "p1", { cluster: "role-dealer" }),
  entry("vehicle inventory photography", "/use-cases/dealer-inventory-photos", "solution", "p1", {
    cluster: "role-dealer",
    notes: "Photoroom 'product photography' → dealer inventory stills.",
  }),
  entry("AI car photo editor pricing", "/pricing/private-sellers-vs-dealerships", "solution", "p1", {
    cluster: "role-dealer",
  }),

  // —— P1: Sell-to-portal photo angle (CarMax/Carvana CSV had no photo terms; long-tail intent) ——
  entry("photos before selling to CarMax", "/use-cases/carmax-sell-car-photos", "solution", "p1", {
    cluster: "sell-portal-photos",
    notes: "Do not target 'carmax sell my car' (transactional, not photo intent).",
  }),
  entry("CarMax sell my car photos", "/use-cases/carmax-sell-car-photos", "solution", "p1", {
    cluster: "sell-portal-photos",
    notes: "Photo modifier only; avoid competing on core CarMax sell keywords.",
  }),
  entry("photos before selling to Carvana", "/use-cases/carvana-sell-car-photos", "solution", "p1", {
    cluster: "sell-portal-photos",
  }),
  entry("Carvana sell my car photos", "/use-cases/carvana-sell-car-photos", "solution", "p1", {
    cluster: "sell-portal-photos",
  }),

  // —— P1: Virtual studio (Photoroom 'photo studio' → cars) ——
  entry("virtual car photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", { cluster: "tool-studio" }),
  entry("car listing photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", { cluster: "tool-studio" }),
  entry("car photo studio online", "/tools/virtual-car-photo-studio", "solution", "p1", { cluster: "tool-studio" }),

  // —— P1: Tool long-tail + white background ——
  entry("white background car photo", "/tools/car-photo-background-removal", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("car photo white background listing", "/tools/car-photo-background-removal", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("online car background remover", "/tools/car-photo-background-removal", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("car listing background editor", "/tools/background-changer", "solution", "p1", { cluster: "tool-background" }),
  entry("AI car photo editing", "/use-cases/vehicle-listing-photos", "solution", "p1", {
    cluster: "listing-core",
    notes: "PhotoAI-style 'ai photo editing' → real-photo listing workflow, not generation.",
  }),
  entry("edit car photos with AI", "/use-cases/vehicle-listing-photos", "solution", "p1", { cluster: "listing-core" }),

  // —— P1: Amazon / Shopify (vehicle-qualified only) ——
  entry("Amazon auto listing photos", "/platforms/amazon", "solution", "p1", { cluster: "platform-marketplace" }),
  entry("Shopify vehicle inventory photos", "/platforms/shopify", "solution", "p1", { cluster: "platform-marketplace" }),

  // —— P2: Ambiguous Planner terms (FAQ / secondary copy only) ——
  entry("auto background remover", "/tools/car-photo-background-removal", "solution", "p2", {
    cluster: "tool-background",
    notes: "Ambiguous: automatic vs automotive; always pair with 'car' on-page.",
  }),
  entry("automatic bg remover", "/tools/car-photo-background-removal", "solution", "p2", {
    cluster: "tool-background",
    notes: "Generic variant; mention only where car-photo intent is clear.",
  }),
  entry("background eraser online auto", "/tools/car-photo-background-removal", "solution", "p2", {
    cluster: "tool-background",
    notes: "Awkward Planner variant; use natural FAQ phrasing.",
  }),
  entry("photo auto enhancer", "/tools/photo-enhancer", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Ambiguous with automatic photo enhancer; require car-photo qualifier in title/H1.",
  }),
  entry("auto photo editor", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "Planner often means automatic, not automotive; use 'car' or 'vehicle listing' nearby.",
  }),
  entry("automatic photo editor", "/tools/photo-enhancer", "solution", "p2", {
    cluster: "tool-enhance",
    notes: "Only when copy clarifies automatic enhancement of car listing photos.",
  }),

  // —— P2: Problem / local / misc ——
  entry("improve car thumbnail click through listing", "/blog/turo-listing-photos-click-through-and-bookings", "problem", "p2", {
    cluster: "problem",
  }),
  entry("car photo lighting for listings", "/lighting/sunset", "problem", "p2", {
    cluster: "local",
    notes: "Lighting guides: /lighting/sunrise, /lighting/day, /lighting/sunset.",
  }),
  entry("Miami car listing photos", "/usa/miami", "local", "p2", {
    cluster: "local",
    notes: "Example city hub; swap city slug from public catalog.",
  }),
  entry("Shoturo FAQ car photos", "/faq", "problem", "p2", { cluster: "brand" }),
  entry("photoroom app car listing", "/compare/shoturo-vs-photoroom", "comparison", "p2", {
    cluster: "comparison",
    notes: "Brand navigational query; comparison page captures alternative intent.",
  }),
  entry("photoroom background car", "/compare/shoturo-vs-photoroom", "comparison", "p2", { cluster: "comparison" }),

  // —— P2: Do not build dedicated pages (documented rejects) ——
  entry("carmax sell my car", "/use-cases/carmax-sell-car-photos", "solution", "p2", {
    cluster: "sell-portal-photos",
    notes: "REJECT primary targeting: transactional CarMax intent. Page must lead with photos, not sell flow.",
  }),
  entry("carvana sell my car", "/use-cases/carvana-sell-car-photos", "solution", "p2", {
    cluster: "sell-portal-photos",
    notes: "REJECT primary targeting: transactional Carvana intent.",
  }),
  entry("ai photo generator car", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "REJECT generation positioning; route to real-photo editing. Consider blog: editing vs generation.",
  }),
  entry("ai image generator", "/use-cases/vehicle-listing-photos", "solution", "p2", {
    cluster: "listing-core",
    notes: "REJECT: PhotoAI cluster; not Shoturo product shape.",
  }),
];

const PRIORITY_ORDER: Record<KeywordPriority, number> = { p0: 0, p1: 1, p2: 2 };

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

/** Keywords mapped to a path, sorted by priority. */
export function getKeywordsForPath(path: string): KeywordTarget[] {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return SEO_KEYWORD_MAP.filter((item) => item.targetPath === normalized).sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );
}

/** Unique target paths that have at least one P0 keyword. */
export function getP0TargetPaths(): string[] {
  return [...new Set(SEO_KEYWORD_MAP.filter((item) => item.priority === "p0").map((item) => item.targetPath))].sort();
}

/** Entries flagged in notes as poor primary targets (for content QA). */
export function getRejectedPrimaryKeywords(): KeywordTarget[] {
  return SEO_KEYWORD_MAP.filter((item) => item.notes?.includes("REJECT"));
}
