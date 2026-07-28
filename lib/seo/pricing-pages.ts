import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { getSiteUrl } from "@/lib/site-url";

export const PRICING_GUIDES_LAST_UPDATED = "2026-05-06";

function pricingSchema(title: string, path: string) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `Shoturo ${title}`,
    applicationCategory: "PhotoEditingApplication",
    operatingSystem: "Web",
    url: `${base}${path}`,
  };
}

const PRICING_GUIDE_PAGES: MarketingSeoPage[] = [
  {
    slug: "private-sellers-vs-dealerships",
    path: "/pricing/private-sellers-vs-dealerships",
    kicker: "Pricing guide",
    title: "How Shoturo pricing fits every listing workflow",
    description:
      "Match Shoturo photo credits to Turo hosts, private sales, marketplaces, indie lots, side-hustle fleets, flippers, dealership desks, and studios.",
    metaTitle: "Shoturo Pricing by Workflow | Shoturo",
    metaDescription:
      "Compare Shoturo credit packs for Turo hosts, private sales, marketplaces, indie lots, flippers, dealerships, and photographers. Pick volume without a forced platform contract.",
    overviewTitle: "Choose pricing based on your listing volume, not a forced subscription",
    overviewBody: [
      "Turo hosts, private sellers, marketplace posters, indie lots, side-hustle fleets, flippers, dealership desks, and studios rarely need the same number of edits in the same week. Some need one strong gallery. Others refresh inventory in waves or finish client stills after a shoot.",
      "Shoturo starts with 1 free photo on signup, then flexible photo credits so you can continue with the work you actually have. Higher volume still scales with larger packs—this page URL is legacy, but the guidance matches how the product is positioned today.",
      "Use this guide to match credit packages to your workflow: Turo refreshes, one-car private sales, marketplace batches, indie lot waves, flip days, dealership pilots, or studio delivery.",
    ],
    highlightItems: [
      "Turo and side-hustle hosts usually want room for hero testing and gallery refreshes",
      "One-car online sales usually need a full gallery plus a few retries",
      "Marketplace listings and flippers prioritize first-image trust across a small batch",
      "Indie lots and dealership desks need consistency across inventory waves",
      "Studios use credits for post-shoot listing delivery without replacing the shoot",
      "Shoturo stays pay-as-you-go instead of forcing a recurring contract first",
    ],
    examplesKicker: "Pricing fit",
    examplesTitle: "How different listing workflows use Shoturo credits",
    examples: [
      {
        title: "Turo host",
        description:
          "Useful when you test multiple looks, refresh hero angles, and keep the same real vehicle presentation across a listing.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Turo host car listing before and after",
      },
      {
        title: "Sell a car online",
        description:
          "Best when you want enough credits for a complete listing set and a cleaner hero image before you publish.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Online car sale listing before and after",
      },
      {
        title: "Marketplace listings",
        description:
          "Helpful when you need faster cleanup for resale channels where the first image drives trust.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Marketplace car listing before and after Shoturo",
      },
      {
        title: "Indie used-car lot",
        description:
          "Credit packs for inventory refresh waves so every unit looks consistent without a studio pipeline.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
        alt: "Indie lot inventory photo before and after",
      },
      {
        title: "Flippers & wholesale",
        description:
          "List faster from rushed lot or curb shots when turn rate matters more than a showroom look.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Flipper listing photo before and after",
      },
      {
        title: "Photographers & studios",
        description:
          "Post-shoot cleanup so clients get listing-ready stills without booking another session.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Studio client listing photo before and after",
      },
    ],
    internalLinksTitle: "Related pricing and audience pages",
    internalLinks: [
      {
        href: "/pricing",
        label: "Shoturo pricing",
        description: "Start with the main packages page, then use this guide to pick the right fit.",
      },
      {
        href: "/use-cases/indie-used-car-lots",
        label: "Indie used-car lots",
        description: "Inventory consistency without a merchandising contract.",
      },
      {
        href: "/use-cases/dealership-dms",
        label: "Dealerships & DMS",
        description: "When credits beat a full imaging platform.",
      },
      {
        href: "/use-cases/automotive-photographers",
        label: "Photographers & studios",
        description: "Finish listing galleries faster for clients.",
      },
      {
        href: "/compare/shoturo-vs-spyne",
        label: "Shoturo vs Spyne",
        description: "Compare Shoturo with inventory-scale automotive imaging platforms.",
      },
    ],
    faqItems: [
      {
        question: "How should I choose a package across these workflows?",
        answer:
          "Start with how many real photos you need to publish and how many retries you expect. One-car online sales often fit a smaller pack; Turo and side-hustle hosts often want a mid-size pack; indie lots, flippers, and dealership desks may need more credits up front.",
      },
      {
        question: "How should Turo hosts think about Shoturo pricing?",
        answer:
          "Turo hosts often need room to test hero shots, alternate backgrounds, and refreshed galleries. A mid-size package is usually the best starting point when you expect multiple edits from the same listing photos.",
      },
      {
        question: "Does Shoturo require a long-term subscription?",
        answer:
          "No. Shoturo starts with 1 free photo on signup, then uses credit packages instead of a recurring contract. Buy credits when you need them and use them across your car-photo workflow.",
      },
      {
        question: "Can I use one package across different listing workflows?",
        answer:
          "Yes. Credits live on your account, so you can use them across Turo refreshes, private-sale listings, marketplace posts, lot inventory, and studio delivery as long as you are editing car photos inside Shoturo.",
      },
    ],
    structuredData: [
      pricingSchema(
        "Pricing by workflow: hosts, sellers, lots, and studios",
        "/pricing/private-sellers-vs-dealerships"
      ),
    ],
  },
];

function bySlug(slug: string) {
  const page = PRICING_GUIDE_PAGES.find((entry) => entry.slug === slug) ?? null;
  return page ? applyProblemHeroToMarketingPage(page) : null;
}

export function getPricingGuidePages() {
  return PRICING_GUIDE_PAGES.map(applyProblemHeroToMarketingPage);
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

export function getAllPricingGuidePages() {
  return getPricingGuidePages();
}
