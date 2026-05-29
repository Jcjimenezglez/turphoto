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
    title: "How Shoturo pricing fits Turo hosts, online car sales, and marketplaces",
    description:
      "Match Shoturo photo credits to Turo listing refreshes, selling a car online, and marketplace listings—without a subscription-first contract.",
    metaTitle: "Shoturo Pricing by Workflow: Turo, Online Sales, Marketplaces | Shoturo",
    metaDescription:
      "Compare Shoturo credit packs for Turo hosts, one-car online sales, and marketplace listings. Pick volume without locking into subscription-heavy automotive software first.",
    overviewTitle: "Choose pricing based on your listing volume, not a forced subscription",
    overviewBody: [
      "Turo hosts, people selling a car online, and marketplace sellers rarely need the same number of edits in the same week. Some need one strong gallery for a single car. Others refresh hero shots often or post across several channels.",
      "Shoturo is built around flexible photo credits so you can start with the work you actually have. Teams with higher volume can still scale up with larger packs—this page URL is legacy, but the guidance below matches how the product is positioned today.",
      "Use this guide to match credit packages to your workflow: Turo gallery refreshes, a full private-sale listing set, or faster cleanup for marketplace-first selling.",
    ],
    highlightItems: [
      "Turo hosts usually want room for hero testing and seasonal gallery refreshes",
      "One-car online sales usually need a full gallery plus a few retries",
      "Marketplace listings often prioritize first-image trust across a small batch",
      "Shoturo stays pay-as-you-go instead of forcing a recurring contract first",
    ],
    examplesKicker: "Pricing fit",
    examplesTitle: "How different listing workflows use Shoturo credits",
    examples: [
      {
        title: "Turo host",
        description: "Useful when you test multiple looks, refresh hero angles, and keep the same real vehicle presentation across a listing.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Turo host car listing before and after",
      },
      {
        title: "Sell a car online",
        description: "Best when you want enough credits for a complete listing set and a cleaner hero image before you publish.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Online car sale listing before and after",
      },
      {
        title: "Marketplace listings",
        description: "Helpful when you need faster cleanup for resale channels where the first image drives trust.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Marketplace car listing before and after Shoturo",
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
        description: "Compare Shoturo with inventory-scale automotive imaging platforms.",
      },
      {
        href: "/use-cases/marketplace-listings",
        label: "Marketplace listing photos",
        description: "See the cross-platform workflow for cleaner car listings.",
      },
    ],
    faqItems: [
      {
        question: "How should I choose a package across Turo, online sales, and marketplaces?",
        answer:
          "Start with how many real photos you need to publish and how many retries you expect. One-car online sales often fit a smaller pack, Turo hosts often want a mid-size pack for hero testing, and heavier marketplace batches may need more credits up front.",
      },
      {
        question: "How should Turo hosts think about Shoturo pricing?",
        answer:
          "Turo hosts often need room to test hero shots, alternate backgrounds, and refreshed galleries. A mid-size package is usually the best starting point when you expect multiple edits from the same listing photos.",
      },
      {
        question: "Does Shoturo require a long-term subscription?",
        answer:
          "No. Shoturo uses credit packages instead of forcing a recurring contract. Buy credits when you need them and use them across your car-photo workflow.",
      },
      {
        question: "Can I use one package across different listing workflows?",
        answer:
          "Yes. Credits live on your account, so you can use them across Turo refreshes, private-sale listings, and marketplace posts as long as you are editing car photos inside Shoturo.",
      },
    ],
    structuredData: [
      pricingSchema(
        "Pricing by workflow: Turo, online sales, and marketplaces",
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
