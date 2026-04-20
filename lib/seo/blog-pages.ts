import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";

export const BLOG_PAGES_LAST_UPDATED = "2026-04-20";

function articleSchema(title: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    url: `https://shoturo.com${path}`,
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
    title: "Best AI car photo editor for vehicle listings in 2026",
    description:
      "What makes an AI car photo editor useful for vehicle listings, and why real-photo editing matters more than generic image generation when trust is the goal.",
    metaTitle: "Best AI Car Photo Editor for Vehicle Listings in 2026 | Shoturo",
    metaDescription:
      "See what matters most in an AI car photo editor for vehicle listings, from background replacement and lighting to private seller and dealership workflows.",
    overviewTitle: "The best tool is the one that improves listing trust fastest",
    overviewBody: [
      "Vehicle listings win or lose on trust. Buyers and renters usually judge the first image before they read the price, mileage, or description, which means the photo editor matters only if it helps the listing feel cleaner and more credible.",
      "That is why the best AI car photo editor for vehicle listings is usually not the broadest creative tool. It is the one that starts from a real vehicle photo, improves the background, improves the lighting, and still keeps the actual car believable.",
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
        label: "Best AI car photo editor for vehicle listings",
        description: "See Shoturo's direct landing page for this exact workflow.",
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
        question: "What makes an AI car photo editor good for vehicle listings?",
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
      articleSchema("Best AI car photo editor for vehicle listings in 2026", "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026"),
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
    title: "Car photo editor pricing: private seller vs dealership tools",
    description:
      "How to think about car photo editor pricing when your needs range from one private-sale listing to repeated dealership inventory batches.",
    metaTitle: "Car Photo Editor Pricing: Private Seller vs Dealership Tools | Shoturo",
    metaDescription:
      "See how car photo editor pricing changes between private sellers, Turo hosts, and dealership-style inventory teams.",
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
];

function bySlug(slug: string) {
  return BLOG_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getBlogPages() {
  return BLOG_PAGES;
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
