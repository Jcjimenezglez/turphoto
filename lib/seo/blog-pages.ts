import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { getSiteUrl } from "@/lib/site-url";
import {
  getTuroClusterInternalLinks,
  TURO_LISTING_PHOTO_ANGLE_STEPS,
  TURO_OFFICIAL_FACTS,
  TURO_OFFICIAL_RESOURCE_LINKS,
  TURO_PILLAR_BLOG_PATH,
} from "@/lib/seo/turo-photo-guide-content";
import { resolveBlogExamples } from "@/lib/seo/blog-visuals";

export const BLOG_PAGES_LAST_UPDATED = "2026-07-05";

function articleSchema(title: string, path: string) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    url: `${base}${path}`,
    author: {
      "@type": "Organization",
      name: "Shoturo",
    },
    publisher: {
      "@type": "Organization",
      name: "Shoturo",
    },
  };
}

const BLOG_PAGES: MarketingSeoPage[] = [
  {
    slug: "best-ai-car-photo-editor-for-vehicle-listings-2026",
    path: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
    kicker: "Editorial guide",
    title: "Best AI photo editor for car listings in 2026",
    description:
      "What makes an ai photo editor useful for car listings, and why real-photo editing matters more than generic image generation when trust is the goal.",
    metaTitle: "Best AI Photo Editor for Car Listings (2026) | Shoturo",
    metaDescription:
      "Best ai photo editor for car listings in 2026—from background replacement and lighting to private seller, Turo, and dealership workflows.",
    overviewTitle: "The best tool is the one that improves listing trust fastest",
    overviewBody: [
      "Vehicle listings win or lose on trust. Buyers and renters usually judge the first image before they read the price, mileage, or description, which means the photo editor matters only if it helps the listing feel cleaner and more credible.",
      "That is why the best ai photo editor for car listings is usually not the broadest creative tool. It is the one that starts from a real vehicle photo, improves the background, improves the lighting, and still keeps the actual car believable.",
      "Shoturo is built around that specific outcome for private sellers, Turo hosts, marketplaces, and dealership-style inventory teams.",
    ],
    highlightItems: [
      "Real-photo editing matters more than prompt-only generation for listings",
      "Background and lighting improvements should work together",
      "The workflow should fit private sellers and repeated inventory teams",
      "Listing trust beats creativity when the goal is conversion",
    ],
    examplesKicker: "What matters",
    examplesTitle: "Signals buyers notice first in vehicle listing photos",
    examples: [
      {
        title: "Cleaner hero image",
        description: "A better first image can change whether the listing feels premium or rushed.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Cleaner hero image for a vehicle listing",
      },
      {
        title: "More trustworthy lighting",
        description: "Balanced lighting helps buyers read paint, shape, and condition faster.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Vehicle photo with improved lighting",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/blog/best-ai-photo-editor-for-car-photos-2026",
        label: "Best AI photo editor in 2026 for car photos",
        description: "2026 buyer's guide ranked for real vehicle uploads and listing edits.",
      },
      {
        href: "/use-cases/vehicle-listing-photos",
        label: "Vehicle listing photos",
        description: "See Shoturo's direct landing page for this workflow.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Shoturo vs Autofox",
        description: "Compare Shoturo with another automotive listing platform.",
      },
      {
        href: "/pricing/private-sellers-vs-dealerships",
        label: "Pricing for private sellers and dealerships",
        description: "Match pricing to the size of your listing workflow.",
      },
    ],
    faqItems: [
      {
        question: "What makes an ai photo editor good for car listings?",
        answer:
          "It should improve real vehicle photos for trust: cleaner scene, cleaner lighting, and a believable result that still looks like the car being sold or rented.",
      },
      {
        question: "Do private sellers need the same tool as dealerships?",
        answer:
          "Not always. Dealerships may need higher-volume workflows, but both private sellers and dealerships still need listing photos that look clean and trustworthy.",
      },
    ],
    structuredData: [
      articleSchema("Best AI photo editor for car listings in 2026", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026"),
    ],
  },
  {
    slug: "shoturo-vs-spyne-private-seller-vs-dealership",
    path: "/blog/shoturo-vs-spyne-private-seller-vs-dealership",
    kicker: "Editorial guide",
    title: "Shoturo vs Spyne for private sellers and dealership workflows",
    description:
      "A practical guide to when Shoturo fits better than Spyne, especially if you want flexible real-photo editing instead of a broader dealership workflow stack.",
    metaTitle: "Shoturo vs Spyne for Private Sellers and Dealerships | Shoturo",
    metaDescription:
      "Compare Shoturo and Spyne for private sellers, Turo hosts, and dealership teams that need cleaner vehicle listing photos.",
    overviewTitle: "Shoturo and Spyne solve overlapping jobs, but not in the same way",
    overviewBody: [
      "Both Shoturo and Spyne sit close to the automotive listing photo problem, but they are not the same product shape. Spyne is often discussed as part of a wider dealer-oriented imaging and workflow stack, while Shoturo stays focused on improving real uploaded car photos with cleaner backgrounds and lighting.",
      "That difference matters when you are a private seller, a Turo host, or a smaller inventory team that wants listing-ready images without buying into a broader operational platform first.",
      "This guide complements the direct compare page by framing the decision around workflow fit, not just a feature table.",
    ],
    highlightItems: [
      "Shoturo fits pay-as-you-go listing workflows well",
      "Spyne tends to be discussed more often in dealer-style contexts",
      "Private sellers often need simplicity over platform breadth",
      "Turo and resale workflows care about believable real-photo editing",
    ],
    examplesKicker: "Workflow fit",
    examplesTitle: "Where Shoturo tends to fit best",
    examples: [
      {
        title: "One-car private listing",
        description: "A seller who wants a cleaner hero image and full gallery without extra software complexity.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Private seller workflow example",
      },
      {
        title: "Turo refresh",
        description: "A host testing multiple looks from real photos while keeping the same vehicle believable.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo workflow example",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/compare/shoturo-vs-spyne",
        label: "Shoturo vs Spyne",
        description: "See the direct compare page with feature-level framing.",
      },
      {
        href: "/pricing/private-sellers-vs-dealerships",
        label: "Pricing for private sellers and dealerships",
        description: "See how Shoturo pricing fits each workflow type.",
      },
      {
        href: "/platforms/turo",
        label: "Turo hosts",
        description: "See why Turo remains one of Shoturo's strongest use cases.",
      },
    ],
    faqItems: [
      {
        question: "Is Shoturo better for private sellers than Spyne?",
        answer:
          "Shoturo is often the simpler fit when the goal is to improve real listing photos quickly without adopting a broader dealer-style platform first.",
      },
      {
        question: "Is Spyne only for dealerships?",
        answer:
          "No, but it is often discussed in dealership and automotive retail contexts. The real decision is which workflow shape fits your listing needs best.",
      },
    ],
    structuredData: [
      articleSchema("Shoturo vs Spyne for private sellers and dealership workflows", "/blog/shoturo-vs-spyne-private-seller-vs-dealership"),
    ],
  },
  {
    slug: "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
    path: "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
    kicker: "How-to guide",
    title: "How to remove backgrounds from car photos for Turo and Marketplace listings",
    description:
      "A practical workflow for turning ordinary car photos into cleaner Turo and Marketplace listings by improving background and lighting together.",
    metaTitle: "How to Remove Backgrounds from Car Photos for Turo and Marketplace | Shoturo",
    metaDescription:
      "Learn how to remove distracting backgrounds from car photos for Turo and Marketplace listings while keeping the real vehicle believable.",
    overviewTitle: "Background removal works best when it improves the whole listing image",
    overviewBody: [
      "Turo and Marketplace photos often have the same problem: the car is usable, but the scene makes the listing feel casual, cluttered, or uneven.",
      "The best workflow is not just cutting out the vehicle. It is removing or replacing the weak background, then improving the light so the finished photo feels coherent and listing-ready.",
      "Turo's listing photos guide restricts stock photography and AI-generated or AI-altered images. Only upload edits that still accurately show your actual vehicle.",
    ],
    highlightItems: [
      "Start from a real uploaded photo",
      "Fix the scene and the lighting together",
      "Keep the vehicle believable and consistent",
      "Aim for trust, not over-stylization",
    ],
    examplesKicker: "Before and after",
    examplesTitle: "What stronger background cleanup looks like",
    examples: [
      {
        title: "Marketplace cleanup",
        description: "Remove a distracting original scene so the photo feels easier to trust at first glance.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Marketplace cleanup before and after",
      },
      {
        title: "Turo-ready hero image",
        description: "Improve scene consistency and light so a renter sees a cleaner first image in search results.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo ready background cleanup before and after",
      },
    ],
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/car-photo-background-removal",
        label: "Car background remover",
        description: "Remove or replace weak backgrounds on real vehicle listing photos.",
      },
      ...getTuroClusterInternalLinks({ includePillarFirst: true }),
    ],
    faqItems: [
      {
        question: "Should I only remove the background from a car photo?",
        answer:
          "Usually you should also improve the lighting. A clean cutout with weak light still looks unfinished, while better scene and light together feel more trustworthy in a listing.",
      },
      {
        question: "Does this workflow work for Turo and Marketplace?",
        answer:
          "Yes. Both use cases benefit from a cleaner first image that keeps the real vehicle believable while improving the presentation around it.",
      },
      {
        question: "Does Turo allow AI-edited listing photos?",
        answer:
          "Turo's public listing-photo guide restricts AI-generated and AI-altered images among other prohibited types. Review Turo's current rules before uploading edited photos.",
      },
    ],
    structuredData: [
      articleSchema("How to remove backgrounds from car photos for Turo and Marketplace listings", "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace"),
    ],
    lastUpdated: "2026-06-25",
  },
  {
    slug: "car-photo-editor-pricing-private-seller-vs-dealership",
    path: "/blog/car-photo-editor-pricing-private-seller-vs-dealership",
    kicker: "Pricing guide",
    title: "AI photo editor pricing: private seller vs dealership tools",
    description:
      "How to think about ai photo editor pricing when your needs range from one private-sale listing to repeated dealership inventory batches.",
    metaTitle: "AI Photo Editor Pricing: Private Seller vs Dealership | Shoturo",
    metaDescription:
      "AI photo editor pricing for private sellers, Turo hosts, and dealership-style inventory teams—how to match credits to listing volume.",
    overviewTitle: "The right pricing model depends on how often you edit listing photos",
    overviewBody: [
      "Private sellers, Turo hosts, and dealerships do not buy image editing the same way. The real question is not just total price. It is whether the pricing model fits the volume and flexibility the workflow needs.",
      "A private seller may only need one full listing gallery. A Turo host may need retries and refreshes over time. A dealership team may need repeated batches and broader inventory coverage.",
      "Shoturo stays centered on flexible credits for real car-photo editing, which can be easier to adopt than a subscription-heavy operational stack when your main problem is presentation quality.",
    ],
    highlightItems: [
      "Private sellers optimize for one strong listing gallery",
      "Turo hosts often need retries and seasonal refreshes",
      "Dealerships usually care more about repeated-batch workflow fit",
      "Pricing should match job size, not force the job to match the plan",
    ],
    examplesKicker: "Pricing fit",
    examplesTitle: "How pricing needs change by workflow",
    examples: [
      {
        title: "Private-sale listing",
        description: "A lighter package works when the goal is one vehicle with a full gallery and a few hero-image retries.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Private sale listing pricing fit",
      },
      {
        title: "Inventory batch",
        description: "A larger package makes more sense when you are improving repeated vehicle photos across multiple listings.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Inventory batch pricing fit",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/pricing/private-sellers-vs-dealerships",
        label: "Pricing for private sellers and dealerships",
        description: "See Shoturo's direct pricing guide for this question.",
      },
      {
        href: "/pricing",
        label: "Shoturo pricing",
        description: "Review the package page before choosing the best fit.",
      },
      {
        href: "/compare/shoturo-vs-spyne",
        label: "Shoturo vs Spyne",
        description: "Compare Shoturo with a more dealer-oriented imaging platform.",
      },
    ],
    faqItems: [
      {
        question: "Do private sellers need the same pricing model as dealerships?",
        answer:
          "Usually no. Private sellers often need only one listing gallery, while dealerships may need repeated inventory batches. The right model depends on how often you edit real listing photos.",
      },
      {
        question: "Where does Shoturo fit best?",
        answer:
          "Shoturo fits best when you want flexible credits for real car-photo editing rather than a subscription-heavy workflow stack.",
      },
    ],
    structuredData: [
      articleSchema("Car photo editor pricing: private seller vs dealership tools", "/blog/car-photo-editor-pricing-private-seller-vs-dealership"),
    ],
  },
  {
    slug: "turo-listing-photo-checklist-for-hosts",
    path: "/blog/turo-listing-photo-checklist-for-hosts",
    kicker: "Turo hosts",
    title: "Turo listing photo checklist for hosts",
    description:
      "A practical Turo listing photo checklist based on Turo's official guide: hero shot, 10+ angles, crop buffer, interior coverage, and gallery order before you upload.",
    metaTitle: "Turo Listing Photo Checklist for Hosts (Free PDF) | Shoturo",
    metaDescription:
      "Free Turo listing photo checklist: 12 official angles, hero crop buffer, interior order, and lighting tips—plus a downloadable PDF for hosts.",
    overviewTitle: "Follow Turo's official angles before you worry about editing",
    overviewBody: [
      "Turo's listing photos guide asks hosts to walk around the vehicle and capture at least 10 photos covering interior and exterior angles, with clear well-lit shots and no stock photography.",
      "This checklist mirrors that official order so you can shoot once, pick a hero image with enough crop buffer, and upload a gallery guests can scan quickly on mobile.",
      "Listing photos are different from trip documentation photos. This checklist is for the images guests see in search—not for pre-trip condition evidence.",
    ],
    highlightItems: [
      "Shoot the hero first—it drives your search thumbnail",
      "Step back five paces: Turo crops ~20% on upload",
      "Cover all 12 suggested angles when possible",
      "Use morning or evening light when you can",
    ],
    examplesKicker: "Before and after",
    examplesTitle: "Presentation cleanup on real photos",
    examples: [
      {
        title: "Hero readability",
        description: "Same real car—a cleaner scene and stronger light help the thumbnail read at phone size.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero photo before and after presentation cleanup",
      },
      {
        title: "Exterior angle reference",
        description: "Front three-quarter angle from Turo's suggested shot list.",
        afterImage: "/photo-guide/front_3_4.png",
        alt: "Turo front three-quarter angle example",
      },
    ],
    stepsTitle: "Official Turo listing photo angles",
    stepsDescription: "Walk around the vehicle in this order. Images match Turo's public photo guide.",
    stepItems: TURO_LISTING_PHOTO_ANGLE_STEPS,
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    factsTitle: "Quick rules from Turo's guides",
    facts: TURO_OFFICIAL_FACTS,
    internalLinksTitle: "Related guides",
    internalLinks: getTuroClusterInternalLinks({ includePillarFirst: true }),
    faqItems: [
      {
        question: "Where is the Turo listing photo checklist?",
        answer:
          "This page is the full checklist. You can also download the free PDF from the banner below or follow the complete Turo photo guide for every official angle with reference images.",
      },
      {
        question: "How many photos should a Turo listing include?",
        answer:
          "Turo requires at least one listing photo but recommends at least 10 covering interior and exterior angles. You can add up to 20 photos per listing.",
      },
      {
        question: "What is the Turo photo size or crop rule?",
        answer:
          "Turo crops roughly 20% off uploaded listing images. Take five steps back so bumpers, wheels, and roof edges stay visible in search thumbnails.",
      },
      {
        question: "Should I edit photos before uploading to Turo?",
        answer:
          "Many hosts improve backgrounds and lighting on real photos, but Turo's guide prohibits stock photography and AI-generated or AI-altered listing images. Review Turo's current rules and only upload photos that accurately show your vehicle.",
      },
      {
        question: "What is the fastest way to refresh a Turo gallery?",
        answer:
          "Start from your best real photos, confirm the hero has crop buffer, then improve scene and lighting consistency across angles instead of reshooting when the car has not changed.",
      },
    ],
    structuredData: [
      articleSchema("12-point Turo listing photo checklist for hosts", "/blog/turo-listing-photo-checklist-for-hosts"),
    ],
    lastUpdated: "2026-06-26",
  },
  {
    slug: "turo-listing-photos-click-through-and-bookings",
    path: "/blog/turo-listing-photos-click-through-and-bookings",
    kicker: "Turo hosts",
    title: "Turo listing photos: click-through, search ranking, and bookings",
    description:
      "How Turo search thumbnails, photo quantity, and gallery consistency affect listing opens—and why bookings still depend on price, reviews, and availability.",
    metaTitle: "Turo Listing Photos: Click-Through and Bookings | Shoturo",
    metaDescription:
      "Turo hosts: why hero thumbnails and 10+ good photos can support search visibility and listing opens—and what still drives bookings after the click.",
    overviewTitle: "Turo's algorithm starts with whether guests open your listing",
    overviewBody: [
      "Turo's public blog on search ranking lists better and more photos as one lever hosts control: blurry, low-resolution, or bad-light photos can hurt both search appeal and guest confidence.",
      "Most guests decide whether to open a listing from the thumbnail and first image. If the hero is dark, cluttered, or cropped tight, you can lose clicks even when price and reviews are strong.",
      "Click-through is not a guarantee of bookings, but you need qualified opens for your calendar, delivery options, and trip history to matter.",
    ],
    highlightItems: [
      "Hero thumbnail readability at phone size",
      "10+ photos covering interior and exterior",
      "Consistent light across the gallery",
      "Real vehicle presentation—not stock or synthetic renders",
    ],
    examplesKicker: "Visual clarity",
    examplesTitle: "What guests scan first in Turo search",
    examples: [
      {
        title: "Search results legibility",
        description: "A cleaner hero image can change whether someone opens your listing at all.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo listing thumbnail clarity before and after",
      },
      {
        title: "Gallery coherence",
        description: "Consistent light and scene language makes a multi-angle set feel intentional.",
        afterImage: "/gallery/ju_front_3_4-e43a1093-01cb-4a52-91a9-8829d055da07.png",
        alt: "Coherent Turo exterior gallery example",
      },
    ],
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    internalLinksTitle: "Related guides",
    internalLinks: getTuroClusterInternalLinks({ includePillarFirst: true }),
    faqItems: [
      {
        question: "Do better Turo photos increase bookings?",
        answer:
          "Better photos can increase listing opens and support search ranking signals Turo discusses publicly. Bookings still depend on price, availability, reviews, delivery, and vehicle fit.",
      },
      {
        question: "What should I optimize first: hero or gallery?",
        answer:
          "Start with the hero because it drives the first click. Turo crops uploads by about 20%, so confirm the full car is visible at thumbnail size before polishing secondary angles.",
      },
      {
        question: "Can I refresh photos without a reshoot?",
        answer:
          "Often yes when the vehicle is unchanged. Improve background and lighting on real photos while keeping the same car believable across angles.",
      },
    ],
    structuredData: [
      articleSchema(
        "Turo listing photos: click-through, search ranking, and bookings",
        "/blog/turo-listing-photos-click-through-and-bookings"
      ),
    ],
    lastUpdated: "2026-06-25",
  },
  {
    slug: "turo-listing-photo-mistakes-that-cost-clicks",
    path: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
    kicker: "Turo hosts",
    title: "Turo listing photo mistakes that cost clicks (from Turo's own rules)",
    description:
      "Common Turo listing photo mistakes hosts fix first: tight crop, blur, inconsistent galleries, stock images, and ignoring Turo's official angle list.",
    metaTitle: "Turo Listing Photo Mistakes That Cost Clicks | Shoturo",
    metaDescription:
      "Turo photo mistakes that hurt clicks: cropped heroes, bad light, blurry interiors, mismatched galleries, and prohibited stock or AI-altered images.",
    overviewTitle: "These mistakes show up at thumbnail size before anyone reads your price",
    overviewBody: [
      "Turo's listing photos guide is explicit about prohibited images: stock photography, AI-generated and AI-altered photos, text overlays, and misleading content can get a listing restricted.",
      "Guests also skip listings with blurry photos, extreme zoom, or bad lighting—issues Turo's search-ranking article calls out directly.",
      "Most fixes are capture and order problems: step back for crop buffer, shoot 10+ angles, match lighting across the set, then improve presentation on the real photos you already have.",
    ],
    highlightItems: [
      "Hero cropped because you stood too close",
      "Midday harsh shadows on wheels and body lines",
      "One pro angle mixed with old phone shots",
      "Using stock or synthetic images instead of your car",
    ],
    examplesKicker: "Before and after",
    examplesTitle: "Fixes hosts make without changing the vehicle",
    examples: [
      {
        title: "Busy driveway hero",
        description: "Replace a distracting scene so the vehicle reads first in search.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Busy driveway Turo hero cleanup",
      },
      {
        title: "Angle reference",
        description: "Driver-side profile from Turo's suggested exterior set.",
        afterImage: "/photo-guide/driverside.png",
        alt: "Turo driver side angle example",
      },
    ],
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    internalLinksTitle: "Related guides",
    internalLinks: getTuroClusterInternalLinks({ includePillarFirst: true }),
    faqItems: [
      {
        question: "What is the most common Turo photo mistake?",
        answer:
          "A weak hero image: dark, cluttered, blurry, or cropped so tight that guests cannot read the car at thumbnail size. Fix the hero and crop buffer before editing secondary angles.",
      },
      {
        question: "Should every angle look like a different season?",
        answer:
          "Usually no. Inconsistent lighting and mismatched scenes make a gallery feel accidental. Aim for coherent light across exterior shots when possible.",
      },
      {
        question: "Can I use AI to fix Turo listing photos?",
        answer:
          "Turo's public guide restricts AI-generated and AI-altered listing images. Review Turo's current rules before uploading edited photos and ensure they accurately show your actual vehicle.",
      },
    ],
    structuredData: [
      articleSchema(
        "Turo listing photo mistakes that cost clicks (from Turo's own rules)",
        "/blog/turo-listing-photo-mistakes-that-cost-clicks"
      ),
    ],
    lastUpdated: "2026-06-25",
  },
  {
    slug: "turo-listing-photos-complete-guide-2026",
    path: TURO_PILLAR_BLOG_PATH,
    kicker: "Turo hosts",
    title: "Turo photo guide for hosts (2026)",
    description:
      "The full Turo photo guide: official 12 angles, crop-safe hero shots, 10+ gallery coverage, lighting and photography tips, pro shoots vs DIY, and when to refresh real listing photos.",
    metaTitle: "Turo Photo Guide for Hosts: 12 Angles + Crop (2026) | Shoturo",
    metaDescription:
      "Turo photo guide for hosts: official 12 angles, 20% crop rule, 10+ photos, photography tips, pro program vs DIY, and when to refresh real listing photos on uploads you already have.",
    overviewTitle: "What is the Turo photo guide—and where does Shoturo fit?",
    overviewBody: [
      "The Turo photo guide is Turo's public listing-photos Help Center article: walk around your vehicle, capture at least 10 clear interior and exterior photos, step back because uploads are cropped by about 20%, and avoid stock or AI-generated images.",
      "Turo's photography page adds six practical tips—background, framing, angle, light, interior coverage, and no stock photos—while their photographers program offers a pro shoot option in many US markets.",
      "Whether you searched for a Turo picture guide, Turo photos workflow, or Turo photography tips, the job is the same: make guests trust the real car at thumbnail size, then prove condition across a complete gallery. Below we mirror Turo's structure with upload steps, capture tips, prohibited types, and all 12 official angles with reference frames.",
      "After capture, many hosts refresh weak driveways, flat light, or inconsistent galleries on the same real vehicle—only if Turo's current rules allow the edited output you upload.",
    ],
    highlightItems: [
      "12 official angles with reference images",
      "Hero crop buffer before anything else",
      "Listing photos vs trip documentation",
      "Pro photography program vs DIY refresh",
    ],
    examplesKicker: "Real photo presentation",
    examplesTitle: "What hosts improve after capture",
    examples: [
      {
        title: "Driveway hero cleanup",
        description: "Same vehicle—cleaner scene and light for the search thumbnail.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero before and after presentation cleanup",
      },
      {
        title: "Front three-quarter angle",
        description: "Reference frame from Turo's exterior walk-around set.",
        afterImage: "/photo-guide/front_3_4.png",
        alt: "Turo front three-quarter angle reference",
      },
      {
        title: "Rear three-quarter angle",
        description: "Pairs with the front quarter for a coherent exterior gallery.",
        afterImage: "/photo-guide/rear_3_4.png",
        alt: "Turo rear three-quarter angle reference",
      },
    ],
    stepsTitle: "Turo's suggested listing photo angles",
    stepsDescription: "Official order from Turo's listing photos guide. Shoot with crop buffer on every exterior frame.",
    stepItems: TURO_LISTING_PHOTO_ANGLE_STEPS,
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    factsTitle: "Rules hosts cite most often",
    facts: TURO_OFFICIAL_FACTS,
    internalLinksTitle: "Cluster guides",
    internalLinks: getTuroClusterInternalLinks({ includeCompareAlternatives: true }),
    faqItems: [
      {
        question: "What is the official Turo listing photos guide?",
        answer:
          "Turo publishes a listing photos guide on help.turo.com with required angles, crop behavior, and prohibited image types. This page summarizes that workflow for hosts with reference images; always confirm the latest rules on Turo's Help Center before uploading.",
      },
      {
        question: "Is there a Turo picture guide for hosts?",
        answer:
          "Yes—hosts often search for a Turo picture guide when they mean the same listing-photos workflow: at least 10 clear interior and exterior shots, crop buffer on exteriors, and no stock or misleading images. This page is the full picture guide with all 12 official angles and reference frames.",
      },
      {
        question: "How many Turo photos should a listing have?",
        answer:
          "At least 10 covering interior and exterior angles. Turo's search-ranking blog notes you can add up to 20 listing photos and that more good photos can help visibility.",
      },
      {
        question: "What are Turo photography tips for hosts shooting DIY?",
        answer:
          "Turo's photography page recommends a clean background, proper framing with crop buffer, consistent angles, good natural light, full interior coverage, and no stock photos. Shoot exteriors in one session when possible so the gallery feels coherent.",
      },
      {
        question: "What is the Turo photo crop rule?",
        answer:
          "Turo crops roughly 20% off uploaded listing images. Take five steps back so the full car—including bumpers and wheels—stays visible in search.",
      },
      {
        question: "Does Turo offer free professional photography?",
        answer:
          "Turo offers a professional photography program in many markets. Listings with verified pro photos can receive more trip requests on average according to Turo's public blog.",
      },
      {
        question: "Are AI-edited photos allowed on Turo listings?",
        answer:
          "Turo's listing photos guide says listings may be restricted for AI-generated and AI-altered images. Review Turo's current rules before uploading any edited photo.",
      },
      {
        question: "What is the difference between listing photos and trip photos?",
        answer:
          "Listing photos sell the vehicle in search. Trip photos document condition for protection-plan claims—they follow different Help Center guidance.",
      },
    ],
    structuredData: [
      articleSchema("Complete Turo listing photos guide for hosts (2026)", TURO_PILLAR_BLOG_PATH),
    ],
    lastUpdated: "2026-07-05",
  },
  {
    slug: "turo-listing-photo-size-and-crop-safe-zone",
    path: "/blog/turo-listing-photo-size-and-crop-safe-zone",
    kicker: "Turo hosts",
    title: "Turo listing photo size and crop safe zone explained",
    description:
      "Turo photo size is really a crop problem: ~20% upload crop, safe-zone framing, five-steps-back rule, and a phone thumbnail test so your hero survives search.",
    metaTitle: "Turo Photo Size & Crop Safe Zone (20% Rule) | Shoturo",
    metaDescription:
      "Turo photo size guide: 20% upload crop, five-steps-back rule, crop safe zone diagram, image dimension tips, and a phone thumbnail test for hosts.",
    overviewTitle: "Turo photo size is really a crop problem—not pixel dimensions",
    overviewBody: [
      "Hosts searching for Turo photo size usually mean one thing: why does my car look cut off in search? Turo's Help Center says uploaded listing images are cropped by about 20% and recommends taking five steps back before every shot.",
      "Turo's photography page shows a safe zone inside the frame—everything near the edges can disappear after upload. That is why bumpers, wheels, and roof lines get clipped when you stand too close.",
      "Exact pixel dimensions matter less than composition. Landscape orientation, empty margin around the car, and the same distance on every exterior angle beat exporting at maximum resolution with a tight crop.",
      "Fix the hero first. Secondary angles matter, but guests decide whether to open your listing from the cropped thumbnail.",
    ],
    highlightItems: [
      "~20% crop on upload (Turo Help Center)",
      "Crop safe zone diagram for hero framing",
      "Five steps back before each exterior shot",
      "Phone thumbnail test before publishing",
    ],
    examplesKicker: "Framing reference",
    examplesTitle: "Hero vs tight crop",
    examples: [
      {
        title: "Crop buffer on hero",
        description: "Extra space around the car survives Turo's upload crop better than a tight frame.",
        afterImage: "/photo-guide/front.png",
        alt: "Turo hero framing with crop buffer",
      },
      {
        title: "Presentation after capture",
        description: "Once framing is correct, improve light and scene on the real photo.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero after presentation cleanup",
      },
    ],
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    internalLinksTitle: "Related guides",
    internalLinks: getTuroClusterInternalLinks({ includePillarFirst: true }),
    faqItems: [
      {
        question: "What size should Turo listing photos be?",
        answer:
          "Turo's public guides focus on framing and clarity rather than exact pixel dimensions. The critical rule is leaving crop buffer—about 20% of the frame can be removed on upload. Landscape orientation with the full car inside the safe zone matters more than megapixels.",
      },
      {
        question: "What are Turo image dimensions hosts should use?",
        answer:
          "Turo does not publish a single required width or height. Hosts who search for Turo image dimensions are usually trying to fix clipped heroes—solve that with the five-steps-back rule and safe-zone framing, then export at your phone's native resolution.",
      },
      {
        question: "How much does Turo crop listing photos?",
        answer:
          "Turo's Help Center states uploaded listing images are cropped by about 20% from the edges. Keep bumpers, wheels, and roof lines inside the interior safe zone—not flush against the frame.",
      },
      {
        question: "What is the Turo crop safe zone?",
        answer:
          "The crop safe zone is the interior area of your frame where the full car should sit with breathing room on all sides. Turo's photography tips illustrate this—details near the edges are the first to disappear in search thumbnails.",
      },
      {
        question: "How do I test my hero before uploading?",
        answer:
          "Open your listing thumbnail on your phone at the size guests see in search. If bumpers, wheels, or roof edges feel tight, reshoot with more distance before editing.",
      },
      {
        question: "Can editing fix a Turo photo that was cropped too tight?",
        answer:
          "Presentation tools can improve background and light on a real photo—they cannot recover bumpers you never captured. Reshoot with crop buffer before spending credits on edits.",
      },
    ],
    structuredData: [
      articleSchema(
        "Turo listing photo size and crop safe zone explained",
        "/blog/turo-listing-photo-size-and-crop-safe-zone"
      ),
    ],
    lastUpdated: "2026-07-05",
  },
  {
    slug: "turo-photos-more-bookings-less-editing",
    path: "/blog/turo-photos-more-bookings-less-editing",
    kicker: "Turo hosts",
    title: "Best photos for Turo bookings: capture first, edit second",
    description:
      "What Turo says about photos, search ranking, and bookings—and a practical order of operations for hosts who wonder if editing alone is enough.",
    metaTitle: "Best Photos for Turo Bookings: Host Capture Guide | Shoturo",
    metaDescription:
      "Best photos for Turo bookings: fix the hero thumbnail first, shoot 10+ angles, then improve presentation on real photos when capture is already solid.",
    overviewTitle: "Best photos for Turo bookings: hero, gallery, then trust",
    overviewBody: [
      "The best photos for Turo bookings start with the hero: guests decide whether to open your listing from the cropped search thumbnail, so readability at phone size comes first.",
      "Second, the gallery must prove the real car—Turo recommends at least 10 clear interior and exterior angles with consistent light so the set feels intentional, not rushed.",
      "Third, trust: blurry, dark, or mismatched photos can hurt confidence even when price and reviews are strong. Presentation cleanup on real uploads can help only after capture and framing are solid—and only if Turo's current rules allow the edited output.",
    ],
    highlightItems: [
      "Fix hero thumbnail readability first",
      "Shoot 10+ angles before buying software",
      "Check Turo pro photography availability",
      "Match light across the gallery set",
    ],
    examplesKicker: "Gallery workflow",
    examplesTitle: "Capture order hosts follow",
    examples: [
      {
        title: "Hero drives the open",
        description: "Improve the first image guests see in Turo search results.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero for listing opens",
      },
      {
        title: "Dashboard close-up",
        description: "Dashboard angle from Turo's official shot list.",
        afterImage: "/photo-guide/dashboardcloseup.png",
        alt: "Turo dashboard close-up angle",
      },
      {
        title: "Front seats",
        description: "Front seat coverage guests expect in a complete gallery.",
        afterImage: "/photo-guide/frontseats.png",
        alt: "Turo front seats angle",
      },
    ],
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
    internalLinksTitle: "Related guides",
    internalLinks: getTuroClusterInternalLinks({ includePillarFirst: true }),
    faqItems: [
      {
        question: "Do photos alone guarantee more Turo bookings?",
        answer:
          "No. Photos influence opens and can support search ranking, but bookings still depend on price, location, availability, reviews, and vehicle fit.",
      },
      {
        question: "Should I edit before fixing capture?",
        answer:
          "Usually no. Confirm crop buffer, angle coverage, and basic light before spending time on background or lighting edits.",
      },
    ],
    structuredData: [
      articleSchema(
        "Turo photos for more bookings: capture first, edit second",
        "/blog/turo-photos-more-bookings-less-editing"
      ),
    ],
    lastUpdated: "2026-06-26",
  },
  {
    slug: "autofox-alternative-for-turo-hosts",
    path: "/blog/autofox-alternative-for-turo-hosts",
    kicker: "Turo hosts",
    title: "What is the best Autofox alternative for Turo hosts?",
    description:
      "The best Autofox alternative for most Turo hosts is not another dealer merchandising stack—it is pay-as-you-go editing on real photos you already captured. Here is how to compare Autofox, Shoturo, MotorCut, and PhotoRoom for one-car workflows.",
    metaTitle: "Best Autofox Alternative for Turo Hosts (2026) | Shoturo",
    metaDescription:
      "Best Autofox alternative for Turo listing photos—and alternatives to Autofox for hosts with one or two cars. Compare pay-as-you-go real-photo editing vs dealer merchandising stacks.",
    overviewTitle: "What is the best Autofox alternative for Turo hosts?",
    overviewBody: [
      "If you searched for an Autofox alternative or alternatives to Autofox, you are usually comparing dealer inventory merchandising against tools built for one listing refresh at a time. Autofox is commonly positioned for automotive retail pipelines—batch uploads, studio output, and recurring inventory volume.",
      "Most Turo hosts need the opposite: improve background and light on real photos of one or two vehicles, keep the same car believable across angles, and pay only when updating a gallery—not on a rooftop contract.",
      "The best Autofox alternative for that job is usually a listing-focused editor with pay-as-you-go credits (Shoturo fits here). Dealer stacks including Autofox still make sense when you process whole inventories weekly—compare workflows below before you commit.",
    ],
    highlightItems: [
      "Ranked alternatives for one-car vs dealer volume",
      "Real upload as ground truth—not synthetic renders",
      "Capture and crop rules before you buy software",
      "Full Shoturo vs Autofox compare table",
    ],
    examplesKicker: "Real photo presentation",
    examplesTitle: "What hosts improve after comparing Autofox alternatives",
    examples: [
      {
        title: "Flat driveway hero → cleaner scene",
        description: "Same real vehicle—presentation cleanup on the photo you already use in Turo search.",
        beforeImage: "/blog/shared/turo-hero-flat-light.png",
        afterImage: "/blog/shared/turo-hero-golden-hour.png",
        alt: "Autofox alternative example: Turo hero before and after presentation cleanup",
      },
      {
        title: "One-car gallery refresh",
        description: "Host-scale editing without a dealer merchandising contract.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo host single vehicle listing photo refresh",
      },
      {
        title: "Front three-quarter reference",
        description: "Turo's walk-around set—edit presentation only after capture and crop buffer are solid.",
        afterImage: "/photo-guide/front_3_4.png",
        alt: "Turo front three-quarter angle reference",
      },
    ],
    internalLinksTitle: "Compare and related guides",
    internalLinks: [
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Shoturo vs Autofox compare page",
        description: "Full feature table, pricing snapshot, and FAQ for automotive listing workflows.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "Shoturo vs MotorCut",
        description: "Another automotive editor hosts shortlist alongside Autofox.",
      },
      {
        href: "/blog/best-ai-photo-editing-software-for-turo-hosts-2026",
        label: "Best AI photo editing software for Turo hosts",
        description: "Broader 2026 roundup when you are comparing more than two tools.",
      },
      ...getTuroClusterInternalLinks({
        includePillarFirst: true,
        excludeHrefs: ["/blog/best-ai-photo-editing-software-for-turo-hosts-2026"],
      }),
    ],
    faqItems: [
      {
        question: "What are the best alternatives to Autofox for car listings?",
        answer:
          "For Turo hosts with one or a few vehicles, compare pay-as-you-go editors that start from real uploads (Shoturo, MotorCut) against dealer merchandising stacks (Autofox, Spyne, Car Studio AI). General cutout apps like PhotoRoom work for fast backgrounds but are weaker on automotive lighting consistency. Match the tool to your monthly vehicle count—not brand recognition alone.",
      },
      {
        question: "What is the best Autofox alternative for Turo hosts?",
        answer:
          "Shoturo is built for Turo hosts who want flexible credits on real listing photos rather than a dealer inventory contract. Autofox remains a fit when you need rooftop-scale merchandising automation. Read the Shoturo vs Autofox compare page and trial presentation cleanup on your existing hero before switching.",
      },
      {
        question: "Is Autofox worth it for one Turo listing?",
        answer:
          "Autofox is often packaged for dealer inventory volume. If you host one or two cars on Turo, compare whether you need a merchandising platform or roughly $10 in one-time credits to refresh a 10-photo gallery on photos you already took. Verify Autofox's current pricing on their site for your volume.",
      },
      {
        question: "How much does an Autofox alternative cost for a Turo gallery?",
        answer:
          "Shoturo's 25-credit pack ($24.99, about $1.00 per finished edit) covers a typical 10-photo Turo gallery for roughly $10 one-time with no subscription. Dealer platforms usually price around inventory contracts—compare against how many vehicles you actually list per month.",
      },
      {
        question: "Can I use AI-edited photos on Turo after switching from Autofox?",
        answer:
          "Turo restricts stock photography and AI-generated or AI-altered listing images in ways that change the vehicle. Presentation cleanup on your real upload is a different job than synthetic car generation. Confirm Turo's current listing photos rules on help.turo.com before you publish edited output.",
      },
    ],
    structuredData: [
      articleSchema(
        "What is the best Autofox alternative for Turo hosts?",
        "/blog/autofox-alternative-for-turo-hosts"
      ),
    ],
    lastUpdated: "2026-07-05",
  },
  {
    slug: "alternative-to-motorcut-for-car-listings",
    path: "/blog/alternative-to-motorcut-for-car-listings",
    kicker: "Car sellers",
    title: "What is the best alternative to MotorCut for car listings?",
    description:
      "The best MotorCut alternative for most private sellers and Turo hosts is pay-as-you-go editing on real photos—not another subscription you barely use. Compare MotorCut, Shoturo, CarBG, and PhotoRoom for one-car workflows.",
    metaTitle: "Best Alternative to MotorCut for Car Listings (2026) | Shoturo",
    metaDescription:
      "Alternative to MotorCut for car listing photos—and alternatives to MotorCut for Turo hosts and private sellers. Compare pay-as-you-go real-photo editing vs automotive listing tools.",
    overviewTitle: "What is the best alternative to MotorCut for car listings?",
    overviewBody: [
      "If you searched for an alternative to MotorCut or alternatives to MotorCut, you want automotive background cleanup without overbuying software for one gallery refresh. MotorCut is commonly discussed for listing imagery—background replacement and cleanup on vehicle photos.",
      "Private sellers, Turo hosts, and small lots usually need the opposite of rooftop inventory automation: improve background and light on real photos of one or two vehicles, keep the same car believable across angles, and pay only when updating a listing.",
      "The best MotorCut alternative for that job is usually a listing-focused editor with pay-as-you-go credits (Shoturo fits here). MotorCut and similar automotive tools still make sense when you refresh many vehicles on a recurring schedule—compare workflows below before you commit.",
    ],
    highlightItems: [
      "Ranked alternatives for one-car vs high-volume sellers",
      "Real upload as ground truth—not synthetic renders",
      "Capture and crop rules before you buy software",
      "Full Shoturo vs MotorCut compare table",
    ],
    examplesKicker: "Real photo presentation",
    examplesTitle: "What sellers improve after comparing MotorCut alternatives",
    examples: [
      {
        title: "Driveway hero → cleaner scene",
        description: "Same real vehicle—presentation cleanup on the photo you already use in search.",
        beforeImage: "/blog/shared/turo-hero-flat-light.png",
        afterImage: "/blog/shared/turo-hero-golden-hour.png",
        alt: "MotorCut alternative example: listing hero before and after presentation cleanup",
      },
      {
        title: "One-car gallery refresh",
        description: "Host-scale editing without a standing automotive subscription.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Single vehicle listing photo refresh",
      },
      {
        title: "Front three-quarter reference",
        description: "Edit presentation only after capture and crop buffer are solid.",
        afterImage: "/photo-guide/front_3_4.png",
        alt: "Front three-quarter angle reference for listing galleries",
      },
    ],
    internalLinksTitle: "Compare and related guides",
    internalLinks: [
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "Shoturo vs MotorCut compare page",
        description: "Full feature table, pricing snapshot, and FAQ for automotive listing workflows.",
      },
      {
        href: "/compare/shoturo-vs-carbg",
        label: "Shoturo vs CarBG",
        description: "Another automotive background tool sellers shortlist alongside MotorCut.",
      },
      {
        href: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
        label: "Best AI photo editor for car listings",
        description: "Broader 2026 roundup when you are comparing more than two tools.",
      },
      ...getTuroClusterInternalLinks({
        includePillarFirst: true,
        excludeHrefs: ["/blog/best-ai-car-photo-editor-for-vehicle-listings-2026"],
      }),
    ],
    faqItems: [
      {
        question: "What are the best alternatives to MotorCut for car listings?",
        answer:
          "For Turo hosts and private sellers with one or a few vehicles, compare pay-as-you-go editors that start from real uploads (Shoturo, CarBG) against subscription-style automotive tools (MotorCut). General cutout apps like PhotoRoom work for fast backgrounds but are weaker on automotive lighting consistency across a gallery.",
      },
      {
        question: "What is the best MotorCut alternative for private sellers?",
        answer:
          "Shoturo is built for sellers who want flexible credits on real listing photos rather than a recurring automotive package. MotorCut remains a fit when you refresh many vehicles monthly. Read the Shoturo vs MotorCut compare page and trial presentation cleanup on your existing hero before switching.",
      },
      {
        question: "Is MotorCut worth it for one Turo listing?",
        answer:
          "MotorCut targets people who edit car photos regularly. If you host one or two cars on Turo, compare whether you need a subscription or roughly $10 in one-time credits to refresh a 10-photo gallery on photos you already took. Verify MotorCut's current pricing for your volume.",
      },
      {
        question: "How much does a MotorCut alternative cost for a 10-photo gallery?",
        answer:
          "Shoturo's 25-credit pack ($24.99, about $1.00 per finished edit) covers a typical 10-photo listing for roughly $10 one-time with no subscription. Automotive packages usually price around how often you edit—compare against your actual monthly vehicle count.",
      },
      {
        question: "MotorCut vs Shoturo: which keeps the real car believable?",
        answer:
          "Both target automotive listing imagery, but output style and pricing differ. Trial each on your real hero at phone thumbnail size—guests and buyers judge trust from the same vehicle they will pick up, not a polished synthetic render.",
      },
      {
        question: "Can I use AI-edited photos on Turo after switching from MotorCut?",
        answer:
          "Turo restricts stock photography and AI-generated or AI-altered listing images that misrepresent the vehicle. Presentation cleanup on your real upload is a different job than synthetic car generation. Confirm Turo's current listing photos rules on help.turo.com before you publish edited output.",
      },
    ],
    structuredData: [
      articleSchema(
        "What is the best alternative to MotorCut for car listings?",
        "/blog/alternative-to-motorcut-for-car-listings"
      ),
    ],
    lastUpdated: "2026-07-05",
  },
  {
    slug: "spyne-and-car-studio-alternatives-for-sellers",
    path: "/blog/spyne-and-car-studio-alternatives-for-sellers",
    kicker: "Car sellers",
    title: "What are the best Spyne and Car Studio AI alternatives for sellers?",
    description:
      "Alternatives to Car Studio AI and Spyne for private sellers and Turo hosts: pay-as-you-go editing on real photos when dealer merchandising stacks are more than you need.",
    metaTitle: "Spyne & Car Studio AI Alternatives for Sellers (2026) | Shoturo",
    metaDescription:
      "Alternatives to Car Studio AI and Spyne for private sellers and Turo hosts. Compare pay-as-you-go real-photo editing vs dealer automotive imaging platforms.",
    overviewTitle: "What are the best alternatives to Car Studio AI and Spyne?",
    overviewBody: [
      "If you searched for alternatives to Car Studio AI, Spyne alternatives, or the best alternative to Spyne for automotive photography, you are usually comparing dealer merchandising platforms against tools built for one listing refresh at a time.",
      "Spyne and Car Studio AI are commonly positioned for automotive retail: inventory pipelines, studio-style output, DMS integrations, and recurring listing volume at rooftop scale.",
      "Most private sellers and Turo hosts need something lighter: improve background and light on real photos of one or a few vehicles, keep the same car believable across angles, and pay only when updating a gallery—not on a custom dealer contract.",
    ],
    highlightItems: [
      "Ranked alternatives for seller vs dealer volume",
      "Real upload as ground truth—not synthetic studio renders",
      "Pay-as-you-go credits for one-car galleries",
      "Links to Shoturo vs Spyne and Car Studio AI compare pages",
    ],
    examplesKicker: "Real photo presentation",
    examplesTitle: "What sellers improve after comparing Spyne alternatives",
    examples: [
      {
        title: "Lot photo → listing-ready scene",
        description: "Same real vehicle—cleaner background and light without a dealer imaging contract.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Spyne alternative example: car listing before and after presentation cleanup",
      },
      {
        title: "Private seller workflow",
        description: "Flexible credits for one Marketplace or Turo gallery—not rooftop automation.",
        beforeImage: "/blog/shared/turo-hero-flat-light.png",
        afterImage: "/blog/shared/turo-hero-golden-hour.png",
        alt: "Private seller listing photo refresh",
      },
      {
        title: "Front three-quarter reference",
        description: "Multi-angle consistency matters more than a single studio hero.",
        afterImage: "/photo-guide/front_3_4.png",
        alt: "Front three-quarter angle for listing galleries",
      },
    ],
    internalLinksTitle: "Compare and related guides",
    internalLinks: [
      {
        href: "/compare/shoturo-vs-spyne",
        label: "Shoturo vs Spyne compare page",
        description: "Full feature table, pricing snapshot, and FAQ for dealer vs seller workflows.",
      },
      {
        href: "/compare/shoturo-vs-car-studio-ai",
        label: "Shoturo vs Car Studio AI",
        description: "Another dealer-oriented platform sellers evaluate alongside Spyne.",
      },
      {
        href: "/blog/autofox-alternative-for-turo-hosts",
        label: "Autofox alternative for Turo hosts",
        description: "Related dealer-stack comparison for host-scale workflows.",
      },
      {
        href: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
        label: "Best AI photo editor for car listings",
        description: "Broader 2026 roundup when you are comparing more than two tools.",
      },
    ],
    faqItems: [
      {
        question: "What are the best alternatives to Car Studio AI for sellers?",
        answer:
          "For private sellers and Turo hosts with one or a few vehicles, compare pay-as-you-go editors on real uploads (Shoturo) against dealer platforms (Car Studio AI, Spyne, Autofox). Match the tool to your monthly vehicle count—not the brand your local dealer uses.",
      },
      {
        question: "What is the best alternative to Spyne for automotive photography?",
        answer:
          "Spyne fits dealer inventory merchandising at scale. If you sell one car or host on Turo, Shoturo's pay-as-you-go credits on real photos often fit better than a custom Spyne plan. Trial presentation cleanup on your hero before signing a platform contract.",
      },
      {
        question: "What are the best Spyne alternatives for automotive product photography?",
        answer:
          "Hosts and private sellers shortlist Shoturo, MotorCut, and CarBG for real-upload listing galleries; dealers shortlist Spyne, Car Studio AI, and Autofox for inventory automation. The split is volume and contract shape—not which logo looks more enterprise.",
      },
      {
        question: "Is Spyne worth it for one car listing?",
        answer:
          "Spyne is often packaged for dealer inventory volume. If you list one vehicle on Turo or Marketplace, compare whether you need a merchandising platform or roughly $10 in one-time credits to refresh a 10-photo gallery. Verify Spyne's current pricing for your volume.",
      },
      {
        question: "How does Shoturo compare to Car Studio AI?",
        answer:
          "Car Studio AI targets automotive studio-style imagery and dealer workflows. Shoturo focuses on real uploads with background and lighting cleanup for sellers who already have phone or lot photos. See the Shoturo vs Car Studio AI compare page for the full table.",
      },
      {
        question: "Do I need a dealer platform to sell one car online?",
        answer:
          "Usually no. Capture solid angles with crop buffer first, then improve presentation on real photos if the scene or light is weak. Dealer platforms make sense when you process dozens of units per week on a recurring pipeline.",
      },
    ],
    structuredData: [
      articleSchema(
        "What are the best Spyne and Car Studio AI alternatives for sellers?",
        "/blog/spyne-and-car-studio-alternatives-for-sellers"
      ),
    ],
    lastUpdated: "2026-07-05",
  },
  {
    slug: "best-ai-photo-editing-software-for-turo-hosts-2026",
    path: "/blog/best-ai-photo-editing-software-for-turo-hosts-2026",
    kicker: "Turo hosts",
    title: "Best AI photo editing software for Turo hosts (2026)",
    description:
      "Compare AI photo editing software for Turo hosts: real uploads, pay-as-you-go pricing, background cleanup, lighting, and Turo policy compliance—not dealer inventory stacks.",
    metaTitle: "Best AI Photo Editing Software for Turo Hosts (2026) | Shoturo",
    metaDescription:
      "Best AI photo editing software for Turo hosts: compare Shoturo, PhotoRoom, MotorCut, Autofox, Spyne, and more for real listing photos, credits, and Turo rules.",
    overviewTitle: "The best Turo photo editor starts from your real car—not a synthetic render",
    overviewBody: [
      "If you searched for the best AI photo editing software for Turo hosts to enhance car listing photos, the real question is workflow fit: one or two vehicles, real uploads, Turo's rules on edited images, and whether you need pay-as-you-go credits or a dealer merchandising stack.",
      "Most hosts do not need enterprise inventory automation. They need a hero that reads in search, a coherent 10+ angle gallery, and presentation cleanup—cleaner background and light on photos they already took.",
      "This guide compares the tools hosts actually evaluate in 2026, with Turo-specific criteria: crop-safe heroes, listing trust, pricing shape for side hustles, and links to deeper compare pages when you are down to two finalists.",
    ],
    highlightItems: [
      "Real upload as ground truth—not prompt-generated cars",
      "Pay-as-you-go credits for one-car and small-fleet hosts",
      "Background + lighting cleanup that survives Turo's thumbnail crop",
      "Confirm Turo's current rules before uploading AI-altered images",
    ],
    examplesKicker: "Listing refresh",
    examplesTitle: "What hosts improve after capture",
    examples: [
      {
        title: "Hero thumbnail cleanup",
        description: "Same real vehicle—cleaner scene and balanced light for the cropped search thumbnail.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo hero before and after AI presentation cleanup",
      },
      {
        title: "Front three-quarter reference",
        description: "One angle from Turo's suggested exterior set—presentation should stay consistent across the gallery.",
        afterImage: "/photo-guide/front_3_4.png",
        alt: "Turo front three-quarter angle reference",
      },
    ],
    internalLinksTitle: "Related guides and compare pages",
    internalLinks: [
      {
        href: "/platforms/turo",
        label: "Turo listing photos on Shoturo",
        description: "Product overview for refreshing real Turo listing photos.",
      },
      {
        href: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
        label: "Best AI editor for car listings (general)",
        description: "Broader comparison across Turo, Marketplace, and resale workflows.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Shoturo vs Autofox",
        description: "Dealer merchandising vs pay-as-you-go host workflow.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "Shoturo vs MotorCut",
        description: "Automotive cleanup tools for Turo listing photos.",
      },
      {
        href: "/compare/shoturo-vs-photoroom",
        label: "Shoturo vs PhotoRoom",
        description: "General cutouts vs car-listing-specific editing.",
      },
      {
        href: "/pricing",
        label: "Shoturo pricing",
        description: "Credit packs for your next Turo gallery refresh.",
      },
      ...getTuroClusterInternalLinks({
        includePillarFirst: true,
        excludeHrefs: ["/blog/best-ai-photo-editing-software-for-turo-hosts-2026"],
      }),
    ],
    faqItems: [
      {
        question: "What is the best AI photo editing software for Turo hosts to enhance car listing photos?",
        answer:
          "For most hosts with one or a few vehicles, the best fit is software that edits real uploads—cleaner background and lighting—on pay-as-you-go credits. Shoturo is built for that host workflow. Dealer stacks like Spyne or Autofox make more sense at inventory scale. Always confirm Turo's current rules on edited listing images before you upload.",
      },
      {
        question: "Can Turo hosts use AI to edit listing photos?",
        answer:
          "Turo's public listing photos guide restricts stock photography and AI-generated or AI-altered listing images. Presentation cleanup on photos that still accurately show your actual vehicle may be allowed—read Turo's current Help Center rules before publishing edits.",
      },
      {
        question: "Is PhotoRoom good for Turo listing photos?",
        answer:
          "PhotoRoom is strong for general product cutouts and quick background removal, often on subscription. Turo hosts who need consistent automotive presentation across a full gallery often prefer a car-listing-focused editor that improves background and lighting together on real vehicle uploads.",
      },
      {
        question: "When should a Turo host choose Autofox or MotorCut instead?",
        answer:
          "Hosts comparing Autofox or MotorCut are usually shopping automotive background cleanup broadly. Autofox fits dealer merchandising and inventory pipelines; MotorCut targets automotive listing imagery. Solo hosts with one car often compare pay-as-you-go credits and real-upload workflows on the Shoturo vs Autofox and Shoturo vs MotorCut pages.",
      },
    ],
    structuredData: [
      articleSchema(
        "Best AI photo editing software for Turo hosts (2026)",
        "/blog/best-ai-photo-editing-software-for-turo-hosts-2026"
      ),
    ],
    lastUpdated: "2026-06-29",
  },
  {
    slug: "best-ai-photo-editor-for-car-photos-2026",
    path: "/blog/best-ai-photo-editor-for-car-photos-2026",
    kicker: "Editorial guide",
    title: "Best AI photo editor in 2026 for car photos",
    description:
      "A 2026 buyer's guide to AI photo editors for car photos—real uploads, background cleanup, lighting, and listing-ready output for Turo, marketplaces, and private sales.",
    metaTitle: "Best AI Photo Editor in 2026 for Car Photos | Shoturo",
    metaDescription:
      "Best AI photo editor in 2026 for car photos: compare Shoturo, PhotoRoom, MotorCut, Autofox, Spyne, and more for real vehicle uploads and pay-as-you-go listing edits.",
    overviewTitle: "Car photos need a different 2026 shortlist than portrait or social editors",
    overviewBody: [
      "Most 2026 roundups rank AI photo editors for portraits, products, or general creativity. Car photos are a narrower job: keep the real vehicle believable, clean up the scene and light, and make the hero readable at phone thumbnail size on Turo, Facebook Marketplace, Autotrader, or a private-sale listing.",
      "The best AI photo editor in 2026 for car photos is usually not the broadest creative suite. It is the one that starts from your upload, improves background and lighting together, and still looks like the car you are selling or renting.",
      "This guide ranks tools by car-photo fit—Turo hosts, private sellers, marketplaces, and smaller inventory teams—not by how well they edit selfies or social posts.",
    ],
    highlightItems: [
      "2026 shortlist ranked for real vehicle uploads",
      "Background + lighting cleanup—not prompt-generated cars",
      "Pay-as-you-go credits vs dealer merchandising stacks",
      "Hero readability at listing thumbnail size",
    ],
    examplesKicker: "What changes",
    examplesTitle: "Car photos before and after presentation cleanup",
    examples: [
      {
        title: "Cleaner hero shot",
        description: "Same vehicle—less driveway clutter and more balanced light for search thumbnails.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Car photo hero before and after AI presentation cleanup",
      },
      {
        title: "Gallery consistency",
        description: "Exterior angles that share similar scene language feel more trustworthy in a listing grid.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Car photo gallery consistency before and after",
      },
    ],
    internalLinksTitle: "Related guides",
    internalLinks: [
      {
        href: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
        label: "Best AI editor for car listings",
        description: "Deeper guide on listing trust, workflows, and conversion signals.",
      },
      {
        href: "/blog/best-ai-photo-editing-software-for-turo-hosts-2026",
        label: "Best AI editors for Turo hosts",
        description: "Turo-specific roundup with policy and crop criteria.",
      },
      {
        href: "/use-cases/vehicle-listing-photos",
        label: "Vehicle listing photos",
        description: "Shoturo workflow for real car listing images.",
      },
      {
        href: "/compare/shoturo-vs-photoroom",
        label: "Shoturo vs PhotoRoom",
        description: "General cutouts vs car-listing-focused editing.",
      },
      {
        href: "/compare/shoturo-vs-autofox",
        label: "Shoturo vs Autofox",
        description: "Pay-as-you-go listing edits vs dealer merchandising.",
      },
      {
        href: "/compare/shoturo-vs-motorcut",
        label: "Shoturo vs MotorCut",
        description: "Automotive cleanup for car listing photos.",
      },
      {
        href: "/pricing",
        label: "Shoturo pricing",
        description: "Credit packs for your next car photo refresh.",
      },
    ],
    faqItems: [
      {
        question: "What is the best AI photo editor in 2026 for car photos?",
        answer:
          "For most sellers and Turo hosts, Shoturo fits best: real uploads, background and lighting cleanup, and pay-as-you-go credits without a dealer platform contract. PhotoRoom works for quick general cutouts; MotorCut, Autofox, and Spyne skew toward automotive retail at higher volume. Pick based on how many vehicles you edit per month.",
      },
      {
        question: "Is the best AI photo editor for car photos the same as for car listings?",
        answer:
          "They overlap. Car photos become listing photos when you publish them on Turo, Marketplace, or classifieds. The extra listing layer is trust—buyers must believe the image matches the actual vehicle. See the car listings guide for conversion-focused criteria.",
      },
      {
        question: "Do I need a subscription AI photo editor for one car?",
        answer:
          "Usually no. One-car private sellers and Turo hosts often prefer credit packs they buy only when refreshing a gallery. Subscriptions make more sense when you edit photos weekly across many listings.",
      },
      {
        question: "Can AI replace a car photo reshoot?",
        answer:
          "AI presentation cleanup helps when framing, focus, and angle coverage are already solid. It cannot fix a clipped hero, a blurry gallery, or photos that do not show your actual vehicle. Capture first, then edit.",
      },
    ],
    structuredData: [
      articleSchema("Best AI photo editor in 2026 for car photos", "/blog/best-ai-photo-editor-for-car-photos-2026"),
    ],
    lastUpdated: "2026-06-29",
  },
  {
    slug: "turo-damage-claim-90-plan-lessons",
    path: "/blog/turo-damage-claim-90-plan-lessons",
    kicker: "Turo hosts",
    title: "I almost quit Turo after my first damage claim — 90% plan math",
    description:
      "A real host breakdown: guest damage, $500 recovered, ~$1,000 out of pocket, and why the 90% earnings plan is a risk bet—not just higher per-trip pay.",
    metaTitle: "Turo Damage Claim & 90% Plan Lessons (Host Math) | Shoturo",
    metaDescription:
      "First Turo damage claim on the 90% plan: repair ~$1,500, guest recovery $500, host out-of-pocket ~$1,000. Compare 70/80/90% damage responsibility and break-even months.",
    ogImage: "/blog/shared/turo-earnings-plans-2026.png",
    overviewTitle: "Higher trip share and actually profitable are not the same thing",
    overviewBody: [
      "Three months into hosting, my first real damage claim landed: about $1,500 in repairs, $500 recovered from the guest’s standard protection, and roughly $1,000 out of pocket on the 90% earnings plan ($2,750 damage responsibility).",
      "I chose 90% for higher per-trip payout. That is a valid tradeoff—but only if you run the months-to-break-even math and keep cash reserves when something breaks.",
      "This guide shares the numbers, what Turo’s 2026 plan structure means, and what I would tell a new host before picking a plan.",
    ],
    highlightItems: [
      "90% plan = $2,750 damage responsibility (US, trips booked Jan 7, 2026+)",
      "70% plan = $250 damage responsibility",
      "One incident can erase months of extra plan income on economy cars",
      "Guest protection tier caps what Turo collects from the guest",
    ],
    examplesKicker: "Listing photos in a slow month",
    examplesTitle: "When demand is soft, hero presentation still matters",
    examples: [
      {
        title: "Flat light by the water",
        description: "Black paint absorbs detail—easy to scroll past in search.",
        beforeImage: "/blog/turo-damage-claim-90-plan-lessons/listing-hero-flat-light.png",
        alt: "Turo listing hero photo in flat overcast light",
      },
      {
        title: "Golden hour on Ocean Drive",
        description: "Same car—better light and a background guests recognize.",
        beforeImage: "/blog/turo-damage-claim-90-plan-lessons/listing-hero-flat-light.png",
        afterImage: "/blog/turo-damage-claim-90-plan-lessons/listing-hero-golden-hour-ocean-drive.png",
        alt: "Improved Turo listing hero at golden hour Miami Beach",
      },
    ],
    resourceLinksTitle: "Official Turo sources",
    resourceLinks: [
      {
        href: "https://help.turo.com/en_us/earnings-plans-in-detail-us-hosts-ByMOIVxEc",
        label: "Earnings plans in detail (US hosts)",
        description: "70%, 80%, and 90% host share with damage responsibility thresholds.",
        external: true,
      },
      {
        href: "https://turo.com/us/en/car-rental/united-states/how-turo-works/vehicle-protection",
        label: "Vehicle protection / earnings plans",
        description: "More peace of mind, Balanced, and More earnings plan overview.",
        external: true,
      },
      {
        href: "https://turo.com/us/en/car-rental/united-states/insurance",
        label: "Insurance & protection at Turo",
        description: "How host plans and guest protection interact on trips.",
        external: true,
      },
      ...TURO_OFFICIAL_RESOURCE_LINKS.filter((link) => link.href.includes("listing-photos")),
    ],
    internalLinksTitle: "Related host guides",
    internalLinks: [
      {
        href: "/blog/turo-listing-photo-size-and-crop-safe-zone",
        label: "Turo photo size & crop safe zone",
        description: "Hero framing when you refresh listing photos in a slow month.",
      },
      {
        href: "/blog/turo-photos-more-bookings-less-editing",
        label: "Best photos for Turo bookings",
        description: "Capture-first workflow before presentation cleanup.",
      },
      {
        href: "/platforms/turo",
        label: "Turo listing photos on Shoturo",
        description: "Background and lighting on real uploads when capture is solid.",
      },
      ...getTuroClusterInternalLinks({ includePillarFirst: true }).filter(
        (link) =>
          link.href !== "/blog/turo-listing-photo-size-and-crop-safe-zone" &&
          link.href !== "/blog/turo-photos-more-bookings-less-editing"
      ),
    ],
    faqItems: [
      {
        question: "What is the damage responsibility on Turo’s 90% plan?",
        answer:
          "For US trips booked on or after January 7, 2026, Turo’s More earnings (90%) plan lists a $2,750 damage responsibility per incident—your out-of-pocket exposure before reimbursement rules apply. Verify current terms in the Help Center for your market.",
      },
      {
        question: "Why was only $500 recovered from the guest?",
        answer:
          "Guest protection level on the trip caps what Turo can collect from the guest side. Standard protection on a trip can limit recovery even when repair costs are higher—separate from which host earnings plan you chose.",
      },
      {
        question: "Should new hosts pick the 90% plan?",
        answer:
          "Only if you have reserves to absorb a deductible-sized hit and your monthly gross makes the plan spread worth it. Many economy-car hosts break even on plan choice over roughly 15–16 months only if they avoid deductible-worthy incidents.",
      },
    ],
    structuredData: [
      articleSchema(
        "I almost quit Turo after my first damage claim — 90% plan math",
        "/blog/turo-damage-claim-90-plan-lessons"
      ),
    ],
    lastUpdated: "2026-07-02",
  },
];

