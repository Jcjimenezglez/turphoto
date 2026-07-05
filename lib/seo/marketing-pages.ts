import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { getSiteUrl } from "@/lib/site-url";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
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

export const MARKETING_SEO_LAST_UPDATED = "2026-06-25";

const DEFAULT_STEPS: MarketingStep[] = [
  {
    title: "Upload",
    description: "Upload a real car photo from your phone or camera.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a real car listing photo to Shoturo",
  },
  {
    title: "Change background",
    description: "Replace the background, clean it up, or keep the same scene if it already works for the car.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a background for a listing photo",
  },
  {
    title: "Improve lighting",
    description: "Adjust lighting so the car looks brighter, cleaner, and more professional.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Adjust lighting for a car listing photo",
  },
  {
    title: "Download",
    description: "Export a polished image that is ready for your car listing.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Download an improved listing photo",
  },
];

function softwareApplicationSchema(title: string, path: string) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `Shoturo ${title}`,
    applicationCategory: "PhotoEditingApplication",
    operatingSystem: "Web",
    url: `${base}${path}`,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: TESTIMONIAL_RATING,
      reviewCount: TESTIMONIALS.length,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "29.99",
      url: `${base}/pricing`,
    },
  };
}

function howToSchema(path: string, steps: MarketingStep[]) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to improve car listing photos with Shoturo",
    description:
      "Upload a real car photo, improve background and lighting, then export a cleaner listing image.",
    totalTime: "PT10M",
    url: `${base}${path}`,
    step: steps.map((item, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: item.title,
      text: item.description,
      image: `${base}${item.image}`,
    })),
  };
}

// Backward-compatible alias for existing page definitions.
const breadcrumbSchema = softwareApplicationSchema;

