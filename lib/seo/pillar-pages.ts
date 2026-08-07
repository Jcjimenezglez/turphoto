import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { getHubExamples } from "@/lib/seo/page-visuals";
import { buildSoftwareApplicationSchema } from "@/lib/seo/schema";

export const PILLAR_PAGES_LAST_UPDATED = "2026-08-07";

function schema(name: string, path: string) {
  return buildSoftwareApplicationSchema({ name: `Shoturo ${name}`, path, includeOffers: true });
}

export const CAR_BACKGROUND_HUB = applyProblemHeroToMarketingPage({
  slug: "car-background",
  path: "/car-background",
  kicker: "Car background",
  title: "Car background changer for listing photos — not wallpapers",
  description:
    "Change car backgrounds and lighting on real uploads for listings, marketplaces, and dealer inventory. Built for sellers who need listing-ready photos, not phone wallpapers.",
  metaTitle: "Car Background for Listing Photos | Shoturo",
  metaDescription:
    "Car background changer for listing photos. Replace driveways and lots with cleaner scenes on real car uploads. Try 1 photo free — not a wallpaper site.",
  overviewTitle: "Listing photos, not desktop wallpapers",
  overviewBody: [
    "Most searches for car background are wallpaper downloads. Shoturo is different: you upload a real vehicle photo and change the background plus lighting so buyers see a cleaner listing image.",
    "That matters when you sell a car online, refresh marketplace photos, or unify dealer lot inventory — without reshooting every angle.",
    "Start with background removal or a white studio look, then export listing-ready stills the same day.",
  ],
  highlightItems: [
    "Real car uploads — same vehicle, cleaner scene",
    "Background + lighting in one workflow",
    "White studio, street, and lot-style scenes",
    "1 free photo on signup, then pay-as-you-go credits",
  ],
  examplesTitle: "Car background changes on real uploads",
  examples: getHubExamples("/car-background") ?? [],
  internalLinks: [
    { href: "/tools/white-background", label: "Car on white background", description: "Classified-ready white studio heroes." },
    { href: "/tools/background-remover", label: "Car photo background", description: "Isolate the car from cluttered scenes." },
    { href: "/tools/change-background-color", label: "Car background changer", description: "Swap weak lot colors for a deliberate palette." },
    { href: "/background-library", label: "Car background for editing", description: "Browse listing-ready scene directions." },
    { href: "/sell-car-photos", label: "Sell my car online", description: "Private-seller photo workflow." },
    { href: "/for-dealers", label: "Car merchandising", description: "Lot and inventory consistency." },
  ],
  faqItems: [
    {
      question: "Is Shoturo a car wallpaper site?",
      answer:
        "No. Shoturo changes backgrounds on photos of your real car for listings and sales. It is not for downloading HD wallpapers.",
    },
    {
      question: "Can I put my car on a white background?",
      answer:
        "Yes. Use the white background workflow to place your real vehicle on a clean studio scene for classifieds and marketplaces.",
    },
    {
      question: "How much does car background editing cost?",
      answer: "Try 1 photo free on signup. Paid plans start at $29.99 for credit packs — no subscription required.",
    },
  ],
  structuredData: [schema("Car background", "/car-background")],
  lastUpdated: PILLAR_PAGES_LAST_UPDATED,
  ogImage: deriveOgImage(getHubExamples("/car-background")?.map((e) => e.afterImage) ?? []),
  primaryKeyword: PAGE_PRIMARY_KEYWORDS["/car-background"],
});

