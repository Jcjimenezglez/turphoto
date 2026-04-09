import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";

function pricingSchema(title: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `Shoturo ${title}`,
    applicationCategory: "PhotoEditingApplication",
    operatingSystem: "Web",
    url: `https://shoturo.com${path}`,
    offers: {
      "@type": "Offer",
      price: "30",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };
}

const PRICING_GUIDE_PAGES: MarketingSeoPage[] = [
  {
    slug: "private-sellers-vs-dealerships",
    path: "/pricing/private-sellers-vs-dealerships",
    kicker: "Pricing guide",
    title: "AI car photo editor pricing for private sellers and dealerships",
    description:
      "See how Shoturo pricing fits private sellers, Turo hosts, and dealerships that need cleaner car listing photos from real uploaded images.",
    metaTitle: "AI Car Photo Editor Pricing for Private Sellers and Dealerships | Shoturo",
    metaDescription:
      "Compare Shoturo pricing for private sellers, Turo hosts, and dealerships. Match AI car photo editing credits to your listing volume.",
    overviewTitle: "Choose pricing based on your listing volume, not a forced subscription",
    overviewBody: [
      "Private sellers, Turo hosts, and dealerships do not all buy car-photo editing the same way. Some need one strong listing gallery for a single car. Others need repeated batches across many angles and vehicles.",
      "Shoturo is designed around flexible photo credits, which makes it easier to start with the amount of work you actually have instead of committing to a dealer-style software stack before you know you need it.",
      "This guide is about matching credit packages to the workflow: one-off private sale, repeated Turo refreshes, or broader dealership-style inventory work.",
    ],
    highlightItems: [
      "Private sellers usually need one full gallery plus a few retries",
      "Turo hosts often need room for hero-image testing and seasonal refreshes",
      "Dealerships and inventory teams benefit from repeated-batch flexibility",
      "Shoturo stays pay-as-you-go instead of forcing a recurring contract first",
    ],
    examplesKicker: "Pricing fit",
    examplesTitle: "How different listing teams use Shoturo credits",
    examples: [
      {
        title: "Private seller",
        description: "Best when you want enough credits for a complete listing set and a cleaner hero image before you publish.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Private seller car listing before and after",
      },
      {
        title: "Turo host",
        description: "Useful for hosts who test multiple looks, refresh hero angles, and keep the same real vehicle presentation across a listing.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Turo host car listing before and after",
      },
      {
        title: "Dealership inventory",
        description: "Helpful when your team wants to improve repeated inventory photos with better background and lighting without a slower manual workflow.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Dealership inventory photo before and after Shoturo",
      },
    ],
    internalLinksTitle: "Related pricing and compare pages",
    internalLinks: [
      {
        href: "/pricing",
        label: "Shoturo pricing",
        description: "Start with the main packages page, then use this guide to pick the right fit.",
      },
      {
        href: "/compare/shoturo-vs-spyne",
        label: "Shoturo vs Spyne",
        description: "Compare Shoturo against a dealer-style automotive imaging platform.",
      },
      {
        href: "/use-cases/vehicle-listing-photos",
        label: "Best AI car photo editor for vehicle listings",
        description: "See where Shoturo fits in the broader vehicle-listing workflow.",
      },
    ],
    faqItems: [
      {
        question: "Is Shoturo pricing better for private sellers or dealerships?",
        answer:
          "It can work for both, but the fit is different. Private sellers usually need a smaller package for one listing gallery, while dealerships and inventory teams often need more credits to support repeated batches and multiple vehicles.",
      },
      {
        question: "How should Turo hosts think about Shoturo pricing?",
        answer:
          "Turo hosts often need room to test hero shots, alternate backgrounds, and refreshed galleries. A mid-size package is usually the best starting point when you expect multiple edits from the same listing photos.",
      },
      {
        question: "Does Shoturo require a dealership subscription?",
        answer:
          "No. Shoturo uses credit packages instead of forcing a recurring dealer-style contract. That makes it easier for smaller teams to start with the work they actually have.",
      },
      {
        question: "Can I use one package across private-sale and dealership workflows?",
        answer:
          "Yes. Credits live on your account, so you can use them across different listing workflows as long as you are editing car photos inside Shoturo.",
      },
    ],
    structuredData: [
      pricingSchema(
        "AI car photo editor pricing for private sellers and dealerships",
        "/pricing/private-sellers-vs-dealerships"
      ),
    ],
  },
];

function bySlug(slug: string) {
  return PRICING_GUIDE_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getPricingGuidePages() {
  return PRICING_GUIDE_PAGES;
}

export function getPricingGuidePageBySlug(slug: string) {
  return bySlug(slug);
}

export function getPricingGuideSlugs() {
  return PRICING_GUIDE_PAGES.map((page) => page.slug);
}

export function getPricingGuideSitePaths() {
  return PRICING_GUIDE_PAGES.map((page) => page.path);
}
