import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { getSiteUrl } from "@/lib/site-url";

export const BLOG_PAGES_LAST_UPDATED = "2026-05-23";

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
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Cleaner hero image for a vehicle listing",
      },
      {
        title: "More trustworthy lighting",
        description: "Balanced lighting helps buyers read paint, shape, and condition faster.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Vehicle photo with improved lighting",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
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
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Private seller workflow example",
      },
      {
        title: "Turo refresh",
        description: "A host testing multiple looks from real photos while keeping the same vehicle believable.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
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
      "That approach helps the image feel cleaner without making the vehicle itself look fake or over-processed.",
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
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Turo ready background cleanup before and after",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/car-photo-background-removal",
        label: "AI background removal tool for car selling photos",
        description: "Use Shoturo's direct landing page for this workflow.",
      },
      {
        href: "/platforms/turo",
        label: "Turo hosts",
        description: "See why Shoturo fits Turo listing workflows well.",
      },
      {
        href: "/blog/turo-listing-photo-checklist-for-hosts",
        label: "Turo listing photo checklist",
        description: "Plan hero shots and gallery coverage before you edit.",
      },
      {
        href: "/blog/turo-listing-photos-click-through-and-bookings",
        label: "Click-through and bookings",
        description: "Why thumbnail clarity matters in Turo search.",
      },
      {
        href: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
        label: "Photo mistakes that cost clicks",
        description: "Avoid common presentation pitfalls that weaken opens.",
      },
      {
        href: "/platforms/facebook-marketplace",
        label: "Facebook Marketplace",
        description: "See the platform-specific Marketplace use case.",
      },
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
    ],
    structuredData: [
      articleSchema("How to remove backgrounds from car photos for Turo and Marketplace listings", "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace"),
    ],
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
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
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
    title: "Turo listing photo checklist for hosts (hero shots, angles, and trust)",
    description:
      "A practical checklist for Turo hosts who want listing photos that look professional, stay within common marketplace expectations, and read clearly as thumbnails.",
    metaTitle: "Turo Listing Photo Checklist for Hosts | Shoturo",
    metaDescription:
      "Use this Turo listing photo checklist to plan hero shots, supporting angles, and lighting so your vehicle looks trustworthy in search results.",
    overviewTitle: "Checklists beat vague advice when you are short on time",
    overviewBody: [
      "Turo rewards listings that look intentional. That usually means a clear hero image, a coherent gallery, and photos that still look like the same real vehicle across angles.",
      "This checklist is organized the way hosts actually work: pick the hero first, capture the minimum viable gallery, then clean up backgrounds and lighting so the set feels consistent.",
      "When you improve thumbnail clarity and gallery consistency, you can improve click-through on your listing, which helps more qualified guests see your pricing, availability, and trip history.",
    ],
    highlightItems: [
      "Start with the hero angle renters see in search",
      "Capture the exterior set you would want as a buyer",
      "Add interior shots that answer common questions early",
      "Finish with background and lighting cleanup for a cohesive gallery",
    ],
    examplesKicker: "Examples",
    examplesTitle: "What a stronger Turo gallery tends to include",
    examples: [
      {
        title: "Hero clarity",
        description: "A cleaner scene and stronger light help the first image read at small sizes.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Turo hero photo before and after cleanup",
      },
      {
        title: "Consistent exterior set",
        description: "Keep the same vehicle presentation while upgrading weak scenes across multiple angles.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Turo exterior gallery before and after",
      },
    ],
    internalLinksTitle: "Related guides",
    internalLinks: [
      { href: "/platforms/turo", label: "AI photo editor for Turo", description: "Shoturo's platform-specific landing page for hosts." },
      {
        href: "/blog/turo-listing-photos-click-through-and-bookings",
        label: "Click-through and bookings",
        description: "Why presentation can matter before a guest reads your description.",
      },
      {
        href: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
        label: "Photo mistakes that cost clicks",
        description: "Common issues that weaken search appeal.",
      },
      { href: "/use-cases/vehicle-listing-photos", label: "Vehicle listing photos", description: "Broader workflow for listings beyond Turo." },
    ],
    faqItems: [
      {
        question: "How many photos should a Turo listing include?",
        answer:
          "Follow Turo's current photo guidance for required shots, then add angles that reduce common guest questions. The goal is completeness without a noisy, inconsistent gallery.",
      },
      {
        question: "Should I edit photos before uploading to Turo?",
        answer:
          "Often yes, as long as the vehicle still looks like the same car. Many hosts improve backgrounds and lighting so thumbnails read clearly while keeping the real vehicle believable.",
      },
      {
        question: "What is the fastest way to refresh a Turo gallery?",
        answer:
          "Start from your best real photos, then improve scene and lighting consistency across the set. That is usually faster than rescheduling a shoot when the car has not changed.",
      },
    ],
    structuredData: [
      articleSchema("Turo listing photo checklist for hosts (hero shots, angles, and trust)", "/blog/turo-listing-photo-checklist-for-hosts"),
    ],
    lastUpdated: "2026-05-06",
  },
  {
    slug: "turo-listing-photos-click-through-and-bookings",
    path: "/blog/turo-listing-photos-click-through-and-bookings",
    kicker: "Turo hosts",
    title: "Turo listing photos: click-through, trust, and why bookings follow clarity",
    description:
      "How clearer thumbnails and more consistent galleries can improve listing opens, and why that matters for trip requests when your vehicle and pricing are already competitive.",
    metaTitle: "Turo Listing Photos: Click-Through and Bookings | Shoturo",
    metaDescription:
      "Learn how stronger Turo listing photos can improve click-through and help guests evaluate your vehicle faster before they book.",
    overviewTitle: "Bookings start when someone opens your listing",
    overviewBody: [
      "Most guests decide whether to open a listing from the thumbnail and the first image. If those photos look uneven, dark, or cluttered, the listing can lose clicks even when the car and price are strong.",
      "Click-through is not a guarantee of bookings, but it is a prerequisite. You need enough qualified opens for your description, reviews, and calendar to do their job.",
      "Shoturo is built for hosts who already have usable photos and want faster refreshes: improve backgrounds and lighting while keeping the same real vehicle believable across the gallery.",
    ],
    highlightItems: [
      "Thumbnails should read clearly at small sizes",
      "Gallery consistency signals professionalism",
      "Trust comes from believable real-vehicle presentation",
      "Faster edits can mean faster refreshes after repairs or seasonal changes",
    ],
    examplesKicker: "Visual clarity",
    examplesTitle: "What guests scan first",
    examples: [
      {
        title: "Search results legibility",
        description: "A cleaner hero image can change whether someone opens your listing at all.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Listing thumbnail clarity before and after",
      },
      {
        title: "Gallery coherence",
        description: "Consistent light and scene language makes a multi-angle set feel intentional.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "Coherent Turo gallery example",
      },
    ],
    internalLinksTitle: "Related guides",
    internalLinks: [
      { href: "/platforms/turo", label: "AI photo editor for Turo", description: "The main Shoturo entry point for Turo hosts." },
      {
        href: "/blog/turo-listing-photo-checklist-for-hosts",
        label: "Turo listing photo checklist",
        description: "Step-by-step capture guidance before you edit.",
      },
      {
        href: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
        label: "Photo mistakes that cost clicks",
        description: "Avoid common presentation pitfalls.",
      },
      { href: "/testimonials", label: "Host testimonials", description: "See how other hosts describe faster listing refreshes." },
    ],
    faqItems: [
      {
        question: "Do better Turo photos increase bookings?",
        answer:
          "Better photos can increase listing opens. Bookings still depend on price, availability, reviews, and vehicle fit, but you usually need enough qualified clicks for those factors to matter.",
      },
      {
        question: "What should I optimize first: hero or gallery?",
        answer:
          "Start with the hero image because it drives the first click. Then tighten the rest of the gallery so the story stays coherent when guests swipe through angles.",
      },
      {
        question: "Can I refresh photos without a reshoot?",
        answer:
          "Often yes. If the vehicle is unchanged, improving background and lighting across existing angles is usually faster than scheduling new photography.",
      },
    ],
    structuredData: [
      articleSchema(
        "Turo listing photos: click-through, trust, and why bookings follow clarity",
        "/blog/turo-listing-photos-click-through-and-bookings"
      ),
    ],
    lastUpdated: "2026-05-06",
  },
  {
    slug: "turo-listing-photo-mistakes-that-cost-clicks",
    path: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
    kicker: "Turo hosts",
    title: "Turo listing photo mistakes that cost clicks (and how to fix them fast)",
    description:
      "Common Turo listing photo mistakes that weaken thumbnails and galleries, plus a faster editing path when you want cleaner backgrounds and lighting without a reshoot.",
    metaTitle: "Turo Listing Photo Mistakes That Cost Clicks | Shoturo",
    metaDescription:
      "Avoid the most common Turo listing photo mistakes that hurt click-through, and learn a faster workflow to clean up backgrounds and lighting.",
    overviewTitle: "Small mistakes show up at thumbnail size",
    overviewBody: [
      "Guests skim search results quickly. Dark interiors, busy driveways, and inconsistent lighting between angles can make a listing feel less intentional even when the car is great.",
      "The fastest fixes usually are not about changing the vehicle. They are about improving the scene and light so the same real car reads clearly and consistently.",
      "Shoturo is designed for that workflow: upload real photos, improve background and lighting, and export a gallery that feels more listing-ready.",
    ],
    highlightItems: [
      "Avoid muddy hero images that disappear at small sizes",
      "Reduce clutter that competes with the vehicle",
      "Keep angles visually consistent",
      "Do not over-smooth paint and reflections",
    ],
    examplesKicker: "Before and after",
    examplesTitle: "What a click-friendly cleanup looks like",
    examples: [
      {
        title: "Busy driveway hero",
        description: "Replace a distracting scene so the vehicle reads first.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Busy driveway Turo photo cleanup",
      },
      {
        title: "Uneven lighting across angles",
        description: "Bring light and scene language closer together across a set.",
        beforeImage: "/locations/old-cutler-original.webp",
        afterImage: "/locations/old-cutler-improved.webp",
        alt: "Uneven lighting fix example",
      },
    ],
    internalLinksTitle: "Related guides",
    internalLinks: [
      { href: "/platforms/turo", label: "AI photo editor for Turo", description: "Shoturo's Turo-focused landing page." },
      {
        href: "/blog/turo-listing-photo-checklist-for-hosts",
        label: "Turo listing photo checklist",
        description: "Capture guidance before you edit.",
      },
      {
        href: "/blog/turo-listing-photos-click-through-and-bookings",
        label: "Click-through and bookings",
        description: "How opens connect to trip requests.",
      },
      {
        href: "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
        label: "Remove backgrounds for Turo",
        description: "Workflow guide for background cleanup plus lighting.",
      },
    ],
    faqItems: [
      {
        question: "What is the most common Turo photo mistake?",
        answer:
          "A weak hero image. If the first photo is dark, cluttered, or hard to read at thumbnail size, guests may never open the listing to see the rest of your details.",
      },
      {
        question: "Should every angle look like a different season?",
        answer:
          "Usually no. Inconsistent lighting and mismatched scenes can make a gallery feel accidental. Aim for coherent light and backgrounds across exterior shots when possible.",
      },
      {
        question: "How do I fix mistakes without reshooting?",
        answer:
          "Start from your existing uploads and improve backgrounds and lighting while keeping the same vehicle presentation believable across the gallery.",
      },
    ],
    structuredData: [
      articleSchema(
        "Turo listing photo mistakes that cost clicks (and how to fix them fast)",
        "/blog/turo-listing-photo-mistakes-that-cost-clicks"
      ),
    ],
    lastUpdated: "2026-05-06",
  },
];

function enrichBlogPage(page: MarketingSeoPage): MarketingSeoPage {
  const primaryKeyword = page.primaryKeyword ?? PAGE_PRIMARY_KEYWORDS[page.path];
  if (!primaryKeyword) {
    throw new Error(`Missing primary keyword for blog page ${page.path}`);
  }
  return applyProblemHeroToMarketingPage({
    ...page,
    primaryKeyword,
    lastUpdated: page.lastUpdated ?? BLOG_PAGES_LAST_UPDATED,
    ogImage:
      page.ogImage ??
      deriveOgImage(page.examples.map((example) => example.afterImage ?? example.beforeImage)),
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
