import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { getHubExamples } from "@/lib/seo/page-visuals";
import { getSiteUrl } from "@/lib/site-url";

export const GUIDE_PAGES_LAST_UPDATED = "2026-08-07";

const REDIRECTED_BLOG_SLUGS = new Set([
  "turo-listing-photo-checklist-for-hosts",
  "turo-listing-photos-click-through-and-bookings",
  "turo-listing-photo-mistakes-that-cost-clicks",
  "turo-listing-photos-complete-guide-2026",
  "turo-listing-photo-size-and-crop-safe-zone",
  "turo-photos-more-bookings-less-editing",
  "best-ai-photo-editing-software-for-turo-hosts-2026",
  "turo-damage-claim-90-plan-lessons",
  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
]);

function articleSchema(title: string, path: string) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    url: `${base}${path}`,
    author: { "@type": "Organization", name: "Shoturo" },
    publisher: { "@type": "Organization", name: "Shoturo" },
  };
}

const GUIDE_PAGES_RAW: MarketingSeoPage[] = [
  {
    slug: "car-photography",
    path: "/guides/car-photography",
    kicker: "Guide",
    title: "Car photography for listings: capture and edit",
    description:
      "Car photography basics for sellers and hosts — what buyers notice first, how to shoot on a phone, and when to fix backgrounds and light instead of reshooting.",
    metaTitle: "Car Photography Guide for Listings | Shoturo",
    metaDescription:
      "Car photography for online listings. Shooting tips, lighting, and when to use a car background changer on real uploads.",
    overviewTitle: "Good listing photography is two jobs: capture and presentation",
    overviewBody: [
      "Car photography searches mix enthusiasts and sellers. For listings, the goal is not art — it is trust at thumbnail size.",
      "Shoot in daylight when you can, leave crop buffer around the vehicle, and capture hero plus 3/4 angles before you worry about editing.",
      "When the capture is usable but the scene is weak, change the background and fix the light on the photo you already have.",
    ],
    highlightItems: [
      "Hero image decides the click",
      "Phone photos are enough for most listings",
      "Edit presentation, not the vehicle itself",
      "Pair guides with Shoturo's free trial photo",
    ],
    examplesTitle: "Listing photography in practice",
    examples: getHubExamples("/guides/car-photography") ?? [],
    internalLinks: [
      { href: "/guides/car-photography-tips", label: "Car photography tips", description: "Quick checklist." },
      { href: "/guides/how-to-take-car-photos-for-sale", label: "Photos for sale", description: "Private seller angles." },
      { href: "/car-background", label: "Car background hub", description: "Edit backgrounds after the shoot." },
      { href: "/sell-car-photos", label: "Sell my car online", description: "Seller workflow." },
    ],
    faqItems: [
      {
        question: "Do I need a DSLR for car listing photos?",
        answer: "No. Modern phone photos work when light is even and the car is in focus. Editing fixes scene and exposure gaps.",
      },
      {
        question: "What is the most important car listing photo?",
        answer: "The hero — front 3/4 or straight-on exterior that reads clearly in search thumbnails.",
      },
    ],
    structuredData: [articleSchema("Car photography for listings", "/guides/car-photography")],
    lastUpdated: GUIDE_PAGES_LAST_UPDATED,
  },
  {
    slug: "how-to-take-car-photos-for-sale",
    path: "/guides/how-to-take-car-photos-for-sale",
    kicker: "Guide",
    title: "How to take car photos for sale",
    description:
      "How to photograph a car for sale with a phone: hero shot, angles buyers expect, and when to edit backgrounds after the shoot.",
    metaTitle: "How to Take Car Photos for Sale | Shoturo",
    metaDescription:
      "How to take car photos for sale and private listings. Phone shooting checklist plus background and lighting fixes on Shoturo.",
    overviewTitle: "Shoot for trust, then clean up the scene",
    overviewBody: [
      "Private buyers scroll past dark, cluttered, or rushed photos. You do not need a studio — you need a clear hero and honest angles.",
      "Wash the car, shoot in open shade or golden hour, and capture exterior, interior, wheels, and odometer.",
      "If the driveway hurts the hero, use a car background changer on the upload instead of rescheduling the shoot.",
    ],
    highlightItems: ["8–12 photos minimum for most channels", "Hero first, details second", "Edit backgrounds same day"],
    examplesTitle: "Sale listing photo examples",
    examples: getHubExamples("/guides/how-to-take-car-photos-for-sale") ?? [],
    internalLinks: [
      { href: "/sell-car-photos", label: "Sell car photos workflow", description: "Edit and publish." },
      { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "Feed-specific tips." },
      { href: "/tools/white-background", label: "White background", description: "Classified heroes." },
    ],
    faqItems: [
      {
        question: "How many photos should I post when selling a car?",
        answer: "Aim for 10–15: hero, four corners, interior, dash, trunk, wheels, and any flaws.",
      },
    ],
    structuredData: [articleSchema("How to take car photos for sale", "/guides/how-to-take-car-photos-for-sale")],
    lastUpdated: GUIDE_PAGES_LAST_UPDATED,
  },
  {
    slug: "car-photography-tips",
    path: "/guides/car-photography-tips",
    kicker: "Guide",
    title: "Car photography tips for listing photos",
    description:
      "Car photography tips that matter for listings: light, angle, crop buffer, and when editing beats another shoot.",
    metaTitle: "Car Photography Tips for Listings | Shoturo",
    metaDescription:
      "Car photography tips for online listings. Practical advice for sellers, hosts, and indie lots — plus AI background and lighting fixes.",
    overviewTitle: "Tips that change clicks, not just aesthetics",
    overviewBody: [
      "Skip reflections on busy streets when you can. Level the horizon. Step back so platforms do not crop the roofline.",
      "Consistency across a gallery signals care — mixed driveways make a fleet or lot look accidental.",
      "When tips are not enough, batch the same background direction across angles in one editing session.",
    ],
    highlightItems: ["Thumbnail test on your phone", "Match gallery lighting", "Batch for lots and fleets"],
    examplesTitle: "Before and after listing tips",
    examples: getHubExamples("/guides/car-photography-tips") ?? [],
    internalLinks: [
      { href: "/guides/car-photography", label: "Car photography hub", description: "Full guide." },
      { href: "/for-dealers", label: "Dealer merchandising", description: "Lot consistency." },
    ],
    faqItems: [
      {
        question: "What time of day is best for car photos?",
        answer: "Open shade or golden hour. Midday sun creates harsh hood reflections on dark paint.",
      },
    ],
    structuredData: [articleSchema("Car photography tips", "/guides/car-photography-tips")],
    lastUpdated: GUIDE_PAGES_LAST_UPDATED,
  },
  {
    slug: "edit-car-photos-without-photoshop",
    path: "/guides/edit-car-photos-without-photoshop",
    kicker: "Guide",
    title: "Edit car photos without Photoshop",
    description:
      "Car Photoshop skills are not required for listing photos. Change backgrounds and lighting on real uploads in minutes.",
    metaTitle: "Edit Car Photos Without Photoshop | Shoturo",
    metaDescription:
      "Car photoshop alternative for listings. Replace backgrounds and fix light without layers or masking — try 1 photo free.",
    overviewTitle: "Listings need speed, not layer masks",
    overviewBody: [
      "Car Photoshop searches often mean sellers want professional results without learning compositing.",
      "Shoturo is built for that job: upload, pick a scene, improve light, download. The same car stays in frame.",
      "Use Photoshop when you need pixel-level retouching. Use Shoturo when you need listing-ready stills today.",
    ],
    highlightItems: ["No layers or masking", "Listing-focused presets", "Pay per photo, not Adobe subscription"],
    examplesTitle: "Listing edits without Photoshop",
    examples: getHubExamples("/guides/edit-car-photos-without-photoshop") ?? [],
    internalLinks: [
      { href: "/compare/shoturo-vs-photoroom", label: "PhotoRoom alternative", description: "Compare cutout tools." },
      { href: "/tools/photo-enhancer", label: "Professional car photos", description: "Enhance light and clarity." },
    ],
    faqItems: [
      {
        question: "Can Shoturo replace Photoshop for dealers?",
        answer:
          "For background and lighting on listing photos, often yes. For brand compositing, damage retouching, or ad layouts, keep a desktop editor.",
      },
    ],
    structuredData: [articleSchema("Edit car photos without Photoshop", "/guides/edit-car-photos-without-photoshop")],
    lastUpdated: GUIDE_PAGES_LAST_UPDATED,
  },
  {
    slug: "turo-photos",
    path: "/guides/turo-photos",
    kicker: "Turo hosts",
    title: "Turo photos: capture rules and when to edit",
    description:
      "Turo photos for hosts — official angles, hero crop, and when background cleanup helps after you have a solid capture.",
    metaTitle: "Turo Photos Guide for Hosts | Shoturo",
    metaDescription:
      "Turo photos guide for hosts. Listing angles, crop-safe heroes, and editing backgrounds on real uploads when capture is already solid.",
    overviewTitle: "Capture first, presentation second",
    overviewBody: [
      "Turo guests decide from the search thumbnail. Follow Turo's angle list and leave crop buffer on the hero before spending credits on edits.",
      "Editing helps when the car is sharp but the driveway, fence, or flat light costs the click.",
      "Shoturo is one tool in the stack — pricing, availability, and reviews still drive bookings.",
    ],
    highlightItems: ["12 official angles", "Hero crop-safe zone", "Edit real uploads only"],
    examplesTitle: "Host listing photo improvements",
    examples: getHubExamples("/guides/turo-photos") ?? [],
    internalLinks: [
      { href: "/platforms/turo", label: "Turo platform page", description: "Workflow and tools." },
      { href: "/car-background", label: "Car background", description: "Scene cleanup." },
    ],
    faqItems: [
      {
        question: "Do better Turo photos get more bookings?",
        answer:
          "They help click-through when guests compare similar cars. They do not replace competitive pricing or strong reviews.",
      },
    ],
    structuredData: [articleSchema("Turo photos guide", "/guides/turo-photos")],
    lastUpdated: GUIDE_PAGES_LAST_UPDATED,
  },
];

