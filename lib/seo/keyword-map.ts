/**
 * Keyword-first SEO map for Shoturo.
 * PAGE_PRIMARY_KEYWORDS is the source of truth: one proven commercial head term per URL.
 * SEO_KEYWORD_MAP adds secondaries (2–4 per path) grouped by intent cluster for internal linking,
 * title/H1 QA, and content briefs. Reject zero-volume invented primaries via DEPRECATED_PRIMARY_PATTERNS.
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
  /** Exactly one PRIMARY per targetPath in SEO_KEYWORD_MAP */
  isPrimary?: boolean;
  notes?: string;
};

/** Canonical primary keyword per marketing URL (source of truth). */
export const PAGE_PRIMARY_KEYWORDS: Record<string, string> = {
  "/": "automotive photo editor",
  "/car-background": "car background",
  "/sell-car-photos": "sell my car online",
  "/for-dealers": "car merchandising",
  "/product": "car photo editing app",
  "/tools": "edit car photos",
  "/tools/category/background-editing": "car photo background",
  "/tools/category/photo-enhancement": "professional car photos",
  "/tools/category/batch-editing": "bulk photo editor",
  "/tools/category/resize-export": "car photo editing",
  "/tool-categories": "photo editing tools",
  "/tools/background-remover": "car background remover",
  "/tools/change-background-color": "car background changer",
  "/tools/photo-enhancer": "automotive photo editing",
  "/tools/white-background": "car on white background",
  "/tools/black-background": "car on black background",
  "/tools/customize-background": "car background for editing",
  "/tools/add-background": "car background replacement",
  "/tools/edit-with-ai": "car image editor",
  "/tools/instant-shadows": "shadow effect photo",
  "/tools/image-resizer": "resize image online",
  "/tools/bulk-resize-images": "bulk resize images",
  "/tools/batch-mode": "batch photo editor",
  "/tools/blur-background": "blur background",
  "/tools/image-brightener": "image brightener",
  "/tools/car-photo-beautifier": "beautify car listing photos",
  "/tools/transparent-background": "car on transparent background",
  "/tools/virtual-car-photo-studio": "virtual studio",
  "/batch": "bulk car photo editor",
  "/glossary": "car listing photo glossary",
  "/background-library": "listing background library",
  "/customer-stories": "car photo editing reviews",
  "/use-cases/sell-car-online": "how to sell a car online",
  "/use-cases/marketplace-listings": "car photos for sale",
  "/use-cases/indie-used-car-lots": "car lot photos",
  "/use-cases/car-flippers-wholesale": "used car photos",
  "/platforms/turo": "turo photos",
  "/platforms/facebook-marketplace": "facebook marketplace sell car",
  "/platforms/cargurus": "cargurus car photos",
  "/platforms/autotrader": "autotrader photos",
  "/platforms/craigslist-cars": "how to photograph a car for sale",
  "/compare/shoturo-vs-photoroom": "photoroom alternative",
  "/compare/shoturo-vs-spyne": "spyne ai",
  "/compare/shoturo-vs-carbg": "carbg",
  "/compare/shoturo-vs-canva": "canva photo editor",
  "/compare/shoturo-vs-autofox": "autofox",
  "/compare/shoturo-vs-motorcut": "motorcut",
  "/compare/shoturo-vs-remove-bg": "remove bg",
  "/compare/shoturo-vs-car-studio-ai": "car studio ai",
  "/guides": "car photography guide",
  "/guides/car-photography": "car photography",
  "/guides/how-to-take-car-photos-for-sale": "how to take car photos for sale",
  "/guides/car-photography-tips": "car photography tips",
  "/guides/edit-car-photos-without-photoshop": "car photoshop",
  "/guides/turo-photos": "turo photo guide",
  "/blog/car-background-removal-for-listings": "car background removal",
  "/blog/photoroom-alternative-for-car-listings": "photoroom alternative car listings",
  "/blog/best-ai-photo-editor-for-car-photos-2026": "best car photo editor",
  "/blog/edit-car-photos-for-facebook-marketplace": "edit car photos facebook marketplace",
  "/blog/remove-background-from-car-photo-guide": "remove background from car photo",
  "/blog/car-photo-background-changer-guide": "car photo background changer",
  "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026": "best vehicle listing photo editor",
  "/blog/car-photo-editor-pricing-private-seller-vs-dealership": "listing photo editing pricing",
  "/blog/shoturo-vs-spyne-private-seller-vs-dealership": "shoturo vs spyne",
  "/blog/autofox-alternative-for-turo-hosts": "autofox alternative",
  "/blog/alternative-to-motorcut-for-car-listings": "motorcut alternative",
  "/blog/spyne-and-car-studio-alternatives-for-sellers": "spyne car studio alternatives",
  "/pricing": "car photo editing pricing",
  "/faq": "automotive photo editor faq",
  "/testimonials": "shoturo reviews",
  "/usa": "car photography usa",
  "/canada": "car photography canada",
};

