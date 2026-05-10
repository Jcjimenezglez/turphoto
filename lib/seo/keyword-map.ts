/**
 * Target keyword → primary URL map for Shoturo SEO (editorial + programmatic).
 * Use for internal linking, GSC refresh prioritization, and new content briefs.
 */

export type KeywordIntent = "solution" | "problem" | "comparison" | "local";

export type KeywordTarget = {
  /** Primary query or tight variant */
  keyword: string;
  intent: KeywordIntent;
  /** Path starting with / */
  targetPath: string;
  notes?: string;
};

export const SEO_KEYWORD_MAP: KeywordTarget[] = [
  { keyword: "AI photo editor for Turo", intent: "solution", targetPath: "/platforms/turo" },
  { keyword: "Turo listing photos", intent: "solution", targetPath: "/platforms/turo" },
  { keyword: "Turo photo editor", intent: "solution", targetPath: "/platforms/turo" },
  { keyword: "improve Turo listing photos", intent: "problem", targetPath: "/blog/turo-listing-photos-click-through-and-bookings" },
  { keyword: "Turo listing photo checklist", intent: "problem", targetPath: "/blog/turo-listing-photo-checklist-for-hosts" },
  { keyword: "Turo host photo mistakes", intent: "problem", targetPath: "/blog/turo-listing-photo-mistakes-that-cost-clicks" },
  { keyword: "best AI car photo editor for listings", intent: "solution", targetPath: "/use-cases/vehicle-listing-photos" },
  { keyword: "car listing photo editor", intent: "solution", targetPath: "/use-cases/vehicle-listing-photos" },
  { keyword: "AI car listing photos", intent: "solution", targetPath: "/use-cases/vehicle-listing-photos" },
  { keyword: "remove background car photo Turo", intent: "problem", targetPath: "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace" },
  { keyword: "AI background remover car photos", intent: "solution", targetPath: "/tools/background-remover" },
  { keyword: "AI background changer car listing", intent: "solution", targetPath: "/tools/background-changer" },
  { keyword: "car photo background removal", intent: "solution", targetPath: "/tools/car-photo-background-removal" },
  { keyword: "auto background remover", intent: "solution", targetPath: "/tools/car-photo-background-removal", notes: "Keyword Planner term; ambiguous with automatic background remover, use as secondary copy/FAQ variant." },
  { keyword: "automatic bg remover", intent: "solution", targetPath: "/tools/car-photo-background-removal", notes: "Generic variant; mention only where it supports car-photo intent." },
  { keyword: "background eraser online auto", intent: "solution", targetPath: "/tools/car-photo-background-removal", notes: "Awkward Keyword Planner variant; capture through natural online background-removal FAQ copy." },
  { keyword: "car background remove", intent: "solution", targetPath: "/tools/car-photo-background-removal", notes: "Keyword Planner wording; target with natural phrase 'remove a car background online'." },
  { keyword: "enhance car listing photos", intent: "solution", targetPath: "/tools/photo-enhancer" },
  { keyword: "photo auto enhancer", intent: "solution", targetPath: "/tools/photo-enhancer", notes: "Keyword Planner term; ambiguous with automatic photo enhancer, use with car-photo qualifier." },
  { keyword: "Facebook Marketplace car photos", intent: "solution", targetPath: "/platforms/facebook-marketplace" },
  { keyword: "eBay car listing pictures", intent: "solution", targetPath: "/platforms/ebay" },
  { keyword: "sell car online photos", intent: "solution", targetPath: "/use-cases/sell-car-online" },
  { keyword: "marketplace listing photos cars", intent: "solution", targetPath: "/use-cases/marketplace-listings" },
  { keyword: "Shoturo vs Canva car photos", intent: "comparison", targetPath: "/compare/shoturo-vs-canva" },
  { keyword: "Shoturo vs PhotoRoom car listing", intent: "comparison", targetPath: "/compare/shoturo-vs-photoroom" },
  { keyword: "Shoturo vs Spyne", intent: "comparison", targetPath: "/compare/shoturo-vs-spyne" },
  { keyword: "Shoturo vs CarBG", intent: "comparison", targetPath: "/compare/shoturo-vs-carbg" },
  { keyword: "AI car photo editor pricing", intent: "solution", targetPath: "/pricing/private-sellers-vs-dealerships" },
  { keyword: "Turo host pricing photo credits", intent: "solution", targetPath: "/blog/car-photo-editor-pricing-private-seller-vs-dealership" },
  { keyword: "best AI car photo editor 2026", intent: "solution", targetPath: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026" },
  { keyword: "Miami car listing photos", intent: "local", targetPath: "/usa/miami", notes: "Example city hub; swap city slug from public catalog." },
  { keyword: "car photo lighting for listings", intent: "problem", targetPath: "/lighting/sunset", notes: "Lighting guides: /lighting/sunrise, /lighting/day, /lighting/sunset." },
  { keyword: "vehicle listing photo workflow", intent: "solution", targetPath: "/product" },
  { keyword: "Turo testimonials car photo tool", intent: "solution", targetPath: "/testimonials" },
  { keyword: "Shoturo FAQ car photos", intent: "problem", targetPath: "/faq" },
  { keyword: "AI photo editor car dealership inventory", intent: "solution", targetPath: "/use-cases/vehicle-listing-photos" },
  { keyword: "improve car thumbnail click through listing", intent: "problem", targetPath: "/blog/turo-listing-photos-click-through-and-bookings" },
];

/** Group keywords by intent for reporting. */
export function getKeywordMapByIntent(): Record<KeywordIntent, KeywordTarget[]> {
  const out: Record<KeywordIntent, KeywordTarget[]> = {
    solution: [],
    problem: [],
    comparison: [],
    local: [],
  };
  for (const entry of SEO_KEYWORD_MAP) {
    out[entry.intent].push(entry);
  }
  return out;
}