function enrichGuide(page: MarketingSeoPage): MarketingSeoPage {
  const primary = PAGE_PRIMARY_KEYWORDS[page.path];
  return {
    ...applyProblemHeroToMarketingPage(page),
    primaryKeyword: primary ?? page.primaryKeyword,
    ogImage: page.ogImage ?? deriveOgImage(getHubExamples(page.path)?.map((e) => e.afterImage) ?? []),
  };
}

export const GUIDES_HUB = applyProblemHeroToMarketingPage({
  slug: "guides",
  path: "/guides",
  kicker: "Guides",
  title: "Car photography and listing photo guides",
  description:
    "Car photography guides for sellers, hosts, and dealers — shooting checklists, editing without Photoshop, and when to change car backgrounds.",
  metaTitle: "Car Photography Guides | Shoturo",
  metaDescription:
    "Car photography guides for listing photos. How to shoot, edit backgrounds, and sell your car online with stronger images.",
  overviewTitle: "Educational guides that funnel to the editor",
  overviewBody: [
    "These guides target real search intent — car photography, photos for sale, tips, and Photoshop alternatives — then point to Shoturo when editing is the next step.",
  ],
  highlightItems: ["Capture and edit workflows", "Private sellers and hosts", "Try 1 photo free"],
  examplesTitle: "Guide topics",
  examples: getHubExamples("/guides") ?? [],
  internalLinks: GUIDE_PAGES_RAW.slice(0, 4).map((p) => ({
    href: p.path,
    label: p.title,
    description: p.description.slice(0, 100),
  })),
  faqItems: [],
  lastUpdated: GUIDE_PAGES_LAST_UPDATED,
  primaryKeyword: PAGE_PRIMARY_KEYWORDS["/guides"],
});

export function getGuidePages(): MarketingSeoPage[] {
  return GUIDE_PAGES_RAW.map(enrichGuide);
}

export function getGuidePageBySlug(slug: string) {
  if (slug === "guides") return enrichGuide(GUIDES_HUB);
  return getGuidePages().find((p) => p.slug === slug) ?? null;
}

export function getGuideSlugs(): string[] {
  return getGuidePages().map((p) => p.slug);
}

export function getGuideSitePaths(): string[] {
  return ["/guides", ...getGuidePages().map((p) => p.path)];
}

export function isRedirectedBlogSlug(slug: string): boolean {
  return REDIRECTED_BLOG_SLUGS.has(slug);
}