export const SELL_CAR_PHOTOS_PAGE = applyProblemHeroToMarketingPage({
  slug: "sell-car-photos",
  path: "/sell-car-photos",
  kicker: "Sell online",
  title: "Listing photos that help you sell your car online",
  description:
    "Sell my car online starts with trust. Clean up driveway and parking-lot photos with better backgrounds and light before you post to Facebook Marketplace, Autotrader, or private-sale sites.",
  metaTitle: "Sell My Car Online — Listing Photos | Shoturo",
  metaDescription:
    "Better photos when you sell my car online. Change backgrounds and fix lighting on real uploads. Try 1 listing photo free on Shoturo.",
  overviewTitle: "Photos are step two after you decide to sell",
  overviewBody: [
    "Thousands of people search how to sell a car online every month. Price and description matter, but buyers open listings that look cared for before they compare mileage.",
    "Shoturo fixes the photo bottleneck: upload what you already shot, change the background, improve the light, and publish a gallery that looks intentional.",
    "No photographer, no Photoshop stack — pay per finished edit when you need more than the free trial photo.",
  ],
  highlightItems: [
    "Built for private sellers and side hustles",
    "Hero + gallery refresh on phone photos",
    "Works for Facebook Marketplace, Craigslist, Autotrader, CarGurus",
    "Pay-as-you-go — no subscription",
  ],
  examplesTitle: "Private-sale photos before and after",
  examples: getHubExamples("/sell-car-photos") ?? [],
  internalLinks: [
    { href: "/guides/how-to-take-car-photos-for-sale", label: "How to take car photos for sale", description: "Capture tips before you edit." },
    { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace sell car", description: "Feed-ready heroes." },
    { href: "/platforms/craigslist-cars", label: "Craigslist car photos", description: "Earn the first reply." },
    { href: "/tools/white-background", label: "Car on white background", description: "Clean classified heroes." },
    { href: "/car-background", label: "Car background", description: "Hub for background tools." },
  ],
  faqItems: [
    {
      question: "Do better photos help me sell my car online?",
      answer:
        "They help buyers click and trust your listing. Photos will not fix a bad price, but weak first images lose replies before anyone reads the details.",
    },
    {
      question: "How many photos do I need to sell a car online?",
      answer:
        "Most channels reward a strong hero plus 8–15 angles. Shoturo credits are per finished edit — refresh the shots that matter most first.",
    },
    {
      question: "Can I try Shoturo before buying credits?",
      answer: "Yes. New accounts get 1 free photo edit on signup with no card required.",
    },
  ],
  structuredData: [schema("Sell car photos", "/sell-car-photos")],
  lastUpdated: PILLAR_PAGES_LAST_UPDATED,
  ogImage: deriveOgImage(getHubExamples("/sell-car-photos")?.map((e) => e.afterImage) ?? []),
  primaryKeyword: PAGE_PRIMARY_KEYWORDS["/sell-car-photos"],
});

export const FOR_DEALERS_PAGE = applyProblemHeroToMarketingPage({
  slug: "for-dealers",
  path: "/for-dealers",
  kicker: "Dealers & lots",
  title: "Car merchandising without a full studio pipeline",
  description:
    "Car merchandising for indie lots and small dealers: unify backgrounds and lighting on lot photos you already have. Batch-friendly sessions without Spyne-scale contracts.",
  metaTitle: "Car Merchandising for Indie Lots | Shoturo",
  metaDescription:
    "Car merchandising for indie used-car lots. Consistent backgrounds and lighting on real lot photos. Batch photo editor workflow — try 1 photo free.",
  overviewTitle: "Merchandising is visual consistency at scale",
  overviewBody: [
    "Dealer merchandising usually means every unit looks like it belongs on the same lot. Uneven driveways, mixed lighting, and rushed phone shots make the whole inventory feel weaker.",
    "Shoturo is pay-as-you-go car photo editing for lots that do not need a DMS imaging contract. Upload real captures, apply one background direction, fix light, export.",
    "Refresh in waves — ten cars this week, twenty next — without locking into enterprise pricing.",
  ],
  highlightItems: [
    "Indie lots and wholesale flippers",
    "Batch-friendly multi-photo sessions",
    "Consistent scene across heroes and 3/4 angles",
    "Credits from $29.99 — no annual merchandising contract",
  ],
  examplesTitle: "Lot photos with unified presentation",
  examples: getHubExamples("/for-dealers") ?? [],
  internalLinks: [
    { href: "/tools/batch-mode", label: "Batch photo editor", description: "Edit multiple angles in one session." },
    { href: "/use-cases/indie-used-car-lots", label: "Indie used-car lots", description: "Workflow for small inventories." },
    { href: "/use-cases/car-flippers-wholesale", label: "Car flippers", description: "Fast turn-rate photo cleanup." },
    { href: "/compare/shoturo-vs-spyne", label: "Spyne alternative", description: "When dealer stacks are overkill." },
    { href: "/compare/shoturo-vs-autofox", label: "Autofox alternative", description: "Pay-per-photo vs dealer plans." },
  ],
  faqItems: [
    {
      question: "Is Shoturo a full car merchandising platform?",
      answer:
        "No. It is photo editing for listing-ready stills — background and lighting on real uploads. It does not replace your DMS or 360 spin tools.",
    },
    {
      question: "Can I batch edit dealer inventory photos?",
      answer:
        "Yes. Upload multiple angles in one session and apply the same background and lighting direction across the set.",
    },
    {
      question: "How does Shoturo compare to Spyne or Autofox?",
      answer:
        "Those tools target dealer merchandising at scale. Shoturo fits indie lots and hosts who want pay-as-you-go edits without enterprise sales cycles.",
    },
  ],
  structuredData: [schema("For dealers", "/for-dealers")],
  lastUpdated: PILLAR_PAGES_LAST_UPDATED,
  ogImage: deriveOgImage(getHubExamples("/for-dealers")?.map((e) => e.afterImage) ?? []),
  primaryKeyword: PAGE_PRIMARY_KEYWORDS["/for-dealers"],
});

export function getPillarPages(): MarketingSeoPage[] {
  return [CAR_BACKGROUND_HUB, SELL_CAR_PHOTOS_PAGE, FOR_DEALERS_PAGE];
}

export function getPillarSitePaths(): string[] {
  return getPillarPages().map((p) => p.path);
}
