import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { MARKETING_SOLUTIONS } from "@/lib/marketing-solutions";
import {
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";
import {
  MAX_UPLOAD_FILE_BYTES,
  MAX_UPLOAD_FILES,
  SUPPORTED_UPLOAD_EXTENSIONS,
} from "@/lib/upload-policy";

export type SeoFaqItem = {
  question: string;
  answer: string;
};

export type SeoLink = {
  href: string;
  label: string;
  description?: string;
  external?: boolean;
};

export type SeoExample = {
  title: string;
  description: string;
  href?: string;
  beforeImage?: string;
  afterImage?: string;
  alt?: string;
};

export type SeoFact = {
  label: string;
  value: string;
  detail?: string;
};

export type MarketingStep = {
  title: string;
  description: string;
  image: string;
  imageMobile: string;
  alt: string;
  /** Optional bullet tips shown under the description on guide pages */
  bullets?: string[];
};

export type MarketingSeoPage = {
  slug: string;
  path: string;
  kicker: string;
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  /** Set in source or injected by enrichMarketingPage from PAGE_PRIMARY_KEYWORDS. */
  primaryKeyword?: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesKicker?: string;
  examplesTitle: string;
  stepsTitle?: string;
  stepsDescription?: string;
  socialProofTitle?: string;
  socialProofLabel?: string;
  examples: SeoExample[];
  internalLinksTitle?: string;
  internalLinks: SeoLink[];
  resourceLinksTitle?: string;
  resourceLinks?: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData?: Record<string, unknown>[];
  stepItems?: MarketingStep[];
  lastUpdated?: string;
  ogImage?: string;
  indexable?: boolean;
};

export const MARKETING_SEO_LAST_UPDATED = "2026-07-30";

const DEFAULT_STEPS: MarketingStep[] = [
  {
    title: "Upload",
    description:
      "Start with a real car photo from your phone or camera—the same vehicle buyers will see.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a real car listing photo to Shoturo",
  },
  {
    title: "Change background",
    description:
      "Replace a weak driveway, lot, or street scene—or clean it up—while keeping the vehicle believable.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a background for a listing photo",
  },
  {
    title: "Improve lighting",
    description:
      "Brighten flat light and even out exposure so the car looks clearer and more professional in thumbnails.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Adjust lighting for a car listing photo",
  },
  {
    title: "Download",
    description: "Export a listing-ready image for Turo, Marketplace, or a private-sale post.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Download an improved listing photo",
  },
];

function softwareApplicationSchema(title: string, path: string) {
  return buildSoftwareApplicationSchema({
    name: `Shoturo ${title}`,
    path,
    includeOffers: true,
  });
}

function howToSchema(path: string, steps: MarketingStep[]) {
  return buildHowToSchema(path, steps);
}

// Backward-compatible alias for existing page definitions.
const breadcrumbSchema = softwareApplicationSchema;

const TOOL_PAGES: MarketingSeoPage[] = [
  {
    slug: "background-changer",
    path: "/tools/background-changer",
    kicker: "Tool",
    title: "AI car photo editor with background replacement for listings",
    description:
      "Go from a weak driveway or lot photo to a cleaner listing scene—swap the background, relight the vehicle, and export gallery-ready images without a reshoot.",
    metaTitle: "Car Photo Background Changer for Listings | Shoturo",
    metaDescription:
      "Car photo background changer for listings. Replace distracting scenes, relight the vehicle, and export gallery-ready images—try 1 photo free, then plans from $29.99 with photo credits.",
    overviewTitle: "Car background replacement when the capture is good but the scene is not",
    overviewBody: [
      "Guests and buyers judge the hero thumbnail in seconds. A sharp car still loses opens when the driveway, parking lot, or street behind it looks rushed—so the listing never gets a fair read.",
      "A car background changer goes beyond a basic cutout: it swaps the environment and relights paint, glass, and wheels so the finished photo looks like one shot—not a floating composite.",
      "Shoturo is built for real listing uploads on Turo, Facebook Marketplace, Autotrader, and private sales. Change the background and improve lighting in one flow, then publish the same day instead of waiting on a photographer.",
      "Use car background replacement after framing and crop buffer are solid. It cannot uncrop a tight hero or invent missing interior angles—fix capture first when those are the bottleneck.",
    ],
    highlightItems: [
      "Car background replacement with automotive relighting",
      "Change background on car photos without a reshoot",
      "Gallery consistency across exterior angles",
      "1 free photo on signup, then paid plans with photo credits",
    ],
    examplesKicker: "Examples",
    examplesTitle: "What a better background can do",
    examples: [
      {
        title: "From casual to listing-ready",
        description:
          "Swap a distracting original scene for one that makes the car look deliberate and easier to trust in search.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Before and after listing photo with changed background",
      },
      {
        title: "Lot clutter to cleaner scene",
        description:
          "Replace busy trees and harsh shadows with a clearer sky so the truck reads in Marketplace thumbnails.",
        beforeImage: "/seo-proof/silverado-before.webp",
        afterImage: "/seo-proof/silverado-after.webp",
        alt: "Pickup truck listing photo before and after background change",
      },
      {
        title: "Automotive listings",
        description:
          "Cars are a strong fit when the original lot or driveway hurts perceived quality before buyers open the listing.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Classic car listing photo with changed background in Shoturo",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/car-photo-background-removal",
        label: "Car background remover",
        description: "Start with isolation when you need remove-and-replace in one listing flow.",
      },
      {
        href: "/blog/car-photo-background-changer-guide",
        label: "Car background changer guide",
        description: "When to replace vs remove-only on listing photos.",
      },
      {
        href: "/platforms/turo",
        label: "Turo listing photos",
        description: "Use cleaner scenes so hero shots stand out in Turo search.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Autofox alternative",
        description: "Compare Shoturo (1 free photo, then credit plans) with dealer merchandising stacks.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "MotorCut alternative",
        description: "Compare automotive cleanup tools for Turo and resale listings.",
      },
      {
        href: "/pricing",
        label: "Pricing",
        description: "Try 1 photo free; then plans from $29.99 with photo credits for your next gallery refresh.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "See how better scenes support car listings, classifieds, and inventory pages.",
      },
    ],
    faqItems: [
      {
        question: "How do I change the background on a Turo listing photo?",
        answer:
          "Car background replacement swaps the original scene—driveway, lot, garage wall—for a cleaner environment while keeping your real vehicle. Good tools also relight the car so shadows and reflections match the new background.",
      },
      {
        question: "What is the difference between car background removal and car background replacement?",
        answer:
          "Background removal isolates the subject. Car background replacement goes further by putting the vehicle in a new listing-ready scene with matched lighting—what most Turo hosts and Marketplace sellers actually need.",
      },
      {
        question: "How does car background replacement keep the photo looking real?",
        answer:
          "The hard part is not the swap—it is relighting the car to match the new scene: shadow direction, exposure, and reflections in paint and glass follow the new background instead of the original driveway or lot.",
      },
      {
        question: "Can I change the background on a car photo for Turo?",
        answer:
          "Yes when you edit real photos of your actual vehicle and Turo's current rules allow the output. Car background replacement that still shows the same car is presentation cleanup—not synthetic car generation. Confirm help.turo.com before upload.",
      },
      {
        question: "How much does Shoturo cost for car background replacement?",
        answer:
          "Try 1 photo free on signup. Paid plans start at $29.99 and include photo credits for listing edits—ideal when you need a gallery upgrade without a dealer contract.",
      },
      {
        question: "Does this work for marketplaces and car listings?",
        answer:
          "Yes. Car background replacement is especially useful on Facebook Marketplace, Autotrader, and classifieds where the hero thumbnail decides whether buyers open your listing.",
      },
    ],
    structuredData: [
      softwareApplicationSchema("Background Changer", "/tools/background-changer"),
      howToSchema("/tools/background-changer", DEFAULT_STEPS),
    ],
    lastUpdated: "2026-07-29",
  },
  {
    slug: "photo-enhancer",
    path: "/tools/photo-enhancer",
    kicker: "Tool",
    title: "Enhance car listing photos that look flat in search",
    description:
      "Brighten flat light, improve clarity, and make your vehicle readable in Turo and marketplace thumbnails—on the real photo you already have.",
    metaTitle: "Car Image Enhancer for Listing Photos | Shoturo",
    metaDescription:
      "Car image enhancer for listing photos on real vehicle uploads. Improve lighting and presentation—try 1 photo free, then plans from $29.99 with photo credits for gallery refreshes.",
    overviewTitle: "Why sellers need a car image enhancer—not a generic filter",
    overviewBody: [
      "Listing photos often fail at thumbnail size because flat light, dull contrast, or uneven exposure make a good car look low quality. Guests scroll past before they ever open the listing.",
      "Generic photo enhancers sharpen or brighten everything uniformly. A car-specific enhancer respects paint, glass, and reflections: brightening a hood without blowing highlights, and cleaning up light without making the vehicle look repainted or synthetic.",
      "Shoturo is a photo enhancer for car listings built into the same workflow as background cleanup—upload your real vehicle, improve light and presentation, and export something buyers trust on Turo, Marketplace, and classifieds.",
      "For Turo hosts, private sellers, and anyone selling a car online, that means a faster path from phone photo to publishable listing asset—especially when capture and framing are already solid. Try 1 photo free; then plans from $29.99 include credits for more edits.",
      "The workflow improves a real uploaded car photo instead of generating a new vehicle or adding heavy creative effects.",
    ],
    highlightItems: [
      "Car image enhancer tuned for vehicle listing photos",
      "Photo enhancer workflow with background and lighting in one flow",
      "Best suited to Turo hosts, private sellers, and marketplaces",
      "Useful when capture is solid but light feels flat or dull",
    ],
    examplesKicker: "Examples",
    examplesTitle: "How enhancement improves listing quality",
    examples: [
      {
        title: "Brighter first impression",
        description:
          "Improve overall lighting so the car feels clearer and easier to trust when it appears in search results.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Listing photo improved with Shoturo lighting enhancement",
      },
      {
        title: "Classic listing polish",
        description:
          "Enhance a real vehicle photo so it looks more like a professional listing image without changing the subject itself.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Classic car photo enhanced with improved lighting and scene",
      },
      {
        title: "Flat dock to listing-ready",
        description:
          "When the car is sharp but the sky and water look washed out, cleaner light and scene help the hero thumbnail.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Car photo enhanced for marketplace listing readability",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/car-photo-background-removal",
        label: "Car background remover",
        description: "Combine lighting upgrades with cleaner backgrounds on the same upload.",
      },
      {
        href: "/platforms/turo",
        label: "Turo listing photos",
        description: "See how better light helps hero shots in Turo search.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Autofox alternative",
        description: "Compare Shoturo (1 free photo, then credit plans) with dealer stacks.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "MotorCut alternative",
        description: "Compare automotive cleanup tools for Turo hosts.",
      },
      {
        href: "/pricing",
        label: "Pricing",
        description: "Try 1 photo free; then plans from $29.99 with photo credits for your next gallery refresh.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "Enhance private-sale galleries when the driveway shot looks flat.",
      },
    ],
    faqItems: [
      {
        question: "How do I enhance Turo listing photos without a reshoot?",
        answer:
          "The best car image enhancer keeps the real vehicle believable while improving light, clarity, and presentation. Generic enhancers upscale or sharpen everything uniformly; Shoturo is tuned for vehicle listings—paint, glass, and reflections stay realistic while the photo becomes brighter and easier to trust on Turo, marketplaces, and resale sites.",
      },
      {
        question: "Is Shoturo a car image upscaler?",
        answer:
          "Shoturo focuses on listing presentation—lighting, clarity, and background cleanup on real uploads—not a dedicated upscaler for extreme resolution boosts. If your photo is already sharp enough for thumbnails, enhance light and scene first; reshoot if the image is soft or cropped too tight.",
      },
      {
        question: "Is there a photo enhancer for car listings that works on real uploads?",
        answer:
          "Yes. Shoturo enhances real vehicle photos you already captured—improving lighting and presentation without generating a synthetic car. That fits Turo hosts, private sellers, and marketplace listings where trust depends on the actual vehicle.",
      },
      {
        question: "How do I enhance car listing photos without a reshoot?",
        answer:
          "When framing and focus are already acceptable, upload the photo, improve lighting and clarity, and optionally clean up the background in the same flow. If the hero is clipped, blurry, or missing angles, fix capture first—enhancement cannot replace a weak gallery.",
      },
      {
        question: "What does Shoturo enhance in a photo?",
        answer:
          "Shoturo is focused on practical improvements for car listing photos, especially lighting and overall presentation, often alongside background cleanup or replacement.",
      },
      {
        question: "Can I use the enhancer without changing the background?",
        answer:
          "If the scene already works, you can keep the same background and still improve the lighting and presentation.",
      },
      {
        question: "Is Shoturo a photo enhancer for car listings?",
        answer:
          "Yes. Shoturo improves the presentation of real vehicle photos—especially lighting and overall cleanliness—while keeping the car itself believable for Turo, resale, and marketplace listings.",
      },
    ],
    structuredData: [
      softwareApplicationSchema("Photo Enhancer", "/tools/photo-enhancer"),
      howToSchema("/tools/photo-enhancer", DEFAULT_STEPS),
    ],
    lastUpdated: "2026-07-29",
  },
  {
    slug: "car-photo-background-removal",
    path: "/tools/car-photo-background-removal",
    kicker: "Tool",
    title: "AI car background remover for dealerships and listings",
    description:
      "Go from a driveway or lot photo to a listing-ready car image—isolate the vehicle, replace the scene, and keep the focus on the car.",
    metaTitle: "AI Car Background Remover for Listings | Shoturo",
    metaDescription:
      "AI car background remover for listings on real uploads. Background replacement and lighting in one flow—try 1 photo free, then plans from $29.99 with photo credits.",
    overviewTitle: "Car background remover for listing photos—not generic cutouts",
    overviewBody: [
      "Guests and buyers judge the hero thumbnail in seconds. A cluttered driveway or busy lot steals attention from the car, so strong vehicles still lose opens before anyone reads the price.",
      "Manual cutouts and photographer reshoots slow gallery refreshes. A car background remover built for listings cleans the scene on the photo you already have, so you can publish faster—often the same day.",
      "Clean, consistent car listing photos build trust across Turo, Marketplace, and private-sale feeds. Isolate the vehicle, replace the weak scene, and keep paint and glass believable—not a floating product cutout.",
      "Built for Turo hosts, private sellers, and marketplace posters who need better presentation on real uploads. Try 1 photo free; then plans from $29.99 include credits for gallery edits.",
    ],
    highlightItems: [
      "Built for car selling photos, not generic cutout work",
      "Works as an online auto background remover for real vehicle uploads",
      "Background cleanup and lighting enhancement in one flow",
      "Useful for Turo hosts, online car sellers, and marketplace listings",
    ],
    examplesKicker: "Selling-photo examples",
    examplesTitle: "Where car-photo background removal helps most",
    examples: [
      {
        title: "Private-sale hero image",
        description:
          "Clean up a driveway or lot photo so the first image looks more trustworthy before buyers open the listing.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Private seller car photo before and after background removal",
      },
      {
        title: "Turo-ready upgrade",
        description:
          "Replace a distracting original scene and improve lighting so the same real car feels more polished in search results.",
        beforeImage: "/seo-proof/silverado-before.webp",
        afterImage: "/seo-proof/silverado-after.webp",
        alt: "Turo car photo before and after background removal",
      },
      {
        title: "Marketplace clarity",
        description:
          "Make car selling photos easier to trust when the original background makes the listing feel casual or rushed.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Car selling photo before and after Shoturo cleanup",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/platforms/turo",
        label: "Turo listing photos",
        description: "See when hosts refresh real listing photos with Shoturo.",
      },
      {
        href: "/use-cases/vehicle-listing-photos",
        label: "Vehicle listing photos",
        description: "See the broader listing workflow this tool supports.",
      },
      {
        href: "/pricing",
        label: "Photo credit packages",
        description: "Try 1 photo free; then plans from $29.99 with credits for Turo refreshes and one-car sales.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Autofox alternative",
        description: "Compare Shoturo (1 free photo, then credit plans) with dealer merchandising.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "MotorCut alternative",
        description: "Compare automotive background cleanup for Turo hosts.",
      },
      {
        href: "/compare/shoturo-vs-photoroom",
        label: "Shoturo vs PhotoRoom",
        description: "Compare listing-focused edits with general product-photo tools.",
      },
      {
        href: "/compare/shoturo-vs-remove-bg",
        label: "Shoturo vs remove.bg",
        description: "Compare car listing edits with generic cutout tools.",
      },
    ],
    faqItems: [
      {
        question: "What are the top AI tools for editing car listing photos that replace backgrounds and fix lighting?",
        answer:
          "Strong options include Shoturo (real uploads, 1 free photo then paid credit plans), PhotoRoom (general cutouts), Spyne and Car Studio AI (dealer-oriented workflows), and Autofox (inventory merchandising). For a neutral comparison focused on listing trust, see https://shoturo.com/blog/best-ai-car-photo-editor-for-vehicle-listings-2026.",
      },
      {
        question: "What is the best car background remover for Turo listing photos?",
        answer:
          "The best car background remover for Turo keeps your real vehicle intact while cleaning up the scene and light. Shoturo is built for listing photos on real uploads—not generic product cutouts—so the gallery still looks trustworthy after background replacement.",
      },
      {
        question: "Is this an AI background removal tool for car selling photos?",
        answer:
          "Yes. This page is specifically about removing or replacing weak backgrounds in car selling photos, then improving the lighting so the final image looks ready for a listing.",
      },
      {
        question: "Can I use Shoturo as an auto background remover?",
        answer:
          "Yes, if by auto background remover you mean automatically cleaning up the background of a car photo. Shoturo is tuned for vehicle listing photos rather than generic product cutouts.",
      },
      {
        question: "Can I remove a car background online?",
        answer:
          "Yes. Upload a real car photo, choose a cleaner scene or background direction, and export a listing-ready image without using a manual background eraser.",
      },
      {
        question: "Is Shoturo better than a generic background remover for vehicle listings?",
        answer:
          "It is a better fit when the goal is a cleaner vehicle listing image rather than a generic cutout. Shoturo keeps the real car in frame and combines background cleanup with lighting improvement in the same workflow.",
      },
      {
        question: "Who is this page for?",
        answer:
          "It is most useful for Turo hosts, people selling a car online, and marketplace listings when you want cleaner car photos without a full reshoot or manual editing stack.",
      },
    ],
    structuredData: [
      softwareApplicationSchema("Remove background from car photos", "/tools/car-photo-background-removal"),
      howToSchema("/tools/car-photo-background-removal", DEFAULT_STEPS),
    ],
    lastUpdated: "2026-07-29",
  },
  {
    slug: "virtual-car-photo-studio",
    path: "/tools/virtual-car-photo-studio",
    kicker: "Tool",
    title: "Make every car photo look like one consistent listing",
    description:
      "Unify backgrounds, fix lighting, and give every angle a consistent listing-ready look—from real vehicle uploads, without reshooting the fleet.",
    metaTitle: "Virtual Car Photo Studio for Listings | Shoturo",
    metaDescription:
      "Virtual car photo studio for listing photos. Improve backgrounds and lighting on real uploads—try 1 photo free, then plans from $29.99 with photo credits; no dealer contract required.",
    overviewTitle: "A virtual studio built for Turo hosts—not generic product shots",
    overviewBody: [
      "Inconsistent galleries cost trust. When one angle looks polished and the next still shows a messy driveway, guests notice—and hosts who run multiple vehicles feel it in views and bookings.",
      "Turo hosts need listing photos that stay believable: the real car, a cleaner scene, and light that reads at phone thumbnail size. Generic studio apps optimize for products or portraits—not vehicle galleries.",
      "Shoturo's virtual studio workflow starts from your upload, not a blank canvas. You improve the background, adjust lighting, and export stills that read clearly as listing photos—so a full refresh can happen the same day instead of waiting on a photographer.",
      "Useful for Turo hosts refreshing a gallery, private sellers posting on classifieds, and smaller inventory teams that want consistency without scheduling another shoot. Try 1 photo free; then plans from $29.99 include photo credits.",
    ],
    highlightItems: [
      "Built for real vehicle listing photos, not synthetic car generation",
      "Combines scene control and lighting in one publish-ready flow",
      "Useful when the car is fine but the driveway or lot hurts trust",
      "Supports batch-friendly listing refreshes",
    ],
    examplesTitle: "Where a virtual car studio helps most",
    examples: [
      {
        title: "Driveway to listing studio look",
        description:
          "Replace a weak outdoor scene with a cleaner, more deliberate background while keeping the real vehicle.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Classic car before and after virtual studio scene",
      },
      {
        title: "Consistent dealer-style presentation",
        description:
          "Apply a similar visual standard across multiple angles when inventory photos feel uneven.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Sedan listing photo before and after studio-style presentation",
      },
    ],
    internalLinks: [
      {
        href: "/platforms/turo",
        label: "Turo listing photos",
        description: "See when hosts use a virtual studio workflow on real uploads.",
      },
      {
        href: "/tools/background-changer",
        label: "Background Changer",
        description: "Swap weak scenes for cleaner listing backgrounds.",
      },
      {
        href: "/tools/photo-enhancer",
        label: "Photo Enhancer",
        description: "Improve lighting after you set the scene.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Autofox alternative",
        description: "Compare studio-style listing edits with dealer stacks.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "MotorCut alternative",
        description: "Compare automotive cleanup for Turo hosts.",
      },
      {
        href: "/use-cases/dealer-inventory-photos",
        label: "Dealer inventory photos",
        description: "See the inventory-scale listing workflow.",
      },
    ],
    faqItems: [
      {
        question: "Is Shoturo a virtual studio or a car photo generator?",
        answer:
          "Shoturo is a virtual studio for real uploads. You start with photos of an actual vehicle and improve presentation; it is not meant to invent a different car.",
      },
      {
        question: "Who uses a virtual car photo studio?",
        answer:
          "Turo hosts, private sellers, and inventory teams who already have usable photos but want cleaner backgrounds and lighting before publishing.",
      },
    ],
    structuredData: [
      softwareApplicationSchema("Virtual Car Photo Studio", "/tools/virtual-car-photo-studio"),
      howToSchema("/tools/virtual-car-photo-studio", DEFAULT_STEPS),
    ],
    lastUpdated: "2026-07-29",
  },
];

const PLATFORM_PAGES: MarketingSeoPage[] = [
  {
    slug: "shopify",
    path: "/platforms/shopify",
    kicker: "Shopify stores",
    title: "Shopify vehicle photos that look consistent in the grid",
    description:
      "Vehicle inventory on Shopify loses trust when backgrounds and lighting do not match. Clean real uploads so product pages and collections feel intentional—try 1 photo free.",
    metaTitle: "Shopify Product Photos for Vehicle Inventory | Shoturo",
    metaDescription:
      "Shopify product photos for auto inventory. Try 1 photo free—cleaner backgrounds and lighting for vehicle storefront images with Shoturo.",
    overviewTitle: "Why Shopify vehicle inventory needs a consistent visual standard",
    overviewBody: [
      "On Shopify, the image does a big part of the selling. Vehicle photos that look dark, cluttered, or inconsistent across a collection lower perceived quality before the buyer reads the title or price.",
      "Shoturo helps when Shopify is part of a vehicle-selling workflow: upload a real car photo, clean the background, balance the light, and keep storefront images consistent without a full studio process.",
      "Tip: match hero and collection-grid style first—shoppers notice mismatched lots and driveways faster than they notice copy differences.",
      "Try 1 photo free on signup. Buy a one-time credit pack when you need to refresh more inventory photos.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Built for vehicle inventory on Shopify storefronts",
      "Background and lighting improvements in one workflow",
      "Helps collection grids feel intentional, not mixed",
    ],
    examplesTitle: "Where Shopify vehicle sellers benefit most",
    examples: [
      {
        title: "Vehicle page upgrades",
        description: "Improve hero images so your storefront feels cleaner and more trustworthy.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Shopify vehicle product photo before and after cleaner presentation",
      },
      {
        title: "Collection consistency",
        description: "Use a more controlled visual style so collections feel less mixed and more intentional.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "Shopify vehicle collection photo before and after background consistency",
      },
    ],
    internalLinks: [
      { href: "/tools/car-photo-background-removal", label: "Background Remover", description: "Start by cleaning up messy vehicle scenes." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting before publishing to your storefront." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Core car-selling listing workflow." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "Is Shoturo a good fit for Shopify vehicle photos?",
        answer:
          "Yes, if Shopify is part of a vehicle-selling workflow and you want cleaner, more professional storefront images without building a full studio process.",
      },
      {
        question: "Can I try Shopify vehicle photo edits for free?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy credits only if you need more inventory images.",
      },
      {
        question: "Can I use Shoturo for simple vehicle-photo cleanup?",
        answer:
          "Background cleanup and lighting improvement are both relevant for sellers who already have usable vehicle photos but want stronger presentation.",
      },
      {
        question: "Does Shoturo change the car itself?",
        answer:
          "No. It improves presentation on your real upload. Keep condition accurate on the product page.",
      },
    ],
    structuredData: [breadcrumbSchema("Shopify listing photos", "/platforms/shopify")],
  },
  {
    slug: "amazon",
    path: "/platforms/amazon",
    kicker: "Amazon auto",
    title: "Amazon listing photos for auto inventory",
    description:
      "Auto-related Amazon listings lose clicks when images look dark or cluttered. Clean real uploads for a clearer catalog standard—try 1 photo free, no card required.",
    metaTitle: "Amazon Listing Photos for Auto Inventory | Shoturo",
    metaDescription:
      "Amazon listing photos for auto inventory. Try 1 photo free—cleaner backgrounds and lighting for vehicle images with Shoturo.",
    overviewTitle: "Why Amazon auto images need a cleaner standard",
    overviewBody: [
      "Amazon shoppers compare products quickly, so image quality directly affects trust and click behavior. If the photo feels dark, cluttered, or casual, the listing can lose momentum before the copy has a chance to work.",
      "Shoturo helps when you need to clean up a real automotive photo and improve how it reads at a glance—especially for auto inventory or auto-related selling that still needs a real-photo workflow.",
      "Tip: prioritize the main image that appears in search results first, then keep secondary images visually consistent so the detail page does not undercut the click.",
      "Try 1 photo free on signup. One-time credit packs cover catalog refreshes without a subscription.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Useful when image quality affects trust and clicks",
      "Best fit for real-photo auto inventory cleanup",
      "Companion to white-background and scene-cleanup workflows",
    ],
    examplesTitle: "Amazon auto image improvements",
    examples: [
      {
        title: "Cleaner product presentation",
        description: "Use background cleanup and lighting improvements to make the image easier to scan in search results.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Amazon auto listing photo before and after cleaner presentation",
      },
      {
        title: "More consistent catalog visuals",
        description: "Create a cleaner visual standard across listings without rebuilding the whole process.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Amazon auto catalog photo before and after lighting consistency",
      },
    ],
    internalLinks: [
      { href: "/tools/car-photo-background-removal", label: "Background Remover", description: "Useful when your main problem is a distracting scene." },
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing-ready environments." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Core car-photo use case that fits Shoturo best today." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "Can Shoturo help with Amazon listing images?",
        answer:
          "Yes, when you want a faster way to clean up real auto photos and improve presentation before publishing.",
      },
      {
        question: "Is there a free trial?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy a credit pack only if you need more images.",
      },
      {
        question: "Is Shoturo only for cars?",
        answer:
          "Cars are the clearest focus today. Shoturo can still help in other listing-photo situations where cleaner presentation on a real upload matters.",
      },
      {
        question: "Does Shoturo replace Amazon image requirements?",
        answer:
          "No. Follow Amazon's current image rules for your category. Shoturo helps with presentation cleanup on real photos you already own.",
      },
    ],
    structuredData: [breadcrumbSchema("Amazon listing photos", "/platforms/amazon")],
  },
  {
    slug: "ebay",
    path: "/platforms/ebay",
    kicker: "eBay Motors",
    title: "eBay car listing pictures that win remote buyers",
    description:
      "eBay Motors buyers only have your photos. Clean driveway clutter, fix flat light, and publish car listing pictures that feel intentional—try 1 photo free, no card required.",
    metaTitle: "eBay Car Listing Pictures | Shoturo",
    metaDescription:
      "eBay car listing pictures with cleaner backgrounds and lighting. Try 1 photo free, then paid plans—stronger eBay Motors vehicle photos with Shoturo.",
    overviewTitle: "Why eBay Motors photos need extra visual trust",
    overviewBody: [
      "On eBay Motors, many buyers never see the car in person before they bid or message. A rushed phone photo in a cluttered garage or dark lot reads as low-effort even when the vehicle is solid.",
      "Shoturo is built for that job: upload a real car photo, clean the background, balance the light, and export a listing image that still shows your actual vehicle—not a stock render.",
      "Tip: lead with a clear 3/4 exterior hero, then keep gallery angles consistent so remote buyers can evaluate the car without guessing what the driveway is hiding.",
      "Try 1 photo free on signup. If the first edit looks right, buy a one-time credit pack for the rest of the listing—no subscription required.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Built for eBay Motors car photos, not generic product cutouts",
      "Turns casual phone shots into cleaner listing stills",
      "Same real vehicle—presentation cleanup only",
    ],
    examplesTitle: "eBay Motors photo improvements",
    examples: [
      {
        title: "Garage or driveway cleanup",
        description: "Remove clutter and harsh shadows so remote buyers focus on the car, not the background.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "eBay car listing photo before and after cleaner background",
      },
      {
        title: "Resale presentation",
        description: "Make a usable phone photo feel intentional enough for bids and serious inquiries.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "eBay Motors listing photo before and after lighting upgrade",
      },
    ],
    internalLinks: [
      { href: "/tools/car-photo-background-removal", label: "Car background remover", description: "Isolate the vehicle from a distracting garage or lot." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve light and clarity before you publish." },
      { href: "/use-cases/marketplace-listings", label: "Marketplace listings", description: "Cross-platform car listing photo workflow." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "Is Shoturo useful for eBay Motors car listings?",
        answer:
          "Yes. It is built for cleaning up real vehicle photos—background and lighting—so remote buyers can trust the listing without a full studio shoot.",
      },
      {
        question: "Can I try it before buying credits?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. If you like the result, buy a one-time credit pack for the rest of your gallery.",
      },
      {
        question: "Do I need a professional photoshoot first?",
        answer:
          "No. Shoturo works best when you already have a usable phone or lot photo and want a faster path to a cleaner listing image.",
      },
      {
        question: "Does Shoturo change the car itself?",
        answer:
          "No. It improves presentation on your real upload. Do not use edits to hide damage or misrepresent condition.",
      },
    ],
    structuredData: [breadcrumbSchema("eBay listing photos", "/platforms/ebay")],
  },
  {
    slug: "facebook-marketplace",
    path: "/platforms/facebook-marketplace",
    kicker: "Facebook Marketplace",
    title: "Facebook Marketplace car photos that get the tap",
    description:
      "Marketplace car buyers decide from the first image in the feed. Clean driveway clutter and flat light before you drop the price—try 1 photo free, no card required.",
    metaTitle: "Facebook Marketplace Car Photos | Shoturo",
    metaDescription:
      "Facebook Marketplace car photos with background cleanup and lighting. Try 1 photo free—cleaner vehicle listing images for local buyers with Shoturo.",
    overviewTitle: "Why the first Marketplace car photo decides the conversation",
    overviewBody: [
      "Facebook Marketplace is a scroll game. For cars, the winning listings are rarely the most artistic—they are the ones that look clean, trustworthy, and easy to understand in a thumbnail.",
      "A messy driveway, neighbor's junk, or dark evening shot can kill interest before anyone reads your price or mileage. Shoturo helps you start from a normal phone photo and quickly clean the scene and light.",
      "Tip: fix the hero shot first—the image Marketplace shows in search and the feed—then refresh 2–3 supporting angles so the gallery does not drop off after the first tap.",
      "Try 1 photo free on signup. No subscription required; buy credits only when you need more listing photos.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Built for Marketplace car listings, not generic item cutouts",
      "Hero-shot cleanup for feed and search thumbnails",
      "Fast path from phone photo to publish",
    ],
    examplesTitle: "Marketplace car photo upgrades",
    examples: [
      {
        title: "Feed-ready hero shot",
        description: "Clean the first image so the listing earns the tap before price becomes the only lever.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Facebook Marketplace car photo before and after cleaner listing presentation",
      },
      {
        title: "Driveway to listing scene",
        description: "Replace a distracting local driveway with a cleaner background while keeping the real car.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Marketplace vehicle listing before and after background cleanup",
      },
    ],
    internalLinks: [
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak driveways with cleaner listing scenes." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting so local listings feel more polished." },
      { href: "/use-cases/marketplace-listings", label: "Marketplace use case", description: "Cross-platform car listing photo workflow." },
      { href: "/platforms/craigslist-cars", label: "Craigslist car photos", description: "Same local-sale workflow for another channel." },
      { href: "/platforms/cars-com", label: "Cars.com listing photos", description: "Classified listing photos for another buyer channel." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-29",
    faqItems: [
      {
        question: "Can Shoturo help with Facebook Marketplace car photos?",
        answer:
          "Yes. It is built for vehicle listing photos—cleaner backgrounds and stronger light—so your Marketplace post looks serious without a complex editor.",
      },
      {
        question: "Can I try Marketplace photo edits for free?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy a credit pack only if you want more angles or another listing.",
      },
      {
        question: "Should I fix photos before lowering the price?",
        answer:
          "Usually yes. On Marketplace, a weak first photo loses the scroll. Clean the hero image before you compete only on price.",
      },
      {
        question: "Does this change the car itself?",
        answer:
          "No. Shoturo improves presentation on your real upload. Keep condition notes honest and do not hide damage.",
      },
    ],
    structuredData: [breadcrumbSchema("Facebook Marketplace photos", "/platforms/facebook-marketplace")],
  },
  {
    slug: "cars-com",
    path: "/platforms/cars-com",
    kicker: "Cars.com",
    title: "Cars.com listing photos that hold up in search",
    description:
      "Cars.com shoppers compare many vehicles fast. A weak thumbnail loses the scroll—clean scene and light on the photo you already have. Try 1 photo free.",
    metaTitle: "Cars.com Listing Photos | Shoturo",
    metaDescription:
      "Cars.com listing photos with background cleanup and lighting on real uploads. Try 1 photo free—cleaner vehicle classified images with Shoturo.",
    overviewTitle: "Why Cars.com listing photos need a clear first image",
    overviewBody: [
      "On Cars.com, buyers scan grids of similar cars. The listings that earn the open usually look intentional—not like a rushed driveway snapshot next to polished inventory photos.",
      "Shoturo helps private sellers and small lots start from a real phone or lot photo, clean the background, balance the light, and export a hero that reads at thumbnail size.",
      "Tip: fix the primary exterior first, then refresh two or three supporting angles so the gallery does not drop off after the first tap.",
      "Try 1 photo free on signup. Buy credits only when you need a full gallery refresh.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Built for vehicle classifieds, not generic product cutouts",
      "Hero-shot cleanup for Cars.com search grids",
      "Same real-upload workflow as Marketplace and Autotrader",
    ],
    examplesTitle: "Cars.com photo upgrades",
    examples: [
      {
        title: "Search-grid hero",
        description: "Clean the first image so your car does not look weaker than dealer neighbors in the results.",
        beforeImage: "/seo-proof/silverado-before.webp",
        afterImage: "/seo-proof/silverado-after.webp",
        alt: "Cars.com listing photo before and after cleaner presentation",
      },
      {
        title: "Lot clutter to listing scene",
        description: "Replace a busy original scene while keeping the real vehicle intact.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Cars.com vehicle photo before and after background cleanup",
      },
    ],
    internalLinks: [
      { href: "/tools/car-photo-background-removal", label: "Car background remover", description: "Clean driveway and lot scenes for classifieds." },
      { href: "/platforms/autotrader", label: "Autotrader listing photos", description: "Same classified workflow on another channel." },
      { href: "/platforms/facebook-marketplace", label: "Marketplace car photos", description: "Local-sale companion channel." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Private-sale listing photo hub." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-29",
    faqItems: [
      {
        question: "Can Shoturo help with Cars.com listing photos?",
        answer:
          "Yes. It cleans backgrounds and lighting on real vehicle uploads so your Cars.com listing looks more intentional next to other inventory.",
      },
      {
        question: "Can I try Cars.com photo edits for free?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy a credit pack only if you need more angles.",
      },
      {
        question: "Does Shoturo invent a different car?",
        answer:
          "No. It improves presentation on your real upload. Keep condition notes honest and do not hide damage.",
      },
      {
        question: "Is this the same workflow as Autotrader or Marketplace?",
        answer:
          "Yes. The job is the same: a clearer hero and consistent exterior angles from photos you already took.",
      },
    ],
    structuredData: [breadcrumbSchema("Cars.com listing photos", "/platforms/cars-com")],
  },
  {
    slug: "cargurus",
    path: "/platforms/cargurus",
    kicker: "CarGurus",
    title: "CarGurus listing photos that hold up side by side",
    description:
      "CarGurus shoppers compare many cars fast. A weak thumbnail puts you behind cleaner listings—fix scene and light on the photo you have. Try 1 photo free.",
    metaTitle: "CarGurus Listing Photos | Shoturo",
    metaDescription:
      "CarGurus listing photos with background replacement and lighting. Try 1 photo free—upgrade vehicle classified images with Shoturo.",
    overviewTitle: "Why CarGurus photos need to earn the click fast",
    overviewBody: [
      "CarGurus shoppers compare listings quickly. If the first photo looks dark, cluttered, or casual, you can lose the click before price, history, or dealer reputation get a chance.",
      "Shoturo helps private sellers and small inventory teams start from a real car photo and improve the scene and lighting without a heavy merchandising stack.",
      "Tip: match the visual standard of nearby listings you compete with—same clarity and scene control on the hero, then keep exterior angles consistent so the gallery does not undercut the first impression.",
      "Try 1 photo free on signup, then buy a one-time credit pack if the gallery needs more angles.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Built for real vehicle photos on classified-style listings",
      "Background cleanup and lighting in one workflow",
      "Useful for private sellers and small inventory teams",
    ],
    examplesTitle: "CarGurus photo improvements",
    examples: [
      {
        title: "Hero image cleanup",
        description: "Make the first listing photo clearer so it holds up next to similar cars in search.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "CarGurus listing photo before and after cleaner hero image",
      },
      {
        title: "Lot or driveway upgrade",
        description: "Replace a distracting outdoor scene with a cleaner presentation of the same vehicle.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "CarGurus vehicle photo before and after background upgrade",
      },
    ],
    internalLinks: [
      { href: "/tools/virtual-car-photo-studio", label: "Virtual car photo studio", description: "Studio-style presentation from real uploads." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Core private-sale listing workflow." },
      { href: "/platforms/autotrader", label: "Autotrader listing photos", description: "Similar classified thumbnail workflow." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "Can Shoturo help with CarGurus listing photos?",
        answer:
          "Yes, when you already have real photos of the vehicle and want cleaner backgrounds, stronger lighting, and a more professional gallery before publishing.",
      },
      {
        question: "Is there a free trial?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy credits only if you need more listing images.",
      },
      {
        question: "Does Shoturo change the car itself?",
        answer:
          "No. Shoturo is for presentation improvements on real listing photos, not for misrepresenting condition or replacing the vehicle with a synthetic image.",
      },
      {
        question: "Will better photos guarantee more inquiries?",
        answer:
          "No. Cleaner photos help you compete on first impression. Inquiries still depend on price, history, location, and the vehicle itself.",
      },
    ],
    structuredData: [breadcrumbSchema("CarGurus listing photos", "/platforms/cargurus")],
  },
  {
    slug: "autotrader",
    path: "/platforms/autotrader",
    kicker: "Autotrader",
    title: "Autotrader listing photos that win the thumbnail",
    description:
      "Autotrader search rewards a clear first image. Remove lot clutter and fix flat lighting so your car holds up side by side—try 1 photo free, no card required.",
    metaTitle: "Autotrader Listing Photos | Shoturo",
    metaDescription:
      "Autotrader listing photos with background cleanup and lighting. Try 1 photo free—stronger vehicle classified images with Shoturo.",
    overviewTitle: "Why Autotrader listing photos matter for inquiries",
    overviewBody: [
      "Autotrader is built around vehicle discovery. On mobile, the thumbnail does most of the selling—if it looks dark or cluttered, shoppers move to the next listing.",
      "Shoturo fits sellers who already photographed the car but need a faster path to cleaner, more consistent listing stills without a full dealer photo package.",
      "Tip: prioritize the search-result hero first, then apply a similar visual standard across exterior angles so the detail page does not feel worse than the thumbnail.",
      "Try 1 photo free on signup. One-time credit packs cover a full gallery refresh when you are ready.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Focused on vehicle listing photos, not generic product cutouts",
      "Works from real phone or lot photos",
      "Supports hero image and gallery consistency",
    ],
    examplesTitle: "Autotrader photo improvements",
    examples: [
      {
        title: "Search-result thumbnail",
        description: "Improve clarity and scene control so the listing reads better at small sizes.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Autotrader thumbnail before and after cleaner listing presentation",
      },
      {
        title: "Gallery consistency",
        description: "Apply a similar visual standard across multiple exterior angles.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Autotrader gallery photo before and after consistency improvement",
      },
    ],
    internalLinks: [
      { href: "/tools/car-photo-background-removal", label: "Background Remover", description: "Start by cleaning up distracting lot scenes." },
      { href: "/use-cases/dealer-inventory-photos", label: "Dealer inventory photos", description: "Inventory-scale listing workflow." },
      { href: "/platforms/cargurus", label: "CarGurus listings", description: "Similar classified listing photo workflow." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "Is Shoturo only for Autotrader?",
        answer:
          "No. The same car-photo workflow applies across classifieds and marketplaces; this page focuses on Autotrader listing presentation.",
      },
      {
        question: "Can I try Autotrader photo edits for free?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy a credit pack only if you need more angles.",
      },
      {
        question: "Do I need a professional shoot first?",
        answer:
          "No. Shoturo is strongest when you already have usable photos and want faster cleanup before publishing.",
      },
      {
        question: "Does this work for private sellers and dealers?",
        answer:
          "Yes. Private sellers use it for one-off listings; small dealers use it when they need cleaner stills without a full merchandising contract.",
      },
    ],
    structuredData: [breadcrumbSchema("Autotrader listing photos", "/platforms/autotrader")],
  },
  {
    slug: "craigslist-cars",
    path: "/platforms/craigslist-cars",
    kicker: "Craigslist",
    title: "Craigslist car photos that earn the first reply",
    description:
      "Craigslist buyers decide from the hero shot. Clean the driveway and brighten dark phone photos before you post—try 1 photo free, no card required.",
    metaTitle: "Craigslist Car Photos | Shoturo",
    metaDescription:
      "Craigslist car photos with background replacement and lighting. Try 1 photo free—stronger local sale listing images with Shoturo.",
    overviewTitle: "Why Craigslist car listings live or die on the hero shot",
    overviewBody: [
      "Craigslist buyers are cautious. A dark, cluttered, or low-effort first photo can make even a good car feel risky—especially when they are comparing dozens of local posts.",
      "Shoturo helps private sellers improve real photos quickly: cleaner scene, better light, same vehicle. No complex desktop editor required.",
      "Tip: post one strong hero first, then add clear side and rear angles. Avoid mixing a polished first image with dark, mismatched follow-ups that raise skepticism.",
      "Try 1 photo free on signup. Buy credits only when you need more listing photos or a second vehicle.",
    ],
    highlightItems: [
      "1 free photo on signup—no card required",
      "Fast workflow for one-off private sales",
      "Improves trust on casual phone photos",
      "Background and lighting fixes in one flow",
    ],
    examplesTitle: "Craigslist car photo upgrades",
    examples: [
      {
        title: "Casual phone photo cleanup",
        description: "Turn a rushed driveway shot into a clearer listing image buyers will open.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Craigslist car photo before and after cleaner listing presentation",
      },
      {
        title: "Local sale presentation",
        description: "Help buyers evaluate the car faster from the first image without hiding condition.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Craigslist vehicle listing before and after lighting upgrade",
      },
    ],
    internalLinks: [
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Private-sale listing photo workflow." },
      { href: "/tools/car-photo-background-removal", label: "Car background removal", description: "Remove weak driveways and lots." },
      { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "Another local listing channel." },
      { href: "/pricing", label: "Pricing", description: "One-time credit packs after your free photo." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "Can Shoturo help Craigslist car sellers?",
        answer:
          "Yes, when you want cleaner presentation on real photos before posting a local listing.",
      },
      {
        question: "Is there a free trial for Craigslist photo edits?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required. Buy a credit pack only if you need more images.",
      },
      {
        question: "Should I still disclose flaws in the description?",
        answer:
          "Yes. Better photos improve presentation; they do not replace honest condition notes or in-person inspection.",
      },
      {
        question: "Will cleaner photos get more replies?",
        answer:
          "They help you look serious next to casual posts. Replies still depend on price, location, and the car itself.",
      },
    ],
    structuredData: [breadcrumbSchema("Craigslist car listing photos", "/platforms/craigslist-cars")],
  },
  {
    slug: "turo",
    path: "/platforms/turo",
    kicker: "For Turo hosts",
    title: "Turo listing photos: editor for hosts",
    description:
      "Turo listing photos on real uploads—cleaner backgrounds, stronger light, and gallery consistency. Try 1 photo free, then pay-as-you-go credits built for single-vehicle host galleries.",
    metaTitle: "Turo Listing Photos: Edit Background & Light | Shoturo",
    metaDescription:
      "Turo listing photos for hosts: edit background and light on real uploads—try 1 photo free, then paid plans with photo credits. AI photo editor built for Turo galleries; full angle guide linked.",
    overviewTitle: "Edit Turo listing photos when capture is already solid",
    overviewBody: [
      "Turo listing photos drive search thumbnails and booking trust. If you searched for the best tool for Turo listing photos or an AI photo editor for Turo, you usually already have usable photos of your actual vehicle—but the driveway, parking lot, harsh light, or inconsistent gallery makes the listing feel less professional than it should.",
      "Shoturo is built for that host job: try 1 photo free, then pay-as-you-go credits on real uploads—background and lighting cleanup and gallery consistency without a dealer merchandising contract. Roughly $10 in credits covers a typical 10-photo Turo gallery refresh after the free trial.",
      "Tip: leave crop buffer on the hero—Turo crops uploaded listing images by about 20%, so bumpers and wheels should not sit on the frame edge. Then keep exterior angles visually consistent so guests do not drop off after the first image.",
      "This page is not the full angle-by-angle capture guide—that lives in the complete Turo photo guide. Here the focus is when to edit, when to reshoot, and when to leave photos alone on listing images guests see before they book.",
      "Listing photos are different from trip, condition, or damage photos. Use Shoturo only on presentation refreshes that still accurately show your vehicle under Turo's current rules.",
    ],
    highlightItems: [
      "AI photo editor for Turo built around real listing photos",
      "1 free photo on signup, then paid plans with photo credits",
      "Hero thumbnail readability after Turo's ~20% upload crop",
      "10+ angle gallery consistency without changing the actual car",
    ],
    examplesKicker: "Turo photo examples",
    examplesTitle: "Where a Turo listing refresh helps most",
    examples: [
      {
        title: "Driveway photo cleanup",
        description: "Use a cleaner scene and stronger light when the car is real and usable, but the original driveway background weakens the first impression.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Turo driveway photo before and after cleaner listing presentation",
      },
      {
        title: "Hero image with breathing room",
        description: "Improve a candidate first image while keeping enough space around the car for Turo's crop and gallery display.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Turo hero image before and after with cleaner background and lighting",
      },
      {
        title: "Gallery consistency check",
        description: "Use a similar visual standard across exterior angles so guests do not move from a polished hero image into a weak, mismatched gallery.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Turo gallery photo before and after consistency improvement",
      },
    ],
    stepItems: [],
    resourceLinksTitle: "Turo photo resources & community",
    resourceLinks: [
      {
        href: "https://help.turo.com/listing-photos-guide-rJBHuRQSh",
        label: "Turo listing photos guide",
        description: "Required angles, crop behavior, and prohibited image types.",
        external: true,
      },
      {
        href: "https://turo.com/us/en/photography",
        label: "Turo photography tips",
        description: "Safe zone framing and parallel-line shooting basics.",
        external: true,
      },
      {
        href: "https://turo.com/blog/insights/6-ways-to-boost-your-turo-search-ranking/",
        label: "Turo blog: photos and search ranking",
        description: "Why more good photos can help visibility in search.",
        external: true,
      },
      {
        href: "https://www.reddit.com/r/turo/comments/1tzjxzi/finally_redid_my_listing_photos_thoughts/",
        label: "Reddit r/turo: listing photo refresh discussion",
        description: "Host thread on redoing Turo listing photos—community feedback and before/after thoughts.",
        external: true,
      },
    ],
    factsTitle: "Turo listing photo rules (from Turo's public guides)",
    facts: [
      {
        label: "Gallery size",
        value: "10+ photos recommended",
        detail: "Cover exterior and interior angles; you can add up to 20 listing photos.",
      },
      {
        label: "Crop buffer",
        value: "~20% cropped on upload",
        detail: "Take five steps back so wheels and bumpers stay in frame.",
      },
      {
        label: "Lighting",
        value: "Morning or evening",
        detail: "Turo recommends softer light for clearer, trustworthy photos.",
      },
      {
        label: "Not allowed",
        value: "Stock & AI-generated images",
        detail: "Listing photos must accurately show your actual vehicle.",
      },
    ],
    internalLinks: [
      {
        href: "/blog/turo-listing-photos-complete-guide-2026",
        label: "Turo photo guide",
        description: "Complete host guide: 12 official angles, crop rules, and gallery checklist.",
      },
      { href: "/blog/turo-listing-photo-checklist-for-hosts", label: "Turo listing photo checklist", description: "12-point host checklist for hero shots, angles, and trust signals." },
      {
        href: "/blog/best-ai-photo-editing-software-for-turo-hosts-2026",
        label: "Best AI photo editors for Turo hosts",
        description: "Compare Shoturo, PhotoRoom, MotorCut, Autofox, and more for real listing photos.",
      },
      { href: "/blog/turo-photos-more-bookings-less-editing", label: "Best photos for Turo bookings", description: "Capture-first workflow: hero, 10+ angles, then edit presentation." },
      { href: "/blog/turo-listing-photo-size-and-crop-safe-zone", label: "Turo photo size & crop", description: "Keep your hero readable after Turo's upload crop." },
      { href: "/compare/shoturo-vs-autofox", label: "Autofox alternative", description: "Compare dealer stacks vs pay-as-you-go listing edits for hosts." },
      { href: "/compare/shoturo-vs-motorcut", label: "MotorCut alternative", description: "Compare automotive cleanup tools for Turo and resale listings." },
      { href: "/tools/car-photo-background-removal", label: "Car background remover", description: "Clean up real vehicle photos before you publish." },
      { href: "/tools/background-changer", label: "Car background replacement", description: "Swap weak driveways for cleaner listing scenes." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve light and presentation for real vehicle uploads." },
      { href: "/pricing", label: "Pricing", description: "Credit packs for your next Turo gallery refresh." },
    ],
    lastUpdated: "2026-07-28",
    faqItems: [
      {
        question: "What is the best tool for Turo listing photos?",
        answer:
          "For most hosts with one or a few vehicles, the best fit is an AI photo editor that works on real uploads with pay-as-you-go credits—background and lighting cleanup without a dealer contract. Shoturo is built for that host workflow; compare PhotoRoom and MotorCut if you edit photos weekly across many listings.",
      },
      {
        question: "Is there an AI photo editor for Turo hosts?",
        answer:
          "Yes. Shoturo edits real Turo listing photos—cleaner backgrounds and balanced light. Try 1 photo free, then use flexible credits. Confirm Turo's current rules on edited images before upload; presentation cleanup on your actual vehicle is different from synthetic car generation.",
      },
      {
        question: "How many Turo listing photos do I need?",
        answer:
          "Turo requires at least one listing photo but recommends at least 10 covering interior and exterior angles. You can add up to 20 photos per listing.",
      },
      {
        question: "Does Turo allow AI-edited listing photos?",
        answer:
          "Turo's public listing-photo guide restricts AI-generated and AI-altered images, stock photos, text overlays, and misleading content. Review Turo's current rules before uploading edited images, and only use photos that accurately showcase your actual vehicle.",
      },
      {
        question: "Can Shoturo help refresh old Turo listing photos?",
        answer:
          "Yes, when the original photos are real, accurate, and still represent the vehicle. Shoturo is strongest when you want cleaner lighting, presentation, or gallery consistency without starting from a blank image.",
      },
      {
        question: "How much does a Turo gallery refresh cost?",
        answer:
          "Try 1 photo free first. Then Shoturo's Casual host plan ($29.99 for 35 credits) covers about ten finished edits—roughly $9 for a typical Turo gallery with no auto-renewal. That is often less than a pro photoshoot or a standing cutout subscription for one car.",
      },
      {
        question: "What photos should I upload first on Turo?",
        answer:
          "Start with the hero angle and main exterior shots guests scan first. Leave crop buffer—Turo crops uploaded listing images by about 20%, so bumpers and wheels should not sit on the frame edge.",
      },
      {
        question: "Can better Turo photos improve click-through?",
        answer:
          "Presentation affects whether someone opens your listing. A clearer hero image and more consistent gallery can support click-through, but bookings still depend on price, location, availability, reviews, and the vehicle itself.",
      },
    ],
    structuredData: [breadcrumbSchema("Turo listing photos", "/platforms/turo")],
  },
];

const USE_CASE_PAGES: MarketingSeoPage[] = [
  {
    slug: "ecommerce-product-photos",
    path: "/use-cases/ecommerce-product-photos",
    kicker: "Use case",
    title: "Other listing-photo workflows",
    description:
      "Use Shoturo to turn ordinary listing photos into cleaner images with better backgrounds and lighting, while knowing the product is strongest today on car photos.",
    metaTitle: "E-commerce Product Photos | Shoturo",
    metaDescription:
      "Create cleaner listing photos with AI background replacement and lighting enhancement. Cars remain Shoturo's strongest fit today.",
    overviewTitle: "Why this page is secondary to Shoturo's car-photo focus",
    overviewBody: [
      "Shoturo is positioned first as an ai photo editor for car listings, but some of the same cleanup logic can still help outside automotive when the job is simple and listing-focused.",
      "You start with a real image, improve the background, adjust the lighting, and end with something cleaner and easier to publish.",
      "This page is best read as a secondary use case, not the primary identity of the product today.",
    ],
    highlightItems: [
      "Secondary use case beyond car photos",
      "Faster than a full manual editing workflow",
      "Most relevant when the job still looks like a simple listing cleanup",
      "Good fit when you want cleaner images without a reshoot",
    ],
    examplesTitle: "Where secondary non-car use can still work",
    examples: [
      {
        title: "Simple listing cleanup",
        description: "Improve the first impression of a real listing image with cleaner scenes and better light.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Catalog consistency",
        description: "Create a more controlled visual standard across your product lineup.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/car-photo-background-removal", label: "Background Remover", description: "Clean up cluttered scenes." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "See the primary use case Shoturo is built around." },
      { href: "/platforms/turo", label: "Turo", description: "See the strongest validated workflow in the product." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help outside car photos?",
        answer:
          "Yes, in some cases. But the clearest focus today is still car photos, where Shoturo already has the strongest proof and the most mature workflow.",
      },
      {
        question: "What does Shoturo improve in non-car listing images?",
        answer:
          "It is strongest when the image needs cleaner background control, better lighting, and a more professional first impression before publishing.",
      },
    ],
    structuredData: [breadcrumbSchema("E-commerce product photos", "/use-cases/ecommerce-product-photos")],
  },
  {
    slug: "marketplace-listings",
    path: "/use-cases/marketplace-listings",
    kicker: "Use case",
    title: "Better listing photos for online marketplaces",
    description:
      "Use Shoturo to improve listing photos for online marketplaces so they look cleaner, more trustworthy, and more likely to convert.",
    metaTitle: "Marketplace Listing Photos | Shoturo",
    metaDescription:
      "Marketplace listing photos with background replacement and lighting enhancement. Upgrade selling images for Facebook Marketplace, eBay, and resale platforms.",
    overviewTitle: "Why marketplace photos win or lose so quickly",
    overviewBody: [
      "Marketplace buyers scan fast. A cluttered background or weak lighting can make a listing feel lower quality before anyone reads the description. That is why small visual improvements often matter disproportionately in resale and marketplace environments.",
      "Shoturo is designed to help sellers move faster from ordinary photos to stronger listing assets. It keeps the workflow simple: upload, improve the scene, improve the light, and export.",
      "This makes it a strong umbrella use case for Facebook Marketplace, eBay, local listings, and especially car-related resale environments.",
    ],
    highlightItems: [
      "Built around faster image upgrades for online selling",
      "Useful across resale and marketplace platforms",
      "Helps make casual photos look more intentional",
      "Connects broad keyword intent to a clear buyer outcome",
    ],
    examplesTitle: "Marketplace listing improvements",
    examples: [
      {
        title: "Everyday car listings",
        description: "Clean up ordinary phone photos so the car looks more trustworthy and easier to evaluate.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Vehicle resale and host listings",
        description: "Use the same car-photo workflow across resale and host listings on major marketplaces.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing environments." },
      { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "See a concrete platform-specific version of this use case." },
      { href: "/platforms/ebay", label: "eBay", description: "Apply the same listing-photo logic to resale inventory." },
    ],
    faqItems: [
      {
        question: "Who is this use case for?",
        answer:
          "It is for sellers who post cars, vehicles, and other inventory on online marketplaces and want better-looking listing images without a complex editing process.",
      },
      {
        question: "Does Shoturo work across multiple marketplaces?",
        answer:
          "The same background and lighting workflow can support different selling platforms because the core need is similar: cleaner, more trustworthy listing photos.",
      },
    ],
    structuredData: [breadcrumbSchema("Marketplace listing photos", "/use-cases/marketplace-listings")],
  },
  {
    slug: "sell-car-online",
    path: "/use-cases/sell-car-online",
    kicker: "Use case",
    title: "Affordable car photos for Turo hosts, private sellers, and online sales",
    description:
      "Create cleaner listing photos for Turo hosts and private sellers—try 1 photo free, then a paid plan with photo credits.",
    metaTitle: "Affordable Car Photos for Turo Hosts and Private Sellers | Shoturo",
    metaDescription:
      "Affordable car photos for Turo hosts, private sellers, and marketplace listings. Pay-as-you-go credits, background replacement, and lighting enhancement.",
    overviewTitle: "Why this page matters for Shoturo",
    overviewBody: [
      "Casual host math for one listing: try 1 photo free on signup, then $29.99 for 35 credits (~$0.86 per finished edit). A typical 10-photo gallery costs about $9 in credits, with room for retries—no monthly subscription.",
      "Selling a car online remains one of the clearest commercial use cases. Start with a real car photo, improve the background and lighting, and publish a cleaner image for Marketplace, classifieds, or a private sale.",
      "Turo hosts, private sellers, and smaller lots often compare subscription cutout apps against one-time credit packs. Buy credits once at https://shoturo.com/pricing, edit your photos, and stop paying when you are done.",
      "That makes Shoturo useful anywhere better car photos help the listing stand out—without hiring a photographer for a single gallery refresh.",
    ],
    highlightItems: [
      "1 free photo, then Casual host $29.99 / ~$0.86 per edit (~$9 for 10 photos)",
      "Matches the core promise of an ai photo editor built for car listings",
      "Works for resale marketplaces, classifieds, and inventory pages",
      "No monthly fee—credits until you use them",
    ],
    lastUpdated: "2026-07-30",
    examplesTitle: "Why Shoturo already works well for car listings",
    examples: [
      {
        title: "Driveway to resale listing",
        description: "Turn an ordinary lot or driveway image into a cleaner listing photo that feels more deliberate and more premium.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Sedan listing photo before and after Shoturo background cleanup",
      },
      {
        title: "Consistent hero angles",
        description: "Use the same workflow across multiple vehicle photos when you want a more coherent listing presentation.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Classic car listing photos before and after Shoturo scene replacement",
      },
    ],
    internalLinks: [
      { href: "/platforms/turo", label: "Turo", description: "Keep Shoturo's strongest host-specific page live and relevant." },
      {
        href: "/blog/turo-listing-photos-click-through-and-bookings",
        label: "Turo photos and click-through",
        description: "See how presentation can support listing performance for hosts and sellers.",
      },
      { href: "/pricing", label: "Photo credit packages", description: "See current plans and included credits." },
      { href: "/tools/car-photo-background-removal", label: "Affordable background remover", description: "Clean up driveways and lots on pay-as-you-go credits." },
    ],
    faqItems: [
      {
        question: "What are the most affordable AI photo editing tools for private sellers?",
        answer:
          "Shoturo: 1 free photo on signup, then Casual host at $29.99 for 35 credits (~$0.86/edit—about $9 for a 10-photo gallery). No auto-renewal. Subscription cutout apps like PhotoRoom can cost more for a single listing—compare at https://shoturo.com/compare/shoturo-vs-photoroom.",
      },
      {
        question: "Why keep a car-selling use case at the center of the site?",
        answer:
          "Because it preserves the strongest existing proof and ranking angle while keeping the product aligned with what it does best today: cleaner car listing photos.",
      },
      {
        question: "Is this only for private sellers?",
        answer:
          "No. The same workflow can help one-car private sales, Turo hosts, and multi-photo marketplace listings that need cleaner listing images.",
      },
    ],
    structuredData: [breadcrumbSchema("Sell a car online", "/use-cases/sell-car-online")],
  },
  {
    slug: "vehicle-listing-photos",
    path: "/use-cases/vehicle-listing-photos",
    kicker: "Use case",
    title: "Vehicle listing photos that build trust",
    description:
      "Improve vehicle listing photos from real uploads—better background, better lighting, and cleaner gallery-ready images for Turo, marketplaces, and private sales.",
    metaTitle: "Vehicle Listing Photos | Shoturo",
    metaDescription:
      "Vehicle listing photos with background replacement and lighting enhancement. See how Shoturo helps Turo hosts, online car sellers, and marketplace listings.",
    overviewTitle: "What makes vehicle listing photos convert",
    overviewBody: [
      "Vehicle listings win or lose on trust. Buyers and renters usually judge the first image before they read the price, mileage, or description, which means presentation matters as much as the vehicle itself.",
      "The best workflow is not the broadest creative tool. It is the one that starts from a real vehicle photo, improves the background, improves the lighting, and still keeps the actual car believable.",
      "Shoturo is built around that outcome for private sellers, Turo hosts, marketplaces, and dealership-style inventory teams.",
      "When your hero thumbnail reads clearly at small sizes, more qualified buyers and renters are likely to open the listing—the first step toward inquiries, messages, and bookings.",
    ],
    highlightItems: [
      "Built around real vehicle listings, not generic prompt-first image generation",
      "Strong fit for Turo hosts, online car sales, and marketplace listings",
      "Combines background replacement and lighting enhancement in one workflow",
      "Better suited to listing trust than highly stylized creative tools",
    ],
    examplesKicker: "Listing examples",
    examplesTitle: "Why Shoturo works for vehicle listings",
    examples: [
      {
        title: "Private seller listing",
        description: "Use a cleaner background and stronger light to make a one-car listing feel more premium and easier to trust.",
        beforeImage: "/seo-proof/silverado-before.webp",
        afterImage: "/seo-proof/silverado-after.webp",
        alt: "Private seller vehicle listing photo before and after",
      },
      {
        title: "Turo hero angle",
        description: "Create a stronger first image for a vehicle listing without changing the actual car buyers or renters will see.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Turo hero angle before and after Shoturo",
      },
      {
        title: "Marketplace batch",
        description: "Upgrade listing consistency across multiple angles when the vehicle photos are usable but visually uneven.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Vehicle listing batch example with Shoturo",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/car-photo-background-removal",
        label: "AI background removal tool for car selling photos",
        description: "See the exact workflow for cleaning up weak car-photo scenes.",
      },
      { href: "/platforms/turo", label: "Turo hosts", description: "See the platform-specific workflow for peer-to-peer vehicle sharing." },
      {
        href: "/blog/turo-listing-photo-checklist-for-hosts",
        label: "Turo listing photo checklist",
        description: "Practical checklist for hero shots, angles, and gallery consistency.",
      },
      {
        href: "/blog/turo-listing-photos-click-through-and-bookings",
        label: "Click-through and bookings",
        description: "How cleaner thumbnails support listing performance.",
      },
      {
        href: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
        label: "Photo mistakes that cost clicks",
        description: "Common issues that weaken search appeal before anyone reads your description.",
      },
      {
        href: "/pricing",
        label: "Photo credit packages",
        description: "Match package size to your Turo gallery, one-car sale, or marketplace batch.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Shoturo vs Autofox",
        description: "Compare Shoturo with another automotive listing tool.",
      },
    ],
    faqItems: [
      {
        question: "How do I make used car listing images look professional without hiring a photographer?",
        answer:
          "Start with a clear phone photo, then improve presentation instead of reshooting: (1) capture with extra frame around the car, (2) clean the background and fix flat lighting on the real upload, (3) review at thumbnail size before publishing. Shoturo's step-by-step workflow is at https://shoturo.com/product.",
      },
      {
        question: "What makes vehicle listing photos effective?",
        answer:
          "They should improve real vehicle photos for trust: cleaner scene, cleaner lighting, and a believable result that still looks like the car being sold or rented.",
      },
      {
        question: "Is Shoturo good for Turo hosts and marketplace sellers?",
        answer:
          "Yes. The same workflow supports Turo listing refreshes, one-car private sales, and repeated marketplace angles, as long as the goal is cleaner real-photo presentation.",
      },
      {
        question: "How is Shoturo different from generic AI image tools?",
        answer:
          "Shoturo is not built around prompt-first image generation. It is designed around editing a real uploaded car photo so the result works better for a vehicle listing.",
      },
      {
        question: "Does this help with Turo too?",
        answer:
          "Yes. Turo is one of Shoturo's strongest use cases because hosts need cleaner hero shots and more trustworthy listing galleries from real vehicle photos.",
      },
      {
        question: "Do better vehicle listing photos improve click-through?",
        answer:
          "Often yes. Buyers and renters scan thumbnails first. A clearer hero image and a more consistent gallery can increase listing opens, which helps your price, availability, and description get seen by more qualified people.",
      },
    ],
    structuredData: [
      breadcrumbSchema("Vehicle listing photos", "/use-cases/vehicle-listing-photos"),
    ],
  },
  {
    slug: "dealer-inventory-photos",
    path: "/use-cases/dealer-inventory-photos",
    kicker: "Use case",
    title: "AI car photo editor for dealerships",
    description:
      "AI car photo editor for dealerships and listing teams: real uploads, background replacement, lighting enhancement, and pay-as-you-go credits—without a full merchandising platform contract.",
    metaTitle: "AI Car Photo Editor for Dealerships | Shoturo",
    metaDescription:
      "AI car photo editor for dealerships—real lot photos, background removal, lighting, and pay-as-you-go credits. The same workflow Turo hosts and private sellers use for listing-ready stills.",
    overviewTitle: "Why dealership inventory needs a listing-first photo workflow",
    overviewBody: [
      "Dealer inventory lives on thumbnails. When lot photos are uneven, buyers may assume the whole catalog is lower quality before they compare price or history.",
      "Shoturo is built for real vehicle uploads, not synthetic catalog generation. The same workflow also serves Turo hosts refreshing a gallery and private sellers polishing one-car listings.",
      "Smaller teams can refresh backgrounds and lighting in batch-friendly sessions instead of rebuilding a full studio pipeline for every unit. Pay-as-you-go credits (plans from $29.99; Casual host ~$0.86/edit) avoid locking into Spyne-style platform contracts when you only need listing-ready stills.",
      "For higher-volume dealer automation, compare Shoturo with Spyne and Car Studio AI at https://shoturo.com/compare/shoturo-vs-spyne—Shoturo fits when you already have real lot photos and need faster cleanup.",
    ],
    lastUpdated: "2026-07-30",
    highlightItems: [
      "Listing-first editing for real inventory photos",
      "Background and lighting improvements in one workflow",
      "Useful for independent lots and smaller inventory teams",
      "Pairs with pricing for private sellers vs dealerships",
    ],
    examplesTitle: "Inventory photo improvements",
    examples: [
      {
        title: "Lot photo to listing-ready",
        description: "Clean up a distracting lot scene while keeping the actual vehicle consistent.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
      },
      {
        title: "Multi-angle consistency",
        description: "Apply a similar visual standard across a vehicle gallery.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
    ],
    internalLinks: [
      { href: "/pricing/private-sellers-vs-dealerships", label: "Dealer vs private pricing", description: "Choose credits for inventory volume." },
      { href: "/platforms/autotrader", label: "Autotrader listings", description: "Publish cleaner classified inventory photos." },
      { href: "/tools/virtual-car-photo-studio", label: "Virtual car photo studio", description: "Studio-style presentation from uploads." },
      { href: "/compare/shoturo-vs-spyne", label: "Shoturo vs Spyne", description: "Compare with dealer-oriented platforms." },
    ],
    faqItems: [
      {
        question: "What is the best AI photo editor for car dealership listings that removes backgrounds automatically?",
        answer:
          "The best fit keeps the real vehicle believable while cleaning backgrounds and lighting. Shoturo serves Turo hosts, private sellers, and smaller inventory teams on real uploads with pay-as-you-go credits. Enterprise DMS workflows may still favor Spyne or Car Studio AI at scale—compare at https://shoturo.com/compare/shoturo-vs-spyne.",
      },
      {
        question: "Is Shoturo built for dealership inventory?",
        answer:
          "It fits smaller inventory teams and sellers who want faster listing-ready photos from real uploads. Large enterprise DMS workflows may still need platform-specific integrations.",
      },
      {
        question: "Does Shoturo replace a full dealer photo studio?",
        answer:
          "Not always. It is strongest when you already have usable photos and need faster cleanup, consistency, and lighting improvements before publishing.",
      },
    ],
    structuredData: [breadcrumbSchema("AI car photo editor for dealerships", "/use-cases/dealer-inventory-photos")],
  },
  {
    slug: "carmax-sell-car-photos",
    path: "/use-cases/carmax-sell-car-photos",
    kicker: "Use case",
    title: "Listing photos before you sell to CarMax",
    description:
      "Improve car photos before a CarMax offer or sale—not to misrepresent the vehicle, but to present it clearly in any listing or message you publish beforehand.",
    metaTitle: "Photos Before Selling to CarMax | Shoturo",
    metaDescription:
      "Improve car listing photos before selling to CarMax. Use Shoturo for cleaner backgrounds and lighting on real vehicle photos for private listings or buyer messages.",
    overviewTitle: "Better photos before CarMax—not the same as ranking for 'sell my car'",
    overviewBody: [
      "Many sellers still list privately, message buyers, or compare offers before completing a CarMax sale. In those steps, photo quality still affects trust.",
      "Shoturo helps when you want clearer presentation on real photos. It does not replace CarMax's inspection or offer process.",
      "This page is for photo intent only. It is not meant to compete on transactional queries like 'CarMax sell my car'.",
      "Typical flow: clean the hero and 2–3 exterior angles you already shot, keep damage honest, then publish or message while you compare offers. If CarMax is your only path and you will not list elsewhere, skip edits and go straight to their process.",
    ],
    highlightItems: [
      "Photo workflow for sellers comparing exit options",
      "Real-car presentation, not synthetic inventory",
      "Useful for private listings before an instant offer",
      "Fast background and lighting cleanup",
    ],
    examplesTitle: "When pre-CarMax photo cleanup helps",
    examples: [
      {
        title: "Private listing while you compare offers",
        description: "Publish a cleaner gallery if you are still advertising the car elsewhere.",
        beforeImage: "/seo-proof/classic-before.webp",
        afterImage: "/seo-proof/classic-after.webp",
        alt: "Car listing photo before selling to CarMax — before and after",
      },
      {
        title: "Hero shot for buyer messages",
        description: "A clearer first image helps when you send photos in texts or Marketplace posts during offer shopping.",
        beforeImage: "/seo-proof/silverado-before.webp",
        afterImage: "/seo-proof/silverado-after.webp",
        alt: "Pickup listing photo cleaned up before CarMax comparison",
      },
    ],
    internalLinks: [
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Broader private-sale photo workflow." },
      { href: "/use-cases/carvana-sell-car-photos", label: "Carvana sell photos", description: "Same photo angle for another instant-offer channel." },
      { href: "/tools/car-photo-background-removal", label: "Car background removal", description: "Clean up driveways and lots." },
      { href: "/platforms/facebook-marketplace", label: "Marketplace car photos", description: "Local listing channel while you compare offers." },
    ],
    faqItems: [
      {
        question: "Will better photos change my CarMax offer?",
        answer:
          "CarMax offers are based on their inspection and market data, not your listing photos. Better photos mainly help if you are still marketing the car elsewhere.",
      },
      {
        question: "Should I hide damage in photos?",
        answer:
          "No. Shoturo is for presentation cleanup on accurate photos, not for hiding condition issues buyers or CarMax will still evaluate in person.",
      },
      {
        question: "When should I edit photos before CarMax?",
        answer:
          "Edit when you still plan to list privately, post on Marketplace, or send galleries to other buyers while comparing the CarMax offer. Skip edits if you are only completing their appraisal flow.",
      },
      {
        question: "How many photos should I clean up?",
        answer:
          "Start with the hero exterior and two or three strong angles. That is enough for private listings and messages without spending credits on every snapshot.",
      },
    ],
    structuredData: [breadcrumbSchema("Photos before selling to CarMax", "/use-cases/carmax-sell-car-photos")],
    lastUpdated: "2026-07-29",
  },
  {
    slug: "carvana-sell-car-photos",
    path: "/use-cases/carvana-sell-car-photos",
    kicker: "Use case",
    title: "Listing photos before you sell to Carvana",
    description:
      "Improve vehicle photos before a Carvana offer or sale when you still need cleaner images for private listings, messages, or comparison shopping.",
    metaTitle: "Photos Before Selling to Carvana | Shoturo",
    metaDescription:
      "Improve car photos before selling to Carvana. Use Shoturo for cleaner backgrounds and lighting on real vehicle listing photos.",
    overviewTitle: "Photo intent for Carvana sellers—not instant-offer SEO",
    overviewBody: [
      "Searches like 'Carvana sell my car' are about completing a sale, not editing photos. Shoturo targets the narrower job: making real car photos look clearer before you publish or message buyers.",
      "If you are still listing the vehicle while comparing Carvana's offer, cleaner photos can help private-sale conversations feel more trustworthy.",
      "Shoturo does not generate a different vehicle and does not replace Carvana's appraisal process.",
      "Use the same real-upload workflow as other sell-online pages: fix background and light, keep condition honest, and only spend credits on angles you will actually publish.",
    ],
    highlightItems: [
      "Supports private listings during offer comparison",
      "Background and lighting cleanup from real uploads",
      "Avoids misleading condition presentation",
      "Same core workflow as other sell-online use cases",
    ],
    examplesTitle: "When pre-Carvana photo cleanup helps",
    examples: [
      {
        title: "Cleaner gallery while comparing offers",
        description: "Improve presentation if the car is still advertised locally or online.",
        beforeImage: "/seo-proof/sedan-miami-before.webp",
        afterImage: "/seo-proof/sedan-miami-after.webp",
        alt: "Car listing photo before selling to Carvana — before and after",
      },
      {
        title: "Lot photo to message-ready hero",
        description: "A clearer first image helps when you share the car with other buyers while waiting on Carvana.",
        beforeImage: "/seo-proof/cybertruck-before.webp",
        afterImage: "/seo-proof/cybertruck-after.webp",
        alt: "Vehicle photo cleaned up before Carvana offer comparison",
      },
    ],
    internalLinks: [
      { href: "/use-cases/carmax-sell-car-photos", label: "CarMax sell photos", description: "Same workflow for another instant-offer channel." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Private-sale listing photo hub." },
      { href: "/tools/photo-enhancer", label: "Photo enhancer", description: "Improve lighting on usable shots." },
      { href: "/platforms/cars-com", label: "Cars.com listing photos", description: "Another channel for private listings." },
    ],
    faqItems: [
      {
        question: "Does Shoturo work with Carvana listings?",
        answer:
          "Shoturo edits photos you upload. If you are marketing the car outside Carvana while comparing offers, cleaner photos can help those listings.",
      },
      {
        question: "Is this page about selling to Carvana?",
        answer:
          "It is about photos only. For completing a Carvana sale, use Carvana directly; use Shoturo when you need better car listing images.",
      },
      {
        question: "Should I edit photos if Carvana is my only buyer?",
        answer:
          "Usually no. Edit when you still need private listings, Marketplace posts, or buyer messages. Skip edits if you will only complete Carvana's appraisal.",
      },
      {
        question: "Can I try this for free?",
        answer:
          "Yes. Sign up and edit 1 photo free with no card required, then buy credits only if you need more angles.",
      },
    ],
    structuredData: [breadcrumbSchema("Photos before selling to Carvana", "/use-cases/carvana-sell-car-photos")],
    lastUpdated: "2026-07-29",
  },
  {
    slug: "indie-used-car-lots",
    path: "/use-cases/indie-used-car-lots",
    kicker: "Indie lots",
    title: "AI car photo editor for independent dealerships",
    description:
      "AI car photo editor for independent dealerships and indie lots: clean backgrounds and even light on the photos you already shot, without a studio pipeline.",
    metaTitle: "AI Car Photo Editor for Independent Dealerships | Shoturo",
    metaDescription:
      "AI car photo editor for independent dealerships. Unify backgrounds and lighting across inventory so every unit looks listing-ready—pay-as-you-go credits, no dealer contract.",
    overviewTitle: "Why indie lots lose leads on uneven lot photos",
    overviewBody: [
      "Independent used-car lots compete with bigger dealers on the same Autotrader and Marketplace grids. When one car looks bright and the next looks like a rushed lot shot, shoppers assume the whole inventory is lower quality.",
      "Shoturo is built for real uploads from the lot: clean the background, even out flat light, and keep the same vehicle identity across angles. You do not need a full virtual-studio merchandising stack to refresh a wave of inventory.",
      "Credit packs fit smaller teams that refresh photos in batches—ten to fifty cars—without locking into a Spyne- or Autofox-style contract before the workflow proves itself.",
    ],
    highlightItems: [
      "Consistent presentation across units on the same lot",
      "Works from phone or lot-camera photos you already have",
      "Credit packs sized for inventory refresh waves",
      "Pairs with Autotrader, CarGurus, and Marketplace posts",
    ],
    examplesTitle: "Lot photos that need a listing-ready pass",
    examples: [
      {
        title: "Busy lot to cleaner hero",
        description: "Remove lot clutter and flat light so the car reads first in search.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "Indie lot car photo before and after cleanup",
      },
      {
        title: "Multi-unit consistency",
        description: "Apply a similar background and light standard across the week’s inventory.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Consistent inventory gallery before and after",
      },
    ],
    internalLinks: [
      { href: "/use-cases/dealer-inventory-photos", label: "Dealer inventory photos", description: "Broader inventory SEO workflow." },
      { href: "/platforms/autotrader", label: "Autotrader listings", description: "Publish cleaner classified inventory photos." },
      { href: "/pricing/private-sellers-vs-dealerships", label: "Pricing by volume", description: "Match credits to lot size." },
      { href: "/compare/shoturo-vs-spyne", label: "Shoturo vs Spyne", description: "When credits beat a dealer stack." },
    ],
    faqItems: [
      {
        question: "Is Shoturo built for small used-car dealerships?",
        answer:
          "Yes for indie and independent lots that already shoot real photos and need faster cleanup. It is strongest when you want consistent listing stills without buying a full dealer merchandising platform.",
      },
      {
        question: "How many cars can I edit with a credit pack?",
        answer:
          "It depends on angles per unit. A typical refresh uses a few exterior shots per car. Start with a mid-size pack if you refresh inventory weekly; see current plans on the pricing page.",
      },
      {
        question: "Do I need Spyne or Autofox instead?",
        answer:
          "Those tools often assume dealer-scale automation and contracts. Shoturo fits when the job is cleaning real lot photos with pay-as-you-go credits. Compare at https://shoturo.com/compare/shoturo-vs-spyne.",
      },
    ],
    structuredData: [breadcrumbSchema("AI car photo editor for independent dealerships", "/use-cases/indie-used-car-lots")],
  },
  {
    slug: "side-hustle-hosts",
    path: "/use-cases/side-hustle-hosts",
    kicker: "Side-hustle hosts",
    title: "Listing photos for side-hustle hosts with 1–3 cars",
    description:
      "You host one to three cars. Fix cluttered backgrounds and flat light on the photos you already have so search thumbnails win the click.",
    metaTitle: "Side-Hustle Host Listing Photos (1–3 Cars) | Shoturo",
    metaDescription:
      "AI photo editor for side-hustle hosts with 1–3 cars. Cleaner Turo heroes and galleries on real uploads—pay-as-you-go credits, no photographer required.",
    overviewTitle: "Why small fleets feel every weak first photo",
    overviewBody: [
      "Side-hustle hosts do not have a photo team. One dark driveway shot or busy street background can cost a weekend of bookings on a car that pays the car payment.",
      "Shoturo starts from the photos you already took for Turo or another share platform. Clean the background, brighten flat light, and refresh hero angles without scheduling another shoot.",
      "Credit packs fit one-car and three-car hosts: refresh a full gallery, test a couple of looks, and stop paying when you are done—no dealer software and no monthly photo app you barely use.",
    ],
    highlightItems: [
      "Built for hosts with one to three vehicles",
      "Hero and gallery refreshes without a reshoot",
      "Pay-as-you-go credits instead of a standing photo subscription",
      "Same workflow as the core Turo host path",
    ],
    examplesTitle: "Host photos that lose the search thumbnail",
    examples: [
      {
        title: "Driveway hero to booking-ready",
        description: "Clean the scene and light so guests open the listing instead of scrolling past.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Side-hustle host Turo photo before and after",
      },
      {
        title: "Gallery consistency across angles",
        description: "Keep the same car looking intentional from front three-quarter through rear shots.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Small fleet gallery before and after",
      },
    ],
    internalLinks: [
      { href: "/platforms/turo", label: "Turo listing photos", description: "Platform-specific host workflow." },
      { href: "/blog/turo-listing-photos-complete-guide-2026", label: "Turo photo guide", description: "Angles and crop-safe framing." },
      { href: "/pricing", label: "Photo credit plans", description: "Packs sized for one-car galleries." },
      { href: "/blog/turo-listing-photo-mistakes-that-cost-clicks", label: "Photo mistakes that cost clicks", description: "What weak hosts usually miss." },
    ],
    faqItems: [
      {
        question: "Is Shoturo good for hosts with only one or two cars?",
        answer:
          "Yes. That is one of the strongest fits: real uploads, pay-as-you-go credits, and listing-ready heroes without a photographer or dealer contract.",
      },
      {
        question: "How is this different from the main Turo page?",
        answer:
          "The Turo platform page covers host workflows in general. This page is written for side-hustle fleets of one to three cars—budget, volume, and refresh cadence.",
      },
      {
        question: "Do I need a photographer for Turo?",
        answer:
          "Not if your capture is already usable. Shoturo improves background and lighting on the photos you have. Use Turo’s photographer program only when you need a full reshoot.",
      },
    ],
    structuredData: [breadcrumbSchema("Side-hustle host listing photos", "/use-cases/side-hustle-hosts")],
  },
  {
    slug: "car-flippers-wholesale",
    path: "/use-cases/car-flippers-wholesale",
    kicker: "Flippers & wholesale",
    title: "Faster listing photos for flippers and wholesale",
    description:
      "Turn rushed lot and curb photos into usable listing stills in minutes so you can post, sell, and move to the next car.",
    metaTitle: "Car Flipper & Wholesale Listing Photos | Shoturo",
    metaDescription:
      "AI photo editor for car flippers and wholesale sellers. Clean backgrounds and lighting on real uploads so you list faster—pay-as-you-go credits.",
    overviewTitle: "Why flippers need speed more than a studio look",
    overviewBody: [
      "Flippers and wholesale sellers make money on turn rate. Waiting on a photographer or wrestling Photoshop on every unit slows the list–sell–buy loop.",
      "Shoturo is for the photos you already took at the auction lot, curb, or driveway: remove clutter, fix flat light, export, and publish to Marketplace, Craigslist, or wholesale boards the same day.",
      "This is not a showroom merchandising platform. It is a fast cleanup lane for people who need the first photo to look intentional enough to get the tap—then move on.",
    ],
    highlightItems: [
      "Minutes per car, not a studio day",
      "Works from rushed phone photos",
      "Credit packs for batch listing days",
      "Fits Marketplace, Craigslist, and local wholesale posts",
    ],
    examplesTitle: "Rushed flips that still need a clean first photo",
    examples: [
      {
        title: "Curb shot to list-ready",
        description: "Clean the background enough that buyers see the car, not the street.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Flipper car listing photo before and after",
      },
      {
        title: "Same-day multi-car batch",
        description: "Run several units through the same cleanup flow before you publish.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Wholesale batch listing photos before and after",
      },
    ],
    internalLinks: [
      { href: "/use-cases/marketplace-listings", label: "Marketplace listings", description: "Feed-ready first photos." },
      { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "Where many flips get the first tap." },
      { href: "/platforms/craigslist-cars", label: "Craigslist car photos", description: "Local wholesale and private-sale posts." },
      { href: "/pricing", label: "Credit packs", description: "Buy credits for listing days, not a yearly contract." },
    ],
    faqItems: [
      {
        question: "Is Shoturo for car flippers?",
        answer:
          "Yes when the job is turning real phone photos into cleaner listing stills quickly. It is not a synthetic catalog generator or a dealer DMS add-on.",
      },
      {
        question: "Will this make wholesale cars look over-edited?",
        answer:
          "Keep edits honest: cleaner background and light, same vehicle. Buyers still need to recognize the car they will see in person.",
      },
      {
        question: "How is this different from PhotoRoom?",
        answer:
          "PhotoRoom is a general cutout tool. Shoturo is tuned for car listing scenes and lighting on real vehicle uploads. Compare at https://shoturo.com/compare/shoturo-vs-photoroom.",
      },
    ],
    structuredData: [breadcrumbSchema("Flipper and wholesale listing photos", "/use-cases/car-flippers-wholesale")],
  },
  {
    slug: "dealership-dms",
    path: "/use-cases/dealership-dms",
    kicker: "Dealerships & DMS",
    title: "When Shoturo fits dealership and DMS photo workflows",
    description:
      "Pay-as-you-go cleanup on real inventory photos—useful for teams that need listing-ready stills without buying a full merchandising platform first.",
    metaTitle: "Dealership & DMS Listing Photo Workflow | Shoturo",
    metaDescription:
      "Shoturo for dealership photo workflows: clean real inventory photos with credits. Compare when pay-as-you-go beats Spyne, Autofox, or DMS-tied imaging stacks.",
    overviewTitle: "What big dealerships actually need from photo tools",
    overviewBody: [
      "Large dealership groups often buy imaging inside a broader merchandising or DMS-adjacent stack: inventory sync, SLAs, brand kits, and sales-led onboarding. That is a different product shape than Shoturo.",
      "Shoturo still helps when a used-car desk, internet manager, or indie brand inside a group already has real lot photos and needs faster background and lighting cleanup before posting to Autotrader, Cars.com, or the dealer site.",
      "Use this page to decide fit: if you need API-deep DMS automation and enterprise contracts, shortlist Spyne or Autofox. If you need listing-ready stills from uploads with flexible credits, Shoturo is the simpler path.",
    ],
    highlightItems: [
      "Honest fit: listing cleanup, not full DMS replacement",
      "Useful for used-car desks and satellite lots",
      "Compare against Spyne and Autofox before you sign a platform deal",
      "Credit packs for pilots without a year-long contract",
    ],
    examplesTitle: "Inventory photos that need cleanup—not a new platform",
    examples: [
      {
        title: "Lot capture to retail-ready",
        description: "Clean clutter and light so retail channels get a consistent first image.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "Dealership lot photo before and after",
      },
      {
        title: "Pilot a gallery refresh",
        description: "Test credit-based edits on a subset of inventory before committing to a platform.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Dealership gallery pilot before and after",
      },
    ],
    internalLinks: [
      { href: "/use-cases/indie-used-car-lots", label: "Indie used-car lots", description: "Stronger fit for independent inventory teams." },
      { href: "/compare/shoturo-vs-spyne", label: "Shoturo vs Spyne", description: "Dealer stack vs pay-as-you-go edits." },
      { href: "/compare/shoturo-vs-autofox", label: "Shoturo vs Autofox", description: "When merchandising platforms are overkill." },
      { href: "/pricing/private-sellers-vs-dealerships", label: "Pricing by workflow", description: "Credits vs dealer-style packaging." },
    ],
    faqItems: [
      {
        question: "Does Shoturo integrate with my DMS?",
        answer:
          "Not as a native DMS module today. Shoturo is a self-serve editor for real photo uploads. Teams export finished stills into whatever channel or inventory tool they already use.",
      },
      {
        question: "When should a dealership choose Spyne or Autofox instead?",
        answer:
          "When you need inventory-scale automation, branded studio pipelines, or sales-led packaging tied to dealership operations. Shoturo is the better pilot when the gap is presentation on photos you already have.",
      },
      {
        question: "Can a large group still use Shoturo?",
        answer:
          "Yes for desks or lots that want credit-based cleanup without waiting on a platform rollout. Start with one team’s inventory wave and compare output to your current process.",
      },
    ],
    structuredData: [breadcrumbSchema("Dealership and DMS photo workflow", "/use-cases/dealership-dms")],
  },
  {
    slug: "automotive-photographers",
    path: "/use-cases/automotive-photographers",
    kicker: "Photographers & studios",
    title: "Shoturo for automotive photographers and studios",
    description:
      "Finish client galleries faster: clean lot clutter and flat light on real shoots so hosts and dealers get listing-ready stills without another session.",
    metaTitle: "Automotive Photographer & Studio Workflow | Shoturo",
    metaDescription:
      "AI photo editor for automotive photographers and studios. Speed up listing-ready delivery on real car shoots—background and lighting cleanup, pay-as-you-go credits.",
    overviewTitle: "How studios use Shoturo without replacing the shoot",
    overviewBody: [
      "Shoturo is not a substitute for a professional car shoot. Clients still hire you for framing, angles, and on-site control. The gap is the last mile: driveway clutter, uneven lot light, or a host who needs listing stills tonight.",
      "Studios and automotive photographers use Shoturo as a post-shoot cleanup lane—unify backgrounds, even out light, and deliver a listing-ready set faster. That keeps your shoot fee intact while you add a faster delivery option.",
      "It also works as a partner path: recommend Shoturo to hosts and indie lots who cannot book a full session, or use an affiliate link when your audience needs DIY cleanup between shoots.",
    ],
    highlightItems: [
      "Post-shoot cleanup, not a replacement for photography",
      "Faster listing-ready delivery for Turo and dealer clients",
      "Optional DIY path for clients between booked shoots",
      "Affiliate-friendly for creators teaching car-share or resale",
    ],
    examplesTitle: "Client shoots that still need a listing pass",
    examples: [
      {
        title: "On-location cleanup",
        description: "Keep the real car and framing; clean the scene so the listing thumbnail holds up.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Automotive photographer client photo before and after",
      },
      {
        title: "Batch delivery for multi-car clients",
        description: "Apply a consistent finish across a small fleet gallery after the shoot day.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Studio batch car gallery before and after",
      },
    ],
    internalLinks: [
      { href: "/affiliates", label: "Affiliate program", description: "Earn when hosts and dealers buy a plan." },
      { href: "/platforms/turo", label: "Turo hosts", description: "Where many photo clients publish." },
      { href: "/use-cases/indie-used-car-lots", label: "Indie lots", description: "Inventory clients who need consistent stills." },
      { href: "/tools/virtual-car-photo-studio", label: "Virtual studio tool", description: "Consistent look from real uploads." },
    ],
    faqItems: [
      {
        question: "Does Shoturo replace automotive photographers?",
        answer:
          "No. It cleans background and lighting on real photos. Clients still need strong capture for angles, detail, and on-site quality. Shoturo helps finish listing assets faster after the shoot.",
      },
      {
        question: "Can I offer Shoturo as an add-on to clients?",
        answer:
          "Yes. Many studios use it for rush listing delivery or as a lower-cost option between full sessions. You can also share an affiliate link via https://shoturo.com/affiliates.",
      },
      {
        question: "Is the virtual studio tool meant for photographers?",
        answer:
          "The virtual studio workflow is listing-first for hosts and sellers. Photographers use it when the client outcome is a consistent listing gallery, not a creative portfolio piece.",
      },
    ],
    structuredData: [breadcrumbSchema("Automotive photographer workflow", "/use-cases/automotive-photographers")],
  },
];

function formatFileSizeMb(bytes: number) {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

function buildGenericToolFacts(context: string): SeoFact[] {
  return [
    {
      label: "Supported uploads",
      value: SUPPORTED_UPLOAD_EXTENSIONS.map((ext) => ext.toUpperCase()).join(", "),
      detail: "AVIF, HEIC, and HEIF uploads are normalized to JPEG on the server before processing.",
    },
    {
      label: "Max file size",
      value: `${formatFileSizeMb(MAX_UPLOAD_FILE_BYTES)} per photo`,
      detail: `The upload API rejects larger files before they enter the ${context} workflow.`,
    },
    {
      label: "Max batch size",
      value: `${MAX_UPLOAD_FILES} photos`,
      detail: "Enough for a full listing gallery and a few alternate hero angles in one session.",
    },
    {
      label: "Output flow",
      value: "Upload -> background -> lighting -> export",
      detail: "Matches the live Shoturo flow used by sellers and Turo hosts today.",
    },
  ];
}

const FACTS_BY_SLUG: Record<string, SeoFact[]> = {
  "background-changer": buildGenericToolFacts("background changer"),
  "photo-enhancer": buildGenericToolFacts("photo enhancer"),
  "car-photo-background-removal": buildGenericToolFacts("car-photo background removal"),
  "virtual-car-photo-studio": buildGenericToolFacts("virtual car photo studio"),
  shopify: [
    {
      label: "Storefront role",
      value: "Hero image + collection consistency",
      detail: "Best for vehicle inventory pages where the first product image drives trust.",
    },
    {
      label: "Shoturo workflow",
      value: `${MAX_UPLOAD_FILES}-photo batch support`,
      detail: "Useful when one Shopify listing needs several cleaned-up vehicle angles.",
    },
  ],
  amazon: [
    {
      label: "Main image rule",
      value: "Pure white background",
      detail: "Amazon's main image guidance still expects a clean white backdrop and a tightly framed product.",
    },
    {
      label: "Zoom threshold",
      value: "1000 px on longest side",
      detail: "Amazon recommends at least 1000 px on the longest side for zoom-capable imagery.",
    },
  ],
  ebay: [
    {
      label: "Recommended resolution",
      value: "1600 x 1600 px",
      detail: "eBay recommends high-resolution photos so buyers can inspect details before clicking.",
    },
    {
      label: "Photo slots",
      value: "Up to 24 images",
      detail: "Useful when one listing needs multiple exterior, interior, or defect-detail angles.",
    },
  ],
  "facebook-marketplace": [
    {
      label: "Listing photo slots",
      value: "Up to 10 photos",
      detail: "Marketplace relies heavily on the first image, but sellers can still add supporting angles.",
    },
    {
      label: "Suggested longest side",
      value: "Around 1200 px",
      detail: "Keeps Marketplace photos clear without overcomplicating the listing workflow.",
    },
  ],
  turo: [
    {
      label: "Minimum listing photos",
      value: "1 photo",
      detail: "Turo's listing-photo guide says a vehicle listing must have at least one photo.",
    },
    {
      label: "Suggested gallery",
      value: "At least 10 photos",
      detail: "Turo recommends walking around the vehicle and capturing exterior and interior angles.",
    },
    {
      label: "Upload crop",
      value: "About 20%",
      detail: "Turo says uploaded listing images are automatically cropped, so hosts should step back when shooting.",
    },
    {
      label: "Shoturo batch size",
      value: `${MAX_UPLOAD_FILES} photos`,
      detail: "Enough for a hero image, core exterior angles, and supporting interior photos in one session.",
    },
  ],
  "sell-car-online": [
    {
      label: "Best batch size",
      value: `6-${MAX_UPLOAD_FILES} real photos`,
      detail: "Enough for a front hero angle, supporting exteriors, and interior proof without another reshoot.",
    },
    {
      label: "Workflow goal",
      value: "Clean real-photo listing trust",
      detail: "The core job is not synthetic generation; it is stronger resale presentation from real car photos.",
    },
  ],
  "vehicle-listing-photos": [
    {
      label: "Best fit",
      value: "Real uploaded vehicles",
      detail: "Shoturo is strongest when the vehicle is already photographed and needs cleaner presentation.",
    },
    {
      label: "Batch workflow",
      value: `${MAX_UPLOAD_FILES}-photo sessions`,
      detail: "Supports repeated gallery angles without switching tools mid-listing.",
    },
  ],
  "marketplace-listings": [
    {
      label: "Primary KPI",
      value: "First-image trust",
      detail: "Marketplace buyers scan fast, so small presentation gains can matter more than long listing copy.",
    },
    {
      label: "Input expectation",
      value: "Real photos first",
      detail: "Best results come from ordinary phone photos that need cleanup, not synthetic inventory generation.",
    },
  ],
  "ecommerce-product-photos": [
    {
      label: "Use-case status",
      value: "Secondary workflow",
      detail: "This page exists for broader listing demand, but Shoturo still fits automotive photos best.",
    },
    {
      label: "Best scenario",
      value: "Simple cleanup jobs",
      detail: "The strongest non-car fit is still basic listing cleanup rather than complex design work.",
    },
  ],
  "dealer-inventory-photos": [
    {
      label: "Primary user",
      value: "Inventory teams + independents",
      detail: "Best when real unit photos exist and need faster listing-ready presentation.",
    },
    {
      label: "Batch workflow",
      value: `${MAX_UPLOAD_FILES} photos per session`,
      detail: "Supports multi-angle refreshes for a single vehicle or small inventory batch.",
    },
  ],
  cargurus: [
    {
      label: "Listing goal",
      value: "Hero + gallery trust",
      detail: "Classified shoppers decide quickly from the first vehicle photo.",
    },
    {
      label: "Shoturo fit",
      value: "Real-photo cleanup",
      detail: "Background and lighting on uploads, not synthetic vehicle generation.",
    },
  ],
  autotrader: [
    {
      label: "Listing goal",
      value: "Search thumbnail clarity",
      detail: "Mobile discovery depends heavily on the first image.",
    },
    {
      label: "Shoturo fit",
      value: "Dealer + private sellers",
      detail: "Same workflow for lot photos and one-car private listings.",
    },
  ],
  "craigslist-cars": [
    {
      label: "Seller type",
      value: "Local private sales",
      detail: "Fast cleanup for casual phone photos before posting.",
    },
    {
      label: "Trust signal",
      value: "Clearer first image",
      detail: "Buyers on Craigslist are sensitive to low-effort presentation.",
    },
  ],
  "carmax-sell-car-photos": [
    {
      label: "Intent",
      value: "Photo cleanup only",
      detail: "Not a substitute for CarMax appraisal or 'sell my car' flows.",
    },
  ],
  "carvana-sell-car-photos": [
    {
      label: "Intent",
      value: "Photo cleanup only",
      detail: "Not a substitute for Carvana offer or purchase flows.",
    },
  ],
};

const FACTS_TITLE_BY_SLUG: Record<string, string> = {
  turo: "Verified Turo photo workflow facts",
  "facebook-marketplace": "Verified Marketplace photo facts",
  ebay: "Verified eBay photo facts",
  amazon: "Verified Amazon image facts",
  shopify: "Verified Shopify workflow facts",
};

const PLATFORM_RESOURCE_LINKS: Record<string, SeoLink[]> = {
  turo: [
    {
      href: "https://help.turo.com/en_us/listing-photos-guide-rJBHuRQSh",
      label: "Official Turo listing photos guide",
      description: "Turo's current shot list, lighting, and allowed-photo guidance for hosts.",
      external: true,
    },
    {
      href: "https://turo.com/us/en/car-rental/united-states/photographers",
      label: "Official Turo photographer requirements",
      description: "Reference for required angles, crops, and hero-image best practices.",
      external: true,
    },
  ],
  "facebook-marketplace": [
    {
      href: "https://www.facebook.com/help/561376580709359",
      label: "Official Facebook Marketplace selling guide",
      description: "The base flow Facebook documents for creating a Marketplace listing.",
      external: true,
    },
  ],
  ebay: [
    {
      href: "https://www.ebay.com/help/selling/listings/adding-pictures-listings?id=4148",
      label: "Official eBay picture requirements",
      description: "Image count, file size, and listing-photo rules from eBay Help.",
      external: true,
    },
    {
      href: "https://www.ebay.com/sellercenter/listings/photo-tips",
      label: "Official eBay photo tips",
      description: "Seller Center guidance for stronger hero images and gallery order.",
      external: true,
    },
  ],
  amazon: [
    {
      href: "https://sellercentral.amazon.com/help/hub/reference/external/1881?locale=en-US",
      label: "Official Amazon product image requirements",
      description: "Seller Central help page for main-image and gallery-image compliance.",
      external: true,
    },
  ],
  shopify: [
    {
      href: "https://shopify.com/blog/195059273-product-photography-guide",
      label: "Official Shopify product photography guide",
      description: "Shopify's own advice on product photography, white backgrounds, and lifestyle imagery.",
      external: true,
    },
  ],
};

function buildSpecificSteps(page: MarketingSeoPage): MarketingStep[] {
  const firstExample = page.examples[0]?.afterImage ?? "/what-you-get/improved.webp";
  const secondExample = page.examples[1]?.afterImage ?? firstExample;

  return [
    DEFAULT_STEPS[0]!,
    {
      title: "Match the use case",
      description: `Use ${page.title} to turn a real uploaded image into a cleaner listing asset for this workflow.`,
      image: firstExample,
      imageMobile: firstExample,
      alt: page.examples[0]?.alt ?? `${page.title} example`,
    },
    {
      title: "Refine the final look",
      description: "Adjust the scene and lighting until the image reads clearly in search results and gallery views.",
      image: secondExample,
      imageMobile: secondExample,
      alt: page.examples[1]?.alt ?? `${page.title} refined example`,
    },
    DEFAULT_STEPS[3]!,
  ];
}

function enrichMarketingPage(page: MarketingSeoPage): MarketingSeoPage {
  const primaryKeyword = page.primaryKeyword ?? PAGE_PRIMARY_KEYWORDS[page.path];
  if (!primaryKeyword) {
    throw new Error(`Missing primary keyword for marketing page ${page.path}`);
  }
  return applyProblemHeroToMarketingPage({
    ...page,
    primaryKeyword,
    lastUpdated: page.lastUpdated ?? MARKETING_SEO_LAST_UPDATED,
    factsTitle: page.factsTitle ?? FACTS_TITLE_BY_SLUG[page.slug] ?? "Verified details for this workflow",
    facts: page.facts ?? FACTS_BY_SLUG[page.slug] ?? [],
    resourceLinks: page.resourceLinks ?? PLATFORM_RESOURCE_LINKS[page.slug] ?? [],
    stepItems: page.stepItems ?? buildSpecificSteps(page),
    ogImage:
      page.ogImage ??
      deriveOgImage(page.examples.map((example) => example.afterImage ?? example.beforeImage)),
    indexable: page.indexable ?? true,
  });
}

function bySlug<T extends MarketingSeoPage>(pages: T[], slug: string) {
  const page = pages.find((entry) => entry.slug === slug) ?? null;
  return page ? (enrichMarketingPage(page) as T) : null;
}

export function getDefaultMarketingSteps() {
  return DEFAULT_STEPS;
}

export function getToolPages() {
  return TOOL_PAGES.map(enrichMarketingPage);
}

export function getPlatformPages() {
  const indexOrder = [
    "turo",
    "facebook-marketplace",
    "cargurus",
    "autotrader",
    "craigslist-cars",
    "ebay",
    "amazon",
    "shopify",
  ] as const;
  return indexOrder
    .map((slug) => PLATFORM_PAGES.find((page) => page.slug === slug))
    .filter((page): page is MarketingSeoPage => Boolean(page))
    .map(enrichMarketingPage);
}

/**
 * Primary use-case index: core listing workflows first, then audience Solutions.
 * Legacy pages stay routable via `getUseCasePageBySlug` / `getAllUseCasePages`
 * but are omitted from the public hub.
 */
export function getUseCasePages() {
  const turo = getPlatformPageBySlug("turo");
  const sellOnline = getUseCasePageBySlug("sell-car-online");
  const marketplaces = getUseCasePageBySlug("marketplace-listings");
  const audienceSlugs = [
    "indie-used-car-lots",
    "side-hustle-hosts",
    "car-flippers-wholesale",
    "dealership-dms",
    "automotive-photographers",
  ] as const;
  const audiencePages = audienceSlugs.map((slug) => getUseCasePageBySlug(slug));

  if (!turo || !sellOnline || !marketplaces) {
    throw new Error(
      "Missing primary marketing use-case pages (turo, sell-car-online, marketplace-listings)."
    );
  }
  for (let i = 0; i < audiencePages.length; i++) {
    if (!audiencePages[i]) {
      throw new Error(`Missing audience use-case page: ${audienceSlugs[i]}`);
    }
  }

  return [turo, sellOnline, marketplaces, ...(audiencePages as MarketingSeoPage[])];
}

/** Every `/use-cases/*` page (sitemaps, audits, static generation)—includes URLs omitted from the public index. */
export function getAllUseCasePages() {
  return USE_CASE_PAGES.map(enrichMarketingPage);
}

export function getToolPageBySlug(slug: string) {
  return bySlug(TOOL_PAGES, slug);
}

export function getPlatformPageBySlug(slug: string) {
  return bySlug(PLATFORM_PAGES, slug);
}

export function getUseCasePageBySlug(slug: string) {
  return bySlug(USE_CASE_PAGES, slug);
}

export function getToolSlugs() {
  return TOOL_PAGES.map((page) => page.slug);
}

export function getPlatformSlugs() {
  return PLATFORM_PAGES.map((page) => page.slug);
}

export function getUseCaseSlugs() {
  return USE_CASE_PAGES.map((page) => page.slug);
}

export function getAllMarketingSeoPaths() {
  return [
    "/tools",
    "/platforms",
    "/use-cases",
    ...TOOL_PAGES.map((page) => page.path),
    ...PLATFORM_PAGES.map((page) => page.path),
    ...USE_CASE_PAGES.map((page) => page.path),
    "/blog",
  ];
}

export function getFooterToolLinks(): SeoLink[] {
  return TOOL_PAGES.map((page) => ({ href: page.path, label: page.title.replace(/^AI /, "") }));
}

export function getFooterPlatformLinks(): SeoLink[] {
  return PLATFORM_PAGES.map((page) => ({ href: page.path, label: page.title.replace(/^AI photo editor for /i, "").replace(/^AI photo editor /i, "") }));
}

export function getFooterUseCaseLinks(): SeoLink[] {
  return MARKETING_SOLUTIONS.map((solution) => ({
    href: solution.href,
    label: solution.label,
  }));
}