function enrichBlogPage(page: MarketingSeoPage): MarketingSeoPage {
  const primaryKeyword = page.primaryKeyword ?? PAGE_PRIMARY_KEYWORDS[page.path];
  if (!primaryKeyword) {
    throw new Error(`Missing primary keyword for blog page ${page.path}`);
  }
  const examples = resolveBlogExamples(page.slug, page.examples);
  return applyProblemHeroToMarketingPage({
    ...page,
    examples,
    primaryKeyword,
    lastUpdated: page.lastUpdated ?? BLOG_PAGES_LAST_UPDATED,
    ogImage:
      page.ogImage ??
      deriveOgImage(examples.map((example) => example.afterImage ?? example.beforeImage)),
    indexable: page.indexable ?? true,
  });
}

function bySlug(slug: string) {
  const page = BLOG_PAGES.find((entry) => entry.slug === slug) ?? null;
  return page ? enrichBlogPage(page) : null;
}

export function getBlogPages() {
  return BLOG_PAGES.map(enrichBlogPage);
}

export function getBlogPageBySlug(slug: string) {
  return bySlug(slug);
}

export function getBlogSlugs() {
  return BLOG_PAGES.map((page) => page.slug);
}

export function getBlogSitePaths() {
  return BLOG_PAGES.map((page) => page.path);
}