const TOOL_PAGES: MarketingSeoPage[] = [
  {
    slug: "background-remover",
    path: "/tools/background-remover",
    kicker: "Tool",
    title: "Car background remover for listing photos",
    description:
      "An affordable car background remover for Turo hosts, private sellers, and smaller lots—isolate the vehicle, swap the scene, and export cleaner listing images without a monthly subscription.",
    metaTitle: "Car Background Remover: Affordable & Listing-Ready | Shoturo",
    metaDescription:
      "Car background remover for listing photos. Pay-as-you-go credits from about $1 per edit—remove distracting scenes and relight the vehicle for Turo, marketplaces, and private sales.",
    overviewTitle: "Why a background remover matters for listings",
    overviewBody: [
      "Most listing photos fail before anyone reads the price. A busy driveway, uneven wall, cluttered room, or low-quality scene makes the car look less trustworthy even when the vehicle itself is good. A fast background remover fixes that first impression.",
      "Shoturo is designed for real car-listing workflows: upload your image, isolate the vehicle, swap the scene if needed, and improve the lighting in the same flow. That makes it useful for Turo hosts, people selling a car online, and marketplace listings that need a cleaner presentation without a full reshoot.",
      "For Turo hosts, private sellers, and smaller lots comparing subscription apps, Shoturo's 25-credit pack ($24.99) works out to about $1.00 per finished edit—often less than keeping a general photo subscription active for one listing gallery. See https://shoturo.com/pricing for current packs.",
      "This page targets people looking for a background remover, but the real advantage is not just cutting out a subject. It is getting a result that looks ready to publish, not half-edited.",
    ],
    highlightItems: [
      "Best fit for car photos and car listings",
      "Background cleanup and replacement in one flow",
      "Works well when you need a faster alternative to a reshoot",
      "Useful for Turo, marketplaces, and car listings",
    ],
    examplesKicker: "Use cases",
    examplesTitle: "Where background removal helps the most",
    examples: [
      {
        title: "Marketplace photos",
        description: "Clean up a distracting room, driveway, or parking-lot background before posting on a resale platform.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Before and after example for Shoturo background removal",
      },
      {
        title: "White-background listings",
        description: "Start with a real car photo, remove the original scene, and move toward a cleaner listing-ready look.",
        afterImage: "/what-you-get/improved.webp",
        alt: "Clean listing image created with Shoturo",
      },
      {
        title: "Car listing upgrades",
        description: "Turn a driveway or lot shot into a cleaner listing image without changing the vehicle itself.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Car listing photo with improved background",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/background-changer",
        label: "AI Background Changer",
        description: "Go from removing the scene to replacing it with a better one.",
      },
      {
        href: "/platforms/facebook-marketplace",
        label: "Facebook Marketplace photos",
        description: "See how clean backgrounds support trust when selling cars online.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "Affordable listing photos for private sellers—one gallery, no subscription.",
      },
      {
        href: "/compare/shoturo-vs-photoroom",
        label: "Shoturo vs PhotoRoom",
        description: "Compare pay-as-you-go credits with subscription-style cutout apps.",
      },
    ],
    faqItems: [
      {
        question: "What is the most affordable background remover for car photos if I'm selling privately?",
        answer:
          "Turo hosts and private sellers usually need one gallery, not a monthly subscription. Shoturo's credit packs start at $24.99 for 25 finished edits (about $1 per photo) with no auto-renewal. That is often cheaper than keeping a general cutout app subscribed for a single listing—compare options at https://shoturo.com/compare/shoturo-vs-photoroom.",
      },
      {
        question: "How is a car background remover different from a generic background remover?",
        answer:
          "Cars are one of the hardest subjects for background removal: paint and glass reflect the old scene, so a plain cutout still looks wrong in a new background. A car background remover has to replace those reflections and relight the vehicle so it matches the new scene. Shoturo does the removal, replacement, and relighting in one flow instead of leaving you with a floating cutout.",
      },
      {
        question: "Is Shoturo only a background remover?",
        answer:
          "No. Background removal is one of the main jobs, but Shoturo also lets you replace the scene and improve the lighting so the result looks ready to publish.",
      },
      {
        question: "Does Shoturo work beyond car listings?",
        answer:
          "It can, but Shoturo is best suited to car photos where the goal is to present the real vehicle more cleanly, not to create a heavily stylized design.",
      },
      {
        question: "Can I remove a background and keep the same subject?",
        answer:
          "The workflow is built around keeping the original subject while improving the surroundings and overall presentation.",
      },
      {
        question: "Is this useful for car listings too?",
        answer:
          "Cars remain one of Shoturo's strongest use cases, especially when you want to replace a distracting driveway or parking-lot background with something more polished.",
      },
    ],
    structuredData: [
      softwareApplicationSchema("Background Remover", "/tools/background-remover"),
      howToSchema("/tools/background-remover", DEFAULT_STEPS),
    ],
  },
  {
    slug: "background-changer",
    path: "/tools/background-changer",
    kicker: "Tool",
    title: "Car background replacement & changer for listing photos",
    description:
      "Car background replacement for Turo, Marketplace, and classified listings—swap weak driveways and lots for cleaner scenes with matched lighting on your real vehicle photo.",
    metaTitle: "Car Background Replacement Tool for Listings | Shoturo",
    metaDescription:
      "Car background replacement and changer for listing photos. Replace distracting driveways, relight the vehicle, and export gallery-ready images—pay-as-you-go credits.",
    overviewTitle: "Car background replacement when the car is good but the scene is not",
    overviewBody: [
      "Car background replacement is the fastest fix when your capture is sharp but the driveway, parking lot, or street behind the vehicle hurts trust. Buyers and Turo guests decide from the hero thumbnail—weak scenes read as rushed even when the car is fine.",
      "A car background changer goes beyond cutout: it swaps the environment and relights paint, glass, and wheels so the finished photo looks like one shot—not a floating composite.",
      "Shoturo's car background replacement tool is built for real listing uploads on Turo, Facebook Marketplace, Autotrader, and private sales—background swap plus lighting in one flow, without manual masking.",
      "Use car background replacement after you confirm framing and crop buffer are solid. It cannot uncrop a tight hero or invent missing interior angles.",
    ],
    highlightItems: [
      "Car background replacement with automotive relighting",
      "Change background on car photos without a reshoot",
      "Gallery consistency across exterior angles",
      "Pay-as-you-go credits—no subscription for one listing",
    ],
    examplesKicker: "Examples",
    examplesTitle: "What a better background can do",
    examples: [
      {
        title: "From casual to listing-ready",
        description: "Swap a distracting original scene for one that makes the subject look more premium and easier to trust.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Before and after listing photo with changed background",
      },
      {
        title: "Scene consistency",
        description: "Use a cleaner environment so your car photo looks more deliberate across a marketplace profile.",
        afterImage: "/what-you-get/pick-location.webp",
        alt: "Shoturo background selection interface",
      },
      {
        title: "Automotive listings",
        description: "Cars are a strong fit when the original lot or driveway hurts the perceived quality of the listing.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Car listing photo with changed background in Shoturo",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/car-photo-background-removal",
        label: "Car background removal",
        description: "Start with isolation when you need remove-and-replace in one flow.",
      },
      {
        href: "/blog/car-photo-background-changer-guide",
        label: "Car background changer guide",
        description: "When to replace vs remove-only on listing photos.",
      },
      {
        href: "/tools/background-remover",
        label: "AI Background Remover",
        description: "Isolate the vehicle before full scene replacement.",
      },
      {
        href: "/platforms/turo",
        label: "Turo listing photos",
        description: "Use cleaner scenes to help hero shots stand out in Turo search.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "See how better scenes support car listings, classifieds, and inventory pages.",
      },
    ],
    faqItems: [
      {
        question: "What is car background replacement for listing photos?",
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
        question: "Is there a car background replacement tool without subscription?",
        answer:
          "Shoturo uses pay-as-you-go credits—about $1 per finished edit on the 25-credit pack—so one 10-photo gallery often costs roughly $10 one-time instead of a monthly background app subscription.",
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
    lastUpdated: "2026-07-05",
  },
  {
    slug: "photo-enhancer",
    path: "/tools/photo-enhancer",
    kicker: "Tool",
    title: "Car image enhancer for listing photos",
    description:
      "AI car image enhancer for real listing photos—improve lighting, clarity, and presentation before you publish on Turo, marketplaces, or classifieds.",
    metaTitle: "AI Car Image Enhancer for Listing Photos | Shoturo",
    metaDescription:
      "Car image enhancer and photo enhancer for car listings. Improve lighting, clarity, and trust on real vehicle uploads for Turo, Facebook Marketplace, eBay, and resale sites.",
    overviewTitle: "Why a car image enhancer beats a generic photo enhancer",
    overviewBody: [
      "Many listing images do not fail because the car is bad—they fail because flat light, dull contrast, or uneven exposure make the photo feel low quality at thumbnail size. A car image enhancer recovers those shots without a reshoot.",
      "Generic photo enhancers sharpen or brighten everything uniformly. A car-specific enhancer respects paint, glass, and reflections: brightening a hood without blowing highlights, and cleaning up light without making the vehicle look repainted or synthetic.",
      "Shoturo is a photo enhancer for car listings built into the same workflow as background cleanup—upload your real vehicle, improve light and presentation, and export something guests and buyers trust on Turo, Marketplace, and classifieds.",
      "For Turo hosts, private sellers, and anyone selling a car online, that means faster movement from phone photo to publishable listing asset—especially when capture and framing are already solid.",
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
        description: "Improve the overall lighting so the subject feels clearer, more premium, and easier to trust.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Listing photo improved with Shoturo lighting enhancement",
      },
      {
        title: "Lighting workflow",
        description: "Enhance the image after adjusting the scene so the result looks coherent rather than half-finished.",
        afterImage: "/what-you-get/pick-lighting.webp",
        alt: "Shoturo lighting selection step",
      },
      {
        title: "Car listing polish",
        description: "Enhance a real vehicle photo so it looks more like a professional listing image without changing the subject itself.",
        beforeImage: "/locations/old-cutler-original.webp",
        afterImage: "/locations/old-cutler-improved.webp",
        alt: "Car photo enhanced with improved lighting",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/background-remover",
        label: "AI Background Remover",
        description: "Combine lighting upgrades with cleaner backgrounds.",
      },
      {
        href: "/platforms/facebook-marketplace",
        label: "Facebook Marketplace photos",
        description: "Use better lighting to make casual car listing photos look stronger.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "See how Shoturo keeps its strongest automotive use case while broadening the brand.",
      },
    ],
    faqItems: [
      {
        question: "What is the best car image enhancer for listing photos?",
        answer:
          "The best car image enhancer keeps the real vehicle believable while improving light, clarity, and presentation. Generic enhancers upscale or sharpen everything uniformly; Shoturo is tuned for vehicle listings—paint, glass, and reflections stay realistic while the photo becomes brighter and easier to trust on Turo, marketplaces, and resale sites.",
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
    lastUpdated: "2026-07-05",
  },
  {
    slug: "car-photo-background-removal",
    path: "/tools/car-photo-background-removal",
    kicker: "Tool",
    title: "Remove background from car listing photos",
    description:
      "Remove background clutter from car photos online—isolate the vehicle, replace the scene, and export cleaner listing images for Turo and marketplaces.",
    metaTitle: "Car Background Remover for Listing Photos | Shoturo",
    metaDescription:
      "Car background remover for listing photos: clean up real vehicle uploads for Turo, marketplaces, and private sales—background replacement and lighting in one flow.",
    overviewTitle: "Why car photos need more than a generic auto background remover",
    overviewBody: [
      "A car background remover for listing photos should keep the real vehicle believable—not produce a floating cutout. Car selling photos often start with a usable vehicle shot and a weak driveway, lot, or wall that drags down trust.",
      "Shoturo is built for this exact job: start with a real car photo, remove or replace the background, improve the lighting, and export something that feels listing-ready instead of half-edited.",
      "Searches like auto background remover, car background remove, and background eraser online auto often point to the same need: a fast way to clean up a vehicle photo without opening a complex editor.",
      "That makes this page especially relevant for Turo hosts, private sellers, and anyone posting cars on marketplaces who need better presentation without building a full manual retouching workflow.",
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
        description: "Clean up a driveway or lot photo so the first image looks more trustworthy before buyers open the listing.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Private seller car photo before and after background removal",
      },
      {
        title: "Turo-ready upgrade",
        description: "Replace a distracting original scene and improve lighting so the same real car feels more polished in search results.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo car photo before and after background removal",
      },
      {
        title: "Marketplace clarity",
        description: "Make car selling photos easier to trust when the original background makes the listing feel casual or rushed.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Car selling photo before and after Shoturo cleanup",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/use-cases/vehicle-listing-photos",
        label: "Vehicle listing photos",
        description: "See the broader listing workflow this tool supports.",
      },
      {
        href: "/pricing",
        label: "Photo credit packages",
        description: "See how pay-as-you-go credits fit Turo refreshes, one-car sales, and marketplace listings.",
      },
      {
        href: "/compare/shoturo-vs-spyne",
        label: "Shoturo vs Spyne",
        description: "Compare flexible real-photo editing with inventory-scale listing platforms.",
      },
      {
        href: "/compare/shoturo-vs-photoroom",
        label: "Shoturo vs PhotoRoom",
        description: "Compare listing-focused edits with general product-photo subscriptions.",
      },
    ],
    faqItems: [
      {
        question: "What are the top AI tools for editing car listing photos that replace backgrounds and fix lighting?",
        answer:
          "Strong options include Shoturo (real uploads, pay-as-you-go credits), PhotoRoom (general cutouts, often subscription), Spyne and Car Studio AI (dealer-oriented workflows), and Autofox (inventory merchandising). For a neutral comparison focused on listing trust, see https://shoturo.com/blog/best-ai-car-photo-editor-for-vehicle-listings-2026.",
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
  },
  {
    slug: "virtual-car-photo-studio",
    path: "/tools/virtual-car-photo-studio",
    kicker: "Tool",
    title: "Virtual photo studio for car listing photos",
    description:
      "Turn real car photos into listing-ready stills with a virtual photo studio workflow—controlled backgrounds, stronger lighting, and exports for Turo and marketplaces.",
    metaTitle: "Virtual Photo Studio for Car Listings | Shoturo",
    metaDescription:
      "Virtual photo studio for car listing photos. Improve backgrounds and lighting on real vehicle uploads for Turo, dealer inventory, and private-sale listings.",
    overviewTitle: "Why a virtual photo studio beats a generic studio app for listings",
    overviewBody: [
      "Generic photo studio apps optimize for products, portraits, or social content. Vehicle listings need something different: the real car must stay believable while the scene and light feel more intentional.",
      "Shoturo's virtual studio workflow starts from your upload, not a blank canvas. You improve the background, adjust lighting, and export a still that reads clearly as a listing photo at thumbnail size.",
      "That makes it useful for Turo hosts refreshing a gallery, private sellers posting on classifieds, and smaller inventory teams that want consistency without scheduling another shoot.",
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
        description: "Replace a weak outdoor scene with a cleaner, more deliberate background while keeping the real vehicle.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
      },
      {
        title: "Consistent dealer-style presentation",
        description: "Apply a similar visual standard across multiple angles when inventory photos feel uneven.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-changer", label: "Background Changer", description: "Swap weak scenes for cleaner listing backgrounds." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting after you set the scene." },
      { href: "/use-cases/dealer-inventory-photos", label: "Dealer inventory photos", description: "See the inventory-scale listing workflow." },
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
  },
];

const PLATFORM_PAGES: MarketingSeoPage[] = [
  {
    slug: "shopify",
    path: "/platforms/shopify",
    kicker: "Platform guide",
    title: "Shopify product photos for vehicle inventory",
    description:
      "Improve Shopify product photos for vehicle inventory—cleaner backgrounds, stronger lighting, and more consistent storefront images from real uploads.",
    metaTitle: "Shopify Product Photos for Vehicle Inventory | Shoturo",
    metaDescription:
      "Shopify product photos for auto inventory. Clean up vehicle images with background replacement and lighting enhancement before you publish.",
    overviewTitle: "Why Shopify sellers with vehicle inventory need cleaner photos",
    overviewBody: [
      "On Shopify, the image does a big part of the selling. Vehicle photos that look dark, cluttered, or inconsistent can lower perceived quality before the buyer reads the title or price.",
      "Shoturo helps by turning a simple upload into a cleaner storefront image. You can improve the background, clean up the scene, and adjust lighting without a heavier manual editing workflow.",
      "This is most relevant when Shopify is being used for vehicle inventory, auto sales, or related car-listing workflows rather than broad catalog photography.",
    ],
    highlightItems: [
      "Useful when Shopify is part of a vehicle-selling workflow",
      "Supports cleaner storefront imagery without a studio shoot",
      "Background and lighting improvements in one workflow",
      "Pairs well with product-detail pages and collection grids",
    ],
    examplesTitle: "Where Shopify sellers benefit most",
    examples: [
      {
        title: "Vehicle page upgrades",
        description: "Improve hero images so your storefront feels cleaner and more trustworthy.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Collection consistency",
        description: "Use a more controlled visual style so collections feel less mixed and more intentional.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Start by cleaning up messy vehicle scenes." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting before publishing to your storefront." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "See the stronger car-selling workflow." },
    ],
    faqItems: [
      {
        question: "Is Shoturo a good fit for Shopify vehicle photos?",
        answer:
          "Yes, if Shopify is part of a vehicle-selling workflow and you want cleaner, more professional storefront images without building a full studio process.",
      },
      {
        question: "Can I use Shoturo for simple vehicle-photo cleanup?",
        answer:
          "Background cleanup and lighting improvement are both relevant for sellers who already have usable vehicle photos but want stronger presentation.",
      },
    ],
    structuredData: [breadcrumbSchema("Shopify listing photos", "/platforms/shopify")],
  },
  {
    slug: "amazon",
    path: "/platforms/amazon",
    kicker: "Platform guide",
    title: "Amazon listing photos for auto inventory",
    description:
      "Improve Amazon listing photos for auto inventory—cleaner backgrounds, stronger lighting, and faster presentation upgrades from real uploads.",
    metaTitle: "Amazon Listing Photos for Auto Inventory | Shoturo",
    metaDescription:
      "Amazon listing photos for auto inventory. Clean up vehicle images with background replacement and lighting enhancement before you publish.",
    overviewTitle: "Why Amazon images need a cleaner standard",
    overviewBody: [
      "Amazon shoppers compare products quickly, so image quality directly affects trust and click behavior. If the photo feels dark, cluttered, or casual, the listing can lose momentum before the copy has a chance to work.",
      "Shoturo helps when you need to clean up a real image and improve how it reads at a glance. It is most relevant when the current product focus on car photos overlaps with automotive inventory or auto-related selling.",
      "For Amazon-focused teams, the real value is speed: getting from an ordinary upload to a cleaner listing image without an overcomplicated editing workflow.",
    ],
    highlightItems: [
      "Useful when image quality affects trust and clicks",
      "Best fit when the listing still needs a real-photo editing workflow",
      "Helps reduce the gap between a real photo and a publishable listing image",
      "Strong companion to white-background and cleanup workflows",
    ],
    examplesTitle: "Amazon-oriented image improvements",
    examples: [
      {
        title: "Cleaner product presentation",
        description: "Use background cleanup and lighting improvements to make the image easier to scan in search results.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "More consistent catalog visuals",
        description: "Create a cleaner visual standard across listings without rebuilding the whole process.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Useful when your main problem is a distracting scene." },
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing-ready environments." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "See the stronger car-photo use case that fits Shoturo best today." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help with Amazon listing images?",
        answer:
          "It is useful when you want a faster way to clean up real photos and improve overall presentation before publishing.",
      },
      {
        question: "Is Shoturo only for cars?",
        answer:
          "No. Cars are the clearest focus today, but Shoturo can still help in other listing-photo situations where cleaner presentation matters.",
      },
    ],
    structuredData: [breadcrumbSchema("Amazon listing photos", "/platforms/amazon")],
  },
  {
    slug: "ebay",
    path: "/platforms/ebay",
    kicker: "Platform guide",
    title: "eBay car listing pictures",
    description:
      "Upgrade eBay car listing pictures with cleaner backgrounds and better lighting so resale photos look more intentional and trustworthy.",
    metaTitle: "eBay Car Listing Pictures | Shoturo",
    metaDescription:
      "eBay car listing pictures with cleaner backgrounds and lighting. Publish stronger vehicle resale images for eBay with Shoturo.",
    overviewTitle: "Why eBay photos often need a quick upgrade",
    overviewBody: [
      "A lot of eBay inventory starts with phone photos taken in a rush. That is normal, but it means many listings look casual even when the item itself is valuable. The fix is usually not a complex redesign. It is better cleanup, better scene control, and better light.",
      "Shoturo is well suited to that exact job. It helps turn a usable real photo into a stronger listing image without pushing the seller into a heavy editing workflow.",
      "That makes it useful for sellers who want to move faster while still improving how trustworthy and polished the listing looks.",
    ],
    highlightItems: [
      "Good fit for resale workflows and one-off inventory",
      "Turns casual phone photos into cleaner listings",
      "Useful when speed matters more than a full studio process",
      "Helps sellers present inventory more consistently",
    ],
    examplesTitle: "Typical eBay image improvements",
    examples: [
      {
        title: "Phone photo cleanup",
        description: "Improve the scene and lighting so casual images feel more trustworthy in a listing context.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Resale presentation",
        description: "Make secondhand items feel cleaner and easier to evaluate at a glance.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Quickly isolate the subject from a distracting room or surface." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve light and clarity before publishing." },
      { href: "/use-cases/marketplace-listings", label: "Marketplace use case", description: "See the core marketplace workflow for cleaner car listings." },
    ],
    faqItems: [
      {
        question: "Is Shoturo useful for eBay sellers?",
        answer:
          "It is a strong fit when you want to clean up real listing photos quickly and make them look more professional before publishing.",
      },
      {
        question: "Do I need professional product photography first?",
        answer:
          "No. The product is especially useful when you already have a usable photo and want a faster path to a better-looking listing image.",
      },
    ],
    structuredData: [breadcrumbSchema("eBay listing photos", "/platforms/ebay")],
  },
  {
    slug: "facebook-marketplace",
    path: "/platforms/facebook-marketplace",
    kicker: "Platform guide",
    title: "Facebook Marketplace car photos",
    description:
      "Improve Facebook Marketplace car photos with cleaner backgrounds and lighting—turn casual phone shots into stronger local listing images.",
    metaTitle: "Facebook Marketplace Car Photos | Shoturo",
    metaDescription:
      "Facebook Marketplace car photos with background cleanup and lighting enhancement. Create cleaner vehicle listing images with Shoturo.",
    overviewTitle: "Why Marketplace photos need speed and clarity",
    overviewBody: [
      "Facebook Marketplace is full of listings that live or die on the first image. The winning listings are usually not the most artistic ones. They are the ones that feel clean, trustworthy, and easy to understand immediately.",
      "Shoturo is a good fit here because it helps sellers start from a normal phone photo and quickly turn it into something cleaner. You can improve the scene, adjust the lighting, and keep the workflow simple.",
      "That is especially valuable when you are selling secondhand items, local inventory, or car listings and need a faster path from capture to publish.",
    ],
    highlightItems: [
      "Strong fit for fast-selling marketplace workflows",
      "Useful for secondhand items and local inventory",
      "Lets sellers improve presentation without heavy editing",
      "Also supports car-listing use cases inside the same brand",
    ],
    examplesTitle: "How Marketplace sellers can use Shoturo",
    examples: [
      {
        title: "Selling-item photos",
        description: "Make casual item photos feel more trustworthy and easier to scan at first glance.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Car listings on Marketplace",
        description: "Keep Shoturo's strongest automotive use case while broadening the brand around online selling.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing backgrounds." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting so listings feel more polished." },
      { href: "/use-cases/marketplace-listings", label: "Marketplace use case", description: "See the cross-platform workflow for cleaner car listings." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help with Facebook Marketplace photos?",
        answer:
          "It is a strong fit for sellers who want to make casual listing photos look cleaner and more professional without a complex editor.",
      },
      {
        question: "Is this useful for selling cars too?",
        answer:
          "Cars remain one of the strongest use cases, and Marketplace is one of the places where that can translate directly into better-looking listings.",
      },
    ],
    structuredData: [breadcrumbSchema("Facebook Marketplace photos", "/platforms/facebook-marketplace")],
  },
  {
    slug: "cargurus",
    path: "/platforms/cargurus",
    kicker: "Platform guide",
    title: "CarGurus listing photos",
    description:
      "Improve CarGurus listing photos with cleaner backgrounds and stronger lighting so buyers trust the vehicle before they read the details.",
    metaTitle: "CarGurus Listing Photos | Shoturo",
    metaDescription:
      "CarGurus listing photos with background replacement and lighting enhancement. Upgrade vehicle classified images with Shoturo.",
    overviewTitle: "Why CarGurus photos need to earn the click fast",
    overviewBody: [
      "CarGurus shoppers compare many listings quickly. If the first photo looks dark, cluttered, or casual, the listing can lose attention before price and history get a chance.",
      "Shoturo helps sellers start from a real car photo and improve the scene and lighting without a heavy manual editing stack.",
      "The goal is listing trust: a clearer hero image and a more consistent gallery that still shows the actual vehicle.",
    ],
    highlightItems: [
      "Built for real vehicle photos on classified-style listings",
      "Background cleanup and lighting in one workflow",
      "Useful for private sellers and small inventory teams",
      "Pairs with multi-angle gallery refreshes",
    ],
    examplesTitle: "Typical CarGurus photo improvements",
    examples: [
      {
        title: "Hero image cleanup",
        description: "Make the first listing photo feel clearer and easier to evaluate at a glance.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Lot or driveway upgrade",
        description: "Replace a distracting outdoor scene with a cleaner presentation.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/virtual-car-photo-studio", label: "Virtual car photo studio", description: "Studio-style presentation from real uploads." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Core private-sale listing workflow." },
      { href: "/use-cases/vehicle-listing-photos", label: "Vehicle listing photos", description: "Core vehicle listing photo workflow." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help with CarGurus listing photos?",
        answer:
          "Yes, when you already have real photos of the vehicle and want cleaner backgrounds, stronger lighting, and a more professional gallery before publishing.",
      },
      {
        question: "Does Shoturo change the car itself?",
        answer:
          "No. Shoturo is for presentation improvements on real listing photos, not for misrepresenting condition or replacing the vehicle with a synthetic image.",
      },
    ],
    structuredData: [breadcrumbSchema("CarGurus listing photos", "/platforms/cargurus")],
  },
  {
    slug: "autotrader",
    path: "/platforms/autotrader",
    kicker: "Platform guide",
    title: "Autotrader listing photos",
    description:
      "Upgrade Autotrader listing photos with background and lighting improvements so your vehicle looks clearer and more trustworthy in search results.",
    metaTitle: "Autotrader Listing Photos | Shoturo",
    metaDescription:
      "Autotrader listing photos with background cleanup and lighting enhancement. Create stronger vehicle classified images with Shoturo.",
    overviewTitle: "Why Autotrader listing photos matter for inquiries",
    overviewBody: [
      "Autotrader is built around vehicle discovery. Presentation still affects whether someone opens your listing, especially on mobile where the thumbnail does most of the selling.",
      "Shoturo fits sellers who already photographed the car but need a faster path to cleaner, more consistent listing stills.",
      "You upload real photos, improve the environment and light, and export images that feel ready to publish.",
    ],
    highlightItems: [
      "Focused on vehicle listing photos, not generic product cutouts",
      "Works from real phone or lot photos",
      "Supports hero image and gallery consistency",
      "Useful for dealers and private sellers",
    ],
    examplesTitle: "Autotrader-oriented improvements",
    examples: [
      {
        title: "Search-result thumbnail",
        description: "Improve clarity and scene control so the listing reads better at small sizes.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Gallery consistency",
        description: "Apply a similar visual standard across multiple exterior angles.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Start by cleaning up distracting scenes." },
      { href: "/use-cases/dealer-inventory-photos", label: "Dealer inventory photos", description: "Inventory-scale listing workflow." },
      { href: "/platforms/cargurus", label: "CarGurus listings", description: "Similar classified listing photo workflow." },
    ],
    faqItems: [
      {
        question: "Is Shoturo only for Autotrader?",
        answer:
          "No. The same car-photo workflow applies across classifieds and marketplaces; this page focuses on Autotrader listing presentation.",
      },
      {
        question: "Do I need a professional shoot first?",
        answer:
          "No. Shoturo is strongest when you already have usable photos and want faster cleanup before publishing.",
      },
    ],
    structuredData: [breadcrumbSchema("Autotrader listing photos", "/platforms/autotrader")],
  },
  {
    slug: "craigslist-cars",
    path: "/platforms/craigslist-cars",
    kicker: "Platform guide",
    title: "Craigslist car photos",
    description:
      "Make Craigslist car photos look cleaner and more trustworthy with background and lighting improvements from a simple upload workflow.",
    metaTitle: "Craigslist Car Photos | Shoturo",
    metaDescription:
      "Craigslist car photos with background replacement and lighting enhancement. Publish stronger local sale listing images with Shoturo.",
    overviewTitle: "Why Craigslist car photos need extra clarity",
    overviewBody: [
      "Craigslist buyers are cautious. A dark, cluttered, or low-effort first photo can make even a good car feel risky.",
      "Shoturo helps private sellers improve real photos quickly: cleaner scene, better light, same vehicle.",
      "That is especially useful when you are selling locally and competing with many casual phone-photo listings.",
    ],
    highlightItems: [
      "Fast workflow for one-off private sales",
      "Improves trust on casual phone photos",
      "Background and lighting fixes in one flow",
      "No complex desktop editor required",
    ],
    examplesTitle: "Craigslist car photo upgrades",
    examples: [
      {
        title: "Casual phone photo cleanup",
        description: "Turn a rushed driveway shot into a clearer listing image.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Local sale presentation",
        description: "Help buyers evaluate the car faster from the first image.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Private-sale listing photo workflow." },
      { href: "/tools/car-photo-background-removal", label: "Car background removal", description: "Remove weak driveways and lots." },
      { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "Another local listing channel." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help Craigslist car sellers?",
        answer:
          "Yes, when you want cleaner presentation on real photos before posting a local listing.",
      },
      {
        question: "Should I still disclose flaws in the description?",
        answer:
          "Yes. Better photos improve presentation; they do not replace honest condition notes or in-person inspection.",
      },
    ],
    structuredData: [breadcrumbSchema("Craigslist car listing photos", "/platforms/craigslist-cars")],
  },
  {
    slug: "turo",
    path: "/platforms/turo",
    kicker: "For Turo hosts",
    title: "Turo listing photos: AI editor for hosts",
    description:
      "Best tool for Turo listing photos on real uploads—cleaner backgrounds, stronger light, and gallery consistency. Pay-as-you-go credits built for single-vehicle host galleries.",
    metaTitle: "Turo Listing Photos: Best AI Editor for Hosts (2026) | Shoturo",
    metaDescription:
      "Turo listing photos for hosts: refresh real photos with cleaner background and light—about $1/edit, no dealer contract. AI photo editor built for Turo galleries; full angle guide linked.",
    overviewTitle: "Best tool for Turo listing photos when capture is already solid",
    overviewBody: [
      "Turo listing photos drive search thumbnails and booking trust. If you searched for the best tool for Turo listing photos or an AI photo editor for Turo, you usually already have usable photos of your actual vehicle—but the driveway, parking lot, harsh light, or inconsistent gallery makes the listing feel less professional than it should.",
      "Shoturo is built for that host job: pay-as-you-go credits on real uploads, background and lighting cleanup, and gallery consistency without a dealer merchandising contract. Roughly $10 in credits covers a typical 10-photo Turo gallery refresh.",
      "This page is not the full angle-by-angle capture guide—that lives in the complete Turo photo guide. Here the focus is when to edit, when to reshoot, and when to leave photos alone on listing images guests see before they book.",
      "Listing photos are different from trip, condition, or damage photos. Use Shoturo only on presentation refreshes that still accurately show your vehicle under Turo's current rules.",
    ],
    highlightItems: [
      "AI photo editor for Turo built around real listing photos",
      "Pay-as-you-go credits—no subscription for one-car hosts",
      "Hero thumbnail readability after Turo's ~20% upload crop",
      "10+ angle gallery consistency without changing the actual car",
    ],
    examplesKicker: "Turo photo examples",
    examplesTitle: "Where a Turo listing refresh helps most",
    examples: [
      {
        title: "Driveway photo cleanup",
        description: "Use a cleaner scene and stronger light when the car is real and usable, but the original driveway background weakens the first impression.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Turo driveway photo before and after cleaner listing presentation",
      },
      {
        title: "Hero image with breathing room",
        description: "Improve a candidate first image while keeping enough space around the car for Turo's crop and gallery display.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero image before and after with cleaner background and lighting",
      },
      {
        title: "Gallery consistency check",
        description: "Use a similar visual standard across exterior angles so guests do not move from a polished hero image into a weak, mismatched gallery.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo gallery photo before and after consistency improvement",
      },
    ],
    stepItems: [],
    resourceLinksTitle: "Official Turo photo resources",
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
      { href: "/tools/car-photo-background-removal", label: "Car background remover", description: "Clean up real vehicle photos before you publish." },
      { href: "/tools/background-changer", label: "Car background replacement", description: "Swap weak driveways for cleaner listing scenes." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve light and presentation for real vehicle uploads." },
      { href: "/pricing", label: "Pricing", description: "Credit packs for your next Turo gallery refresh." },
    ],
    lastUpdated: "2026-07-05",
    faqItems: [
      {
        question: "What is the best tool for Turo listing photos?",
        answer:
          "For most hosts with one or a few vehicles, the best fit is an AI photo editor that works on real uploads with pay-as-you-go credits—background and lighting cleanup without a dealer contract. Shoturo is built for that host workflow; compare PhotoRoom and MotorCut if you edit photos weekly across many listings.",
      },
      {
        question: "Is there an AI photo editor for Turo hosts?",
        answer:
          "Yes. Shoturo edits real Turo listing photos—cleaner backgrounds and balanced light—on flexible credits. Confirm Turo's current rules on edited images before upload; presentation cleanup on your actual vehicle is different from synthetic car generation.",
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
          "Shoturo's 25-credit pack ($24.99) covers about ten finished edits—roughly $10 for a typical Turo gallery with no auto-renewal. That is often less than a pro photoshoot or a standing cutout subscription for one car.",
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
      { href: "/tools/background-remover", label: "Background Remover", description: "Clean up cluttered scenes." },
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
      "Create cleaner listing photos for Turo hosts and private sellers—pay-as-you-go credits, no subscription, one gallery at a time.",
    metaTitle: "Affordable Car Photos for Turo Hosts and Private Sellers | Shoturo",
    metaDescription:
      "Affordable car photos for Turo hosts, private sellers, and marketplace listings. Pay-as-you-go credits, background replacement, and lighting enhancement.",
    overviewTitle: "Why this page matters for Shoturo",
    overviewBody: [
      "Selling a car online remains one of the clearest commercial use cases in the whole business. It already aligns with the product, the testimonials, and the strongest real proof the site has today.",
      "This page shows the core promise clearly: start with a real car photo, improve the background and lighting, and end with a cleaner image that feels ready to publish.",
      "Turo hosts, private sellers, and smaller lots often compare subscription photo apps against one-time credit packs. Shoturo's model fits a single listing or gallery refresh: buy credits once at https://shoturo.com/pricing, edit your photos, and stop paying when you are done—no monthly fee.",
      "That makes it useful for Turo hosts, people selling a car online, and marketplace listings anywhere better car photos help the listing stand out.",
    ],
    highlightItems: [
      "Protects the strongest existing car-photo equity",
      "Matches the core promise of an ai photo editor built for car listings",
      "Works for resale marketplaces, classifieds, and inventory pages",
      "Natural redirect target for much of the old `/usa/*` cluster",
    ],
    examplesTitle: "Why Shoturo already works well for car listings",
    examples: [
      {
        title: "Driveway to resale listing",
        description: "Turn an ordinary lot or driveway image into a cleaner listing photo that feels more deliberate and more premium.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
      },
      {
        title: "Consistent hero angles",
        description: "Use the same workflow across multiple vehicle photos when you want a more coherent listing presentation.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
    ],
    internalLinks: [
      { href: "/platforms/turo", label: "Turo", description: "Keep Shoturo's strongest host-specific page live and relevant." },
      {
        href: "/blog/turo-listing-photos-click-through-and-bookings",
        label: "Turo photos and click-through",
        description: "See how presentation can support listing performance for hosts and sellers.",
      },
      { href: "/pricing", label: "Photo credit packages", description: "One listing gallery, no subscription—see current packs." },
      { href: "/tools/background-remover", label: "Affordable background remover", description: "Clean up driveways and lots on pay-as-you-go credits." },
    ],
    faqItems: [
      {
        question: "What are the most affordable AI photo editing tools for private sellers?",
        answer:
          "The same pay-as-you-go model works for Turo hosts and private sellers: one-time credit packs (from $24.99 for 25 edits) with no auto-renewal, instead of a standing subscription. Subscription cutout apps like PhotoRoom can cost more if you only need one listing—compare at https://shoturo.com/compare/shoturo-vs-photoroom.",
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
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Private seller vehicle listing photo before and after",
      },
      {
        title: "Turo hero angle",
        description: "Create a stronger first image for a vehicle listing without changing the actual car buyers or renters will see.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero angle before and after Shoturo",
      },
      {
        title: "Marketplace batch",
        description: "Upgrade listing consistency across multiple angles when the vehicle photos are usable but visually uneven.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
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
    title: "Best AI photo editor for dealership and listing photos",
    description:
      "Best AI photo editor for Turo hosts, private sellers, and dealership listings: real uploads, background replacement, lighting enhancement, and pay-as-you-go credits.",
    metaTitle: "Best AI Photo Editor for Dealership Listings | Shoturo",
    metaDescription:
      "Best AI photo editor for car dealership listings—and the same real-photo workflow Turo hosts and private sellers use. Background removal, lighting, and pay-as-you-go credits.",
    overviewTitle: "Why dealership inventory needs a listing-first photo workflow",
    overviewBody: [
      "Dealer inventory lives on thumbnails. When lot photos are uneven, buyers may assume the whole catalog is lower quality before they compare price or history.",
      "Shoturo is built for real vehicle uploads, not synthetic catalog generation. The same workflow also serves Turo hosts refreshing a gallery and private sellers polishing one-car listings.",
      "Smaller teams can refresh backgrounds and lighting in batch-friendly sessions instead of rebuilding a full studio pipeline for every unit. Pay-as-you-go credits avoid locking into Spyne-style platform contracts when you only need listing-ready stills.",
      "For higher-volume dealer automation, compare Shoturo with Spyne and Car Studio AI at https://shoturo.com/compare/shoturo-vs-spyne—Shoturo fits when you already have real lot photos and need faster cleanup.",
    ],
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
    structuredData: [breadcrumbSchema("Dealer inventory photos", "/use-cases/dealer-inventory-photos")],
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
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
    ],
    internalLinks: [
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Broader private-sale photo workflow." },
      { href: "/use-cases/carvana-sell-car-photos", label: "Carvana sell photos", description: "Same photo angle for another instant-offer channel." },
      { href: "/tools/car-photo-background-removal", label: "Car background removal", description: "Clean up driveways and lots." },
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
    ],
    structuredData: [breadcrumbSchema("Photos before selling to CarMax", "/use-cases/carmax-sell-car-photos")],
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
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/use-cases/carmax-sell-car-photos", label: "CarMax sell photos", description: "Same workflow for another instant-offer channel." },
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Private-sale listing photo hub." },
      { href: "/tools/photo-enhancer", label: "Photo enhancer", description: "Improve lighting on usable shots." },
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
    ],
    structuredData: [breadcrumbSchema("Photos before selling to Carvana", "/use-cases/carvana-sell-car-photos")],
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
  "background-remover": buildGenericToolFacts("background remover"),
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
 * Primary use-case index: Turo first, then sell online, then marketplaces.
 * Legacy pages (`vehicle-listing-photos`, `ecommerce-product-photos`) stay routable via
 * `getUseCasePageBySlug` / `getAllUseCasePages` but are omitted here so the public index stays three stories.
 */
export function getUseCasePages() {
  const turo = getPlatformPageBySlug("turo");
  const sellOnline = getUseCasePageBySlug("sell-car-online");
  const marketplaces = getUseCasePageBySlug("marketplace-listings");
  if (!turo || !sellOnline || !marketplaces) {
    throw new Error("Missing primary marketing use-case pages (turo, sell-car-online, marketplace-listings).");
  }
  return [turo, sellOnline, marketplaces];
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
  return [
    { href: "/platforms/turo", label: "Turo hosts" },
    { href: "/use-cases/sell-car-online", label: "Sell a car online" },
    { href: "/use-cases/marketplace-listings", label: "Marketplace listings" },
  ];
}