const DEPRECATED_PRIMARY_PATTERNS = [
  /turo listing photos/i,
  /vehicle listing photos/i,
  /ai photo editor/i,
  /listing studio/i,
  /ai car photo editor/i,
  /^car photo editor$/i,
];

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
  // —— P0: core hubs & landing pages ——
  entry("automotive photo editor", "/", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "PRIMARY: proven commercial head; car listing context on-page.",
  }),
  entry("automotive photo editing", "/", "solution", "p1", {
    cluster: "listing-core",
    notes: "Trending variant (Google Trends BREAKOUT); secondary on home.",
  }),
  entry("car photo editor", "/", "solution", "p1", {
    cluster: "listing-core",
    notes: "Support variant on home; /blog roundup owns car photo editor primary.",
  }),
  entry("edit car photos online", "/", "solution", "p1", { cluster: "listing-core" }),
  entry("ai car photo editor", "/", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary pattern; FAQ support only.",
  }),

  entry("car background", "/car-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car background for editing", "/car-background", "solution", "p1", { cluster: "tool-background" }),
  entry("car photo background", "/car-background", "solution", "p1", { cluster: "tool-background" }),
  entry("automotive background", "/car-background", "solution", "p1", { cluster: "tool-background" }),

  entry("sell my car online", "/sell-car-photos", "solution", "p0", {
    cluster: "role-private-seller",
    isPrimary: true,
  }),
  entry("photos to sell my car", "/sell-car-photos", "solution", "p1", { cluster: "role-private-seller" }),
  entry("how to sell a car online", "/sell-car-photos", "solution", "p1", { cluster: "role-private-seller" }),
  entry("car listing photos private seller", "/sell-car-photos", "solution", "p1", { cluster: "role-private-seller" }),

  entry("car merchandising", "/for-dealers", "solution", "p0", {
    cluster: "role-dealer",
    isPrimary: true,
  }),
  entry("dealer inventory photos", "/for-dealers", "solution", "p1", { cluster: "role-dealer" }),
  entry("car lot photos", "/for-dealers", "solution", "p1", { cluster: "role-dealer" }),
  entry("automotive merchandising software", "/for-dealers", "solution", "p1", { cluster: "role-dealer" }),

  entry("edit car photos", "/product", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("car photo editing workflow", "/product", "solution", "p1", { cluster: "listing-core" }),
  entry("improve car listing photos", "/product", "solution", "p1", { cluster: "listing-core" }),
  entry("car listing photo editor", "/product", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary pattern; support copy only.",
  }),

  entry("edit car photos", "/tools", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
    notes: "PRIMARY: tools hub; shares head with /product but owns tool discovery intent.",
  }),
  entry("car photo editing app", "/tools", "solution", "p1", { cluster: "listing-core" }),
  entry("automotive photo editing", "/tools", "solution", "p1", { cluster: "listing-core" }),
  entry("car photo editing tools", "/tools", "solution", "p1", { cluster: "listing-core" }),

  // —— Tool categories ——
  entry("car background for editing", "/tools/category/background-editing", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car background changer", "/tools/category/background-editing", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("car photo background", "/tools/category/background-editing", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("remove car background", "/tools/category/background-editing", "solution", "p1", {
    cluster: "tool-background",
  }),

  entry("professional car photos", "/tools/category/photo-enhancement", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("car photo enhancement tools", "/tools/category/photo-enhancement", "solution", "p1", { cluster: "tool-enhance" }),
  entry("enhance car photos", "/tools/category/photo-enhancement", "solution", "p1", { cluster: "tool-enhance" }),
  entry("car photo enhancer", "/tools/category/photo-enhancement", "solution", "p1", { cluster: "tool-enhance" }),
  entry("brighten car photos", "/tools/category/photo-enhancement", "solution", "p1", { cluster: "tool-enhance" }),

  entry("bulk photo editor", "/tools/category/batch-editing", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("batch car photo editing", "/tools/category/batch-editing", "solution", "p1", { cluster: "tool-enhance" }),
  entry("edit multiple car photos", "/tools/category/batch-editing", "solution", "p1", { cluster: "tool-enhance" }),

  entry("car photo editing", "/tools/category/resize-export", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("resize car photos", "/tools/category/resize-export", "solution", "p1", { cluster: "tool-enhance" }),
  entry("car photo size for listings", "/tools/category/resize-export", "solution", "p1", {
    cluster: "tool-enhance",
  }),
  entry("export car listing photos", "/tools/category/resize-export", "solution", "p1", { cluster: "tool-enhance" }),

  entry("car photo editing app", "/tool-categories", "solution", "p0", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("car photo editing tools", "/tool-categories", "solution", "p1", { cluster: "listing-core" }),
  entry("automotive photo editing software", "/tool-categories", "solution", "p1", { cluster: "listing-core" }),
  entry("vehicle photo editor", "/tool-categories", "solution", "p1", { cluster: "listing-core" }),

  // —— P0: individual tools ——
  entry("car photo background", "/tools/background-remover", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("remove background from car photo", "/tools/background-remover", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("car background remover", "/tools/background-remover", "solution", "p1", { cluster: "tool-background" }),
  entry("transparent car background", "/tools/background-remover", "solution", "p1", { cluster: "tool-background" }),

  entry("car background changer", "/tools/change-background-color", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("change car photo background", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("car photo background changer", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("listing background color car", "/tools/change-background-color", "solution", "p1", {
    cluster: "tool-background",
  }),

  entry("professional car photos", "/tools/photo-enhancer", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("enhance car listing photos", "/tools/photo-enhancer", "solution", "p1", { cluster: "tool-enhance" }),
  entry("improve car photo quality", "/tools/photo-enhancer", "solution", "p1", { cluster: "tool-enhance" }),
  entry("car photo clarity", "/tools/photo-enhancer", "solution", "p1", { cluster: "tool-enhance" }),

  entry("car on white background", "/tools/white-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("white background car photo", "/tools/white-background", "solution", "p1", { cluster: "tool-background" }),
  entry("classified white background car", "/tools/white-background", "solution", "p1", { cluster: "tool-background" }),
  entry("car listing white background", "/tools/white-background", "solution", "p1", { cluster: "tool-background" }),

  entry("car on white background", "/tools/black-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
    notes: "PRIMARY per keyword map; on-page differentiates black vs white hero intent.",
  }),
  entry("car on black background", "/tools/black-background", "solution", "p1", { cluster: "tool-background" }),
  entry("black background car photo", "/tools/black-background", "solution", "p1", { cluster: "tool-background" }),
  entry("premium black car listing photo", "/tools/black-background", "solution", "p1", { cluster: "tool-background" }),

  entry("car background for editing", "/tools/customize-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("customize car listing background", "/tools/customize-background", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("brand car photo background", "/tools/customize-background", "solution", "p1", { cluster: "tool-background" }),
  entry("fleet car background consistency", "/tools/customize-background", "solution", "p1", {
    cluster: "tool-background",
  }),

  entry("car background replacement", "/tools/add-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("add background to car photo", "/tools/add-background", "solution", "p1", { cluster: "tool-background" }),
  entry("replace car photo background", "/tools/add-background", "solution", "p1", { cluster: "tool-background" }),
  entry("car photo with new background", "/tools/add-background", "solution", "p1", { cluster: "tool-background" }),

  entry("automotive photo editing", "/tools/edit-with-ai", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("edit car photos with ai", "/tools/edit-with-ai", "solution", "p1", { cluster: "tool-enhance" }),
  entry("ai car photo editing", "/tools/edit-with-ai", "solution", "p1", { cluster: "tool-enhance" }),
  entry("automotive photo editor", "/tools/edit-with-ai", "solution", "p1", { cluster: "tool-enhance" }),

  entry("automotive photo editing", "/tools/instant-shadows", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
    notes: "PRIMARY per keyword map; shadows are the on-page differentiator.",
  }),
  entry("car photo ground shadow", "/tools/instant-shadows", "solution", "p1", { cluster: "tool-enhance" }),
  entry("add shadow to car listing photo", "/tools/instant-shadows", "solution", "p1", { cluster: "tool-enhance" }),
  entry("car photo shadows", "/tools/instant-shadows", "solution", "p1", { cluster: "tool-enhance" }),

  entry("car photo editing", "/tools/image-resizer", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("resize car listing photos", "/tools/image-resizer", "solution", "p1", { cluster: "tool-enhance" }),
  entry("car photo dimensions", "/tools/image-resizer", "solution", "p1", { cluster: "tool-enhance" }),
  entry("resize car photos for marketplace", "/tools/image-resizer", "solution", "p1", { cluster: "tool-enhance" }),

  entry("batch photo editor", "/tools/bulk-resize-images", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("bulk resize car photos", "/tools/bulk-resize-images", "solution", "p1", { cluster: "tool-enhance" }),
  entry("resize car inventory photos batch", "/tools/bulk-resize-images", "solution", "p1", {
    cluster: "tool-enhance",
  }),
  entry("bulk car photo editing", "/tools/bulk-resize-images", "solution", "p1", { cluster: "tool-enhance" }),

  entry("batch photo editor", "/tools/batch-mode", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("batch edit car listing photos", "/tools/batch-mode", "solution", "p1", { cluster: "tool-enhance" }),
  entry("bulk edit car photos listing", "/tools/batch-mode", "solution", "p1", { cluster: "tool-enhance" }),
  entry("edit multiple car listing photos", "/tools/batch-mode", "solution", "p1", { cluster: "tool-enhance" }),

  entry("car photo background", "/tools/blur-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("blur car photo background", "/tools/blur-background", "solution", "p1", { cluster: "tool-background" }),
  entry("car background blur listing", "/tools/blur-background", "solution", "p1", { cluster: "tool-background" }),
  entry("depth of field car listing photo", "/tools/blur-background", "solution", "p1", { cluster: "tool-background" }),

  entry("professional car photos", "/tools/image-brightener", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("brighten dark car photo", "/tools/image-brightener", "solution", "p1", { cluster: "tool-enhance" }),
  entry("fix underexposed car listing photo", "/tools/image-brightener", "solution", "p1", {
    cluster: "tool-enhance",
  }),
  entry("brighten car listing photos", "/tools/image-brightener", "solution", "p1", { cluster: "tool-enhance" }),

  entry("professional car photos", "/tools/car-photo-beautifier", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("beautify car listing photos", "/tools/car-photo-beautifier", "solution", "p1", { cluster: "tool-enhance" }),
  entry("polish car listing photo", "/tools/car-photo-beautifier", "solution", "p1", { cluster: "tool-enhance" }),
  entry("car photo makeover", "/tools/car-photo-beautifier", "solution", "p1", { cluster: "tool-enhance" }),

  entry("car on transparent background", "/tools/transparent-background", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("transparent background car photo", "/tools/transparent-background", "solution", "p1", {
    cluster: "tool-background",
  }),
  entry("car png cutout", "/tools/transparent-background", "solution", "p1", { cluster: "tool-background" }),
  entry("car photo transparent png", "/tools/transparent-background", "solution", "p1", {
    cluster: "tool-background",
  }),

  entry("automotive photo editing", "/tools/virtual-car-photo-studio", "solution", "p0", {
    cluster: "tool-studio",
    isPrimary: true,
  }),
  entry("virtual car photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", { cluster: "tool-studio" }),
  entry("online car photo studio", "/tools/virtual-car-photo-studio", "solution", "p1", { cluster: "tool-studio" }),
  entry("car listing virtual studio", "/tools/virtual-car-photo-studio", "solution", "p1", { cluster: "tool-studio" }),

  // —— Resource hubs ——
  entry("batch photo editor", "/batch", "solution", "p0", {
    cluster: "tool-enhance",
    isPrimary: true,
  }),
  entry("batch car photo editing", "/batch", "solution", "p1", { cluster: "tool-enhance" }),
  entry("bulk car photo editor", "/batch", "solution", "p1", { cluster: "tool-enhance" }),
  entry("dealer batch photo editing", "/batch", "solution", "p1", { cluster: "role-dealer" }),

  entry("car photography tips", "/glossary", "problem", "p1", {
    cluster: "problem",
    isPrimary: true,
  }),
  entry("car listing photo terms", "/glossary", "problem", "p1", { cluster: "problem" }),
  entry("automotive photography glossary", "/glossary", "problem", "p1", { cluster: "problem" }),
  entry("vehicle photo vocabulary", "/glossary", "problem", "p2", { cluster: "problem" }),

  entry("car background for editing", "/background-library", "solution", "p0", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car background library", "/background-library", "solution", "p1", { cluster: "tool-background" }),
  entry("listing background templates", "/background-library", "solution", "p1", { cluster: "tool-background" }),
  entry("dealership photo backgrounds", "/background-library", "solution", "p1", { cluster: "role-dealer" }),

  entry("professional car photos", "/customer-stories", "solution", "p1", {
    cluster: "brand",
    isPrimary: true,
  }),
  entry("car listing photo results", "/customer-stories", "solution", "p1", { cluster: "brand" }),
  entry("dealer photo editing case study", "/customer-stories", "solution", "p1", { cluster: "role-dealer" }),
  entry("before after car photos", "/customer-stories", "solution", "p1", { cluster: "brand" }),

  // —— Use cases ——
  entry("how to sell a car online", "/use-cases/sell-car-online", "solution", "p0", {
    cluster: "role-private-seller",
    isPrimary: true,
  }),
  entry("sell car online photos", "/use-cases/sell-car-online", "solution", "p1", { cluster: "role-private-seller" }),
  entry("photos to sell my car", "/use-cases/sell-car-online", "solution", "p1", { cluster: "role-private-seller" }),
  entry("private seller car listing photos", "/use-cases/sell-car-online", "solution", "p1", {
    cluster: "role-private-seller",
  }),

  entry("facebook marketplace sell car", "/use-cases/marketplace-listings", "solution", "p0", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("marketplace car listing photos", "/use-cases/marketplace-listings", "solution", "p1", {
    cluster: "platform-marketplace",
  }),
  entry("edit car photos for facebook marketplace", "/use-cases/marketplace-listings", "solution", "p1", {
    cluster: "platform-marketplace",
  }),
  entry("online marketplace car photos", "/use-cases/marketplace-listings", "solution", "p1", {
    cluster: "platform-marketplace",
  }),

  entry("car lot photos", "/use-cases/indie-used-car-lots", "solution", "p0", {
    cluster: "role-dealer",
    isPrimary: true,
  }),
  entry("independent dealer inventory photos", "/use-cases/indie-used-car-lots", "solution", "p1", {
    cluster: "role-dealer",
  }),
  entry("used car lot photography", "/use-cases/indie-used-car-lots", "solution", "p1", { cluster: "role-dealer" }),
  entry("small dealership photo workflow", "/use-cases/indie-used-car-lots", "solution", "p1", {
    cluster: "role-dealer",
  }),

  entry("used car photos", "/use-cases/car-flippers-wholesale", "solution", "p0", {
    cluster: "role-private-seller",
    isPrimary: true,
  }),
  entry("car flipper listing photos", "/use-cases/car-flippers-wholesale", "solution", "p1", {
    cluster: "role-private-seller",
  }),
  entry("wholesale car photography", "/use-cases/car-flippers-wholesale", "solution", "p1", {
    cluster: "role-private-seller",
  }),
  entry("quick car listing photos", "/use-cases/car-flippers-wholesale", "solution", "p1", {
    cluster: "role-private-seller",
  }),

  // —— Platforms ——
  entry("turo photos", "/platforms/turo", "solution", "p0", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("turo listing photo requirements", "/platforms/turo", "solution", "p1", { cluster: "platform-turo" }),
  entry("edit turo car photos", "/platforms/turo", "solution", "p1", { cluster: "platform-turo" }),
  entry("best photos for turo", "/platforms/turo", "solution", "p1", { cluster: "platform-turo" }),

  entry("facebook marketplace sell car", "/platforms/facebook-marketplace", "solution", "p0", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("facebook marketplace car photos", "/platforms/facebook-marketplace", "solution", "p1", {
    cluster: "platform-marketplace",
  }),
  entry("how to photograph car for facebook marketplace", "/platforms/facebook-marketplace", "solution", "p1", {
    cluster: "platform-marketplace",
  }),
  entry("edit photos facebook marketplace car", "/platforms/facebook-marketplace", "solution", "p1", {
    cluster: "platform-marketplace",
  }),

  entry("car photos for sale", "/platforms/cargurus", "solution", "p0", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("cargurus listing photos", "/platforms/cargurus", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("improve cargurus car photos", "/platforms/cargurus", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("cargurus photo requirements", "/platforms/cargurus", "solution", "p1", { cluster: "platform-classifieds" }),

  entry("car photos for sale", "/platforms/autotrader", "solution", "p0", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("autotrader listing photos", "/platforms/autotrader", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("autotrader car photo tips", "/platforms/autotrader", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("dealer autotrader photos", "/platforms/autotrader", "solution", "p1", { cluster: "role-dealer" }),

  entry("how to photograph a car for sale", "/platforms/craigslist-cars", "problem", "p0", {
    cluster: "platform-classifieds",
    isPrimary: true,
  }),
  entry("craigslist car photos", "/platforms/craigslist-cars", "solution", "p1", { cluster: "platform-classifieds" }),
  entry("craigslist car listing pictures", "/platforms/craigslist-cars", "solution", "p1", {
    cluster: "platform-classifieds",
  }),
  entry("sell car on craigslist photos", "/platforms/craigslist-cars", "solution", "p1", {
    cluster: "platform-classifieds",
  }),

  // —— Comparisons ——
  entry("photoroom alternative", "/compare/shoturo-vs-photoroom", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("photoroom alternative for car photos", "/compare/shoturo-vs-photoroom", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("photoroom vs shoturo", "/compare/shoturo-vs-photoroom", "comparison", "p1", { cluster: "comparison" }),
  entry("photoroom car listing", "/compare/shoturo-vs-photoroom", "comparison", "p2", { cluster: "comparison" }),

  entry("spyne ai", "/compare/shoturo-vs-spyne", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("spyne alternative", "/compare/shoturo-vs-spyne", "comparison", "p1", { cluster: "comparison" }),
  entry("shoturo vs spyne", "/compare/shoturo-vs-spyne", "comparison", "p1", { cluster: "comparison" }),
  entry("spyne automotive photography", "/compare/shoturo-vs-spyne", "comparison", "p1", { cluster: "comparison" }),

  entry("carbg", "/compare/shoturo-vs-carbg", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("carbg alternative", "/compare/shoturo-vs-carbg", "comparison", "p1", { cluster: "comparison" }),
  entry("shoturo vs carbg", "/compare/shoturo-vs-carbg", "comparison", "p1", { cluster: "comparison" }),
  entry("car background remover carbg", "/compare/shoturo-vs-carbg", "comparison", "p2", { cluster: "comparison" }),

  entry("photoroom alternative", "/compare/shoturo-vs-canva", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
    notes: "PRIMARY per keyword map; on-page frames Canva vs automotive workflow.",
  }),
  entry("canva car photo editor", "/compare/shoturo-vs-canva", "comparison", "p1", { cluster: "comparison" }),
  entry("shoturo vs canva car photos", "/compare/shoturo-vs-canva", "comparison", "p1", { cluster: "comparison" }),
  entry("canva background remover car", "/compare/shoturo-vs-canva", "comparison", "p2", { cluster: "comparison" }),

  entry("autofox", "/compare/shoturo-vs-autofox", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("autofox alternative", "/compare/shoturo-vs-autofox", "comparison", "p1", { cluster: "comparison" }),
  entry("shoturo vs autofox", "/compare/shoturo-vs-autofox", "comparison", "p1", { cluster: "comparison" }),
  entry("autofox car photos", "/compare/shoturo-vs-autofox", "comparison", "p1", { cluster: "comparison" }),

  entry("motorcut", "/compare/shoturo-vs-motorcut", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("motorcut alternative", "/compare/shoturo-vs-motorcut", "comparison", "p1", { cluster: "comparison" }),
  entry("shoturo vs motorcut", "/compare/shoturo-vs-motorcut", "comparison", "p1", { cluster: "comparison" }),
  entry("motorcut car listings", "/compare/shoturo-vs-motorcut", "comparison", "p1", { cluster: "comparison" }),

  entry("photoroom alternative", "/compare/shoturo-vs-remove-bg", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
    notes: "PRIMARY per keyword map; on-page frames remove.bg vs car workflow.",
  }),
  entry("remove.bg alternative car", "/compare/shoturo-vs-remove-bg", "comparison", "p1", { cluster: "comparison" }),
  entry("remove background car remove.bg", "/compare/shoturo-vs-remove-bg", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("remove.bg vs shoturo", "/compare/shoturo-vs-remove-bg", "comparison", "p1", { cluster: "comparison" }),

  entry("car studio ai", "/compare/shoturo-vs-car-studio-ai", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("car studio ai alternative", "/compare/shoturo-vs-car-studio-ai", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("shoturo vs car studio ai", "/compare/shoturo-vs-car-studio-ai", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("car studio ai pricing", "/compare/shoturo-vs-car-studio-ai", "comparison", "p2", { cluster: "comparison" }),

  // —— Guides ——
  entry("car photography", "/guides", "problem", "p1", {
    cluster: "problem",
    isPrimary: true,
  }),
  entry("automotive photography guide", "/guides", "problem", "p1", { cluster: "problem" }),
  entry("how to photograph a car", "/guides", "problem", "p1", { cluster: "problem" }),
  entry("vehicle photography tips", "/guides", "problem", "p1", { cluster: "problem" }),

  entry("car photography", "/guides/car-photography", "problem", "p1", {
    cluster: "problem",
    isPrimary: true,
  }),
  entry("automotive photo shoot tips", "/guides/car-photography", "problem", "p1", { cluster: "problem" }),
  entry("car photo angles", "/guides/car-photography", "problem", "p1", { cluster: "problem" }),
  entry("outdoor car photography", "/guides/car-photography", "problem", "p1", { cluster: "problem" }),

  entry("how to take car photos for sale", "/guides/how-to-take-car-photos-for-sale", "problem", "p1", {
    cluster: "problem",
    isPrimary: true,
  }),
  entry("car photos for private sale", "/guides/how-to-take-car-photos-for-sale", "problem", "p1", {
    cluster: "role-private-seller",
  }),
  entry("best angles to sell a car", "/guides/how-to-take-car-photos-for-sale", "problem", "p1", {
    cluster: "problem",
  }),
  entry("car listing photo checklist", "/guides/how-to-take-car-photos-for-sale", "problem", "p1", {
    cluster: "problem",
  }),

  entry("car photography tips", "/guides/car-photography-tips", "problem", "p1", {
    cluster: "problem",
    isPrimary: true,
  }),
  entry("car photo lighting tips", "/guides/car-photography-tips", "problem", "p1", { cluster: "problem" }),
  entry("smartphone car photography", "/guides/car-photography-tips", "problem", "p1", { cluster: "problem" }),
  entry("car detail photo tips", "/guides/car-photography-tips", "problem", "p1", { cluster: "problem" }),

  entry("car photoshop", "/guides/edit-car-photos-without-photoshop", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("edit car photos without photoshop", "/guides/edit-car-photos-without-photoshop", "solution", "p1", {
    cluster: "listing-core",
  }),
  entry("car photo editing no photoshop", "/guides/edit-car-photos-without-photoshop", "solution", "p1", {
    cluster: "listing-core",
  }),
  entry("free car photo editor", "/guides/edit-car-photos-without-photoshop", "solution", "p1", {
    cluster: "listing-core",
  }),

  entry("turo photos", "/guides/turo-photos", "problem", "p1", {
    cluster: "platform-turo",
    isPrimary: true,
  }),
  entry("turo photography guide", "/guides/turo-photos", "problem", "p1", { cluster: "platform-turo" }),
  entry("turo host photo tips", "/guides/turo-photos", "problem", "p1", { cluster: "platform-turo" }),
  entry("turo photo requirements", "/guides/turo-photos", "problem", "p1", { cluster: "platform-turo" }),

  // —— Blog ——
  entry("car background", "/blog/car-background-removal-for-listings", "problem", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car background removal", "/blog/car-background-removal-for-listings", "problem", "p1", {
    cluster: "tool-background",
  }),
  entry("remove car background for listings", "/blog/car-background-removal-for-listings", "problem", "p1", {
    cluster: "tool-background",
  }),
  entry("automotive background removal", "/blog/car-background-removal-for-listings", "problem", "p1", {
    cluster: "tool-background",
  }),

  entry("photoroom alternative", "/blog/photoroom-alternative-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("photoroom alternative for car listings", "/blog/photoroom-alternative-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("photoroom car listing photos", "/blog/photoroom-alternative-for-car-listings", "comparison", "p2", {
    cluster: "comparison",
    notes: "DEPRECATED primary pattern; support FAQ only.",
  }),
  entry("best photoroom alternative cars", "/blog/photoroom-alternative-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
  }),

  entry("automotive photo editor", "/blog/best-ai-photo-editor-for-car-photos-2026", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("best ai photo editor for car photos", "/blog/best-ai-photo-editor-for-car-photos-2026", "solution", "p1", {
    cluster: "listing-core",
  }),
  entry("ai car photo editor 2026", "/blog/best-ai-photo-editor-for-car-photos-2026", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary pattern; support only.",
  }),
  entry("best automotive photo editing software", "/blog/best-ai-photo-editor-for-car-photos-2026", "solution", "p1", {
    cluster: "listing-core",
  }),

  entry("facebook marketplace sell car", "/blog/edit-car-photos-for-facebook-marketplace", "problem", "p1", {
    cluster: "platform-marketplace",
    isPrimary: true,
  }),
  entry("how to edit car photos for facebook marketplace", "/blog/edit-car-photos-for-facebook-marketplace", "problem", "p1", {
    cluster: "platform-marketplace",
  }),
  entry("facebook marketplace car photo editor", "/blog/edit-car-photos-for-facebook-marketplace", "problem", "p1", {
    cluster: "platform-marketplace",
  }),
  entry("marketplace car photo tips", "/blog/edit-car-photos-for-facebook-marketplace", "problem", "p1", {
    cluster: "platform-marketplace",
  }),

  entry("car photo background", "/blog/remove-background-from-car-photo-guide", "problem", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("remove background from car photo", "/blog/remove-background-from-car-photo-guide", "problem", "p1", {
    cluster: "tool-background",
  }),
  entry("cheapest way to remove car photo background", "/blog/remove-background-from-car-photo-guide", "problem", "p2", {
    cluster: "affordability",
  }),
  entry("car background remover guide", "/blog/remove-background-from-car-photo-guide", "problem", "p1", {
    cluster: "tool-background",
  }),

  entry("car background changer", "/blog/car-photo-background-changer-guide", "problem", "p1", {
    cluster: "tool-background",
    isPrimary: true,
  }),
  entry("car photo background changer", "/blog/car-photo-background-changer-guide", "problem", "p1", {
    cluster: "tool-background",
  }),
  entry("change car photo background guide", "/blog/car-photo-background-changer-guide", "problem", "p1", {
    cluster: "tool-background",
  }),
  entry("car background replacement guide", "/blog/car-photo-background-changer-guide", "problem", "p1", {
    cluster: "tool-background",
  }),

  entry("car photo editor", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p1", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("best car photo editor for listings", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p1", {
    cluster: "listing-core",
  }),
  entry("vehicle listing photo editor", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary pattern; support only.",
  }),
  entry("ai photo editor car listings", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026", "solution", "p2", {
    cluster: "listing-core",
    notes: "DEPRECATED primary pattern; support only.",
  }),

  entry("car photo editing", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p1", {
    cluster: "affordability",
    isPrimary: true,
  }),
  entry("car photo editor pricing", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p1", {
    cluster: "affordability",
  }),
  entry("dealership vs private seller photo editing cost", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p1", {
    cluster: "affordability",
  }),
  entry("affordable car photo editing", "/blog/car-photo-editor-pricing-private-seller-vs-dealership", "solution", "p1", {
    cluster: "affordability",
  }),

  entry("spyne ai", "/blog/shoturo-vs-spyne-private-seller-vs-dealership", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("shoturo vs spyne dealerships", "/blog/shoturo-vs-spyne-private-seller-vs-dealership", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("spyne pricing private seller", "/blog/shoturo-vs-spyne-private-seller-vs-dealership", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("spyne alternative dealerships", "/blog/shoturo-vs-spyne-private-seller-vs-dealership", "comparison", "p1", {
    cluster: "comparison",
  }),

  entry("autofox", "/blog/autofox-alternative-for-turo-hosts", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("autofox alternative for turo", "/blog/autofox-alternative-for-turo-hosts", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("alternatives to autofox", "/blog/autofox-alternative-for-turo-hosts", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("autofox turo hosts", "/blog/autofox-alternative-for-turo-hosts", "comparison", "p1", {
    cluster: "platform-turo",
  }),

  entry("motorcut", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("alternative to motorcut", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("motorcut alternative private sellers", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("motorcut car listings", "/blog/alternative-to-motorcut-for-car-listings", "comparison", "p1", {
    cluster: "comparison",
  }),

  entry("spyne ai", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p1", {
    cluster: "comparison",
    isPrimary: true,
  }),
  entry("car studio ai alternative", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("best spyne alternatives", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p1", {
    cluster: "comparison",
  }),
  entry("spyne and car studio alternatives", "/blog/spyne-and-car-studio-alternatives-for-sellers", "comparison", "p1", {
    cluster: "comparison",
  }),

  // —— Support & geo ——
  entry("car photo editing", "/pricing", "solution", "p0", {
    cluster: "affordability",
    isPrimary: true,
  }),
  entry("car photo editor pricing", "/pricing", "solution", "p1", { cluster: "affordability" }),
  entry("automotive photo editing cost", "/pricing", "solution", "p1", { cluster: "affordability" }),
  entry("dealer photo editing pricing", "/pricing", "solution", "p1", { cluster: "role-dealer" }),

  entry("automotive photo editor", "/faq", "problem", "p1", {
    cluster: "listing-core",
    isPrimary: true,
  }),
  entry("car photo editing faq", "/faq", "problem", "p1", { cluster: "listing-core" }),
  entry("how does shoturo work", "/faq", "problem", "p1", { cluster: "brand" }),
  entry("car listing photo questions", "/faq", "problem", "p2", { cluster: "problem" }),

  entry("professional car photos", "/testimonials", "solution", "p1", {
    cluster: "brand",
    isPrimary: true,
  }),
  entry("car photo editor reviews", "/testimonials", "solution", "p1", { cluster: "brand" }),
  entry("dealer photo editing testimonials", "/testimonials", "solution", "p1", { cluster: "role-dealer" }),
  entry("turo host photo tool reviews", "/testimonials", "solution", "p1", { cluster: "platform-turo" }),

  entry("car photography", "/usa", "local", "p1", {
    cluster: "local",
    isPrimary: true,
  }),
  entry("usa car listing photos", "/usa", "local", "p1", { cluster: "local" }),
  entry("american car photo editor", "/usa", "local", "p1", { cluster: "local" }),
  entry("us dealership photo editing", "/usa", "local", "p1", { cluster: "role-dealer" }),

  entry("car photography", "/canada", "local", "p1", {
    cluster: "local",
    isPrimary: true,
  }),
  entry("canada car listing photos", "/canada", "local", "p1", { cluster: "local" }),
  entry("canadian car photo editor", "/canada", "local", "p1", { cluster: "local" }),
  entry("canadian dealership photos", "/canada", "local", "p1", { cluster: "role-dealer" }),
];

// Keep map primaries aligned with PAGE_PRIMARY_KEYWORDS (source of truth).
for (const item of SEO_KEYWORD_MAP) {
  if (!item.isPrimary) continue;
  const canonical = PAGE_PRIMARY_KEYWORDS[item.targetPath];
  if (canonical) item.keyword = canonical;
}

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
