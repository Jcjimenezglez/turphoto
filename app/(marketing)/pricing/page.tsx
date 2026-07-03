import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { JsonLd } from "@/components/json-ld";
import { PricingAffiliateBanner } from "@/components/pricing-affiliate-banner";
import { PricingAudienceGuides } from "@/components/pricing-audience-guides";
import { PricingCards } from "@/components/pricing-cards";
import { PricingFaqs } from "@/components/pricing-faqs";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { CREDIT_TOP_UP_PLANS } from "@/lib/credit-packs";
import { PRICING_FAQ_ITEMS } from "@/lib/faq-data";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = buildPageMetadata({
  title: "Shoturo Pricing for Car Listing Photos",
  description:
    "Buy credits for Shoturo's ai photo editor for car listings. Improve Turo listing photos, online car sales, and marketplace listings—no subscription.",
  path: "/pricing",
  ogImage: "/og-image.png",
});

export default function PricingPage() {
  const sortedPrices = CREDIT_TOP_UP_PLANS.map((plan) => plan.price).sort((a, b) => a - b);
  const pageLastModified = normalizeSeoDate(MARKETING_SEO_LAST_UPDATED);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Shoturo credit packs",
    description:
      "One-time credit packs for Shoturo's ai photo editor for car listings. No subscription required.",
    dateModified: pageLastModified,
    brand: {
      "@type": "Brand",
      name: "Shoturo",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: TESTIMONIAL_RATING,
      reviewCount: TESTIMONIALS.length,
    },
    offers: {
      "@type": "AggregateOffer",
      offerCount: CREDIT_TOP_UP_PLANS.length,
      lowPrice: String(sortedPrices[0] ?? 24.99),
      highPrice: String(sortedPrices.at(-1) ?? 124.99),
      priceCurrency: "USD",
      offers: CREDIT_TOP_UP_PLANS.map((plan) => ({
        "@type": "Offer",
        name: `${plan.credits} photo credits`,
        price: String(plan.price),
        priceCurrency: "USD",
        url: `${SITE_URL}/pricing`,
      })),
    },
    url: `${SITE_URL}/pricing`,
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    dateModified: pageLastModified,
    mainEntity: PRICING_FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd} />
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight leading-snug md:text-5xl lg:text-6xl">
          {STATIC_PAGE_HERO.pricing.title}
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg lg:text-xl">
          {STATIC_PAGE_HERO.pricing.description}
        </p>
        <Suspense fallback={null}>
          <PricingAffiliateBanner />
        </Suspense>
      </div>

      <div className="mx-auto mt-14 w-full">
        <p className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6">
          Packages
        </p>
        <Suspense
          fallback={
            <div className="py-12 text-center">
              <p className="text-muted-foreground">Loading packages...</p>
            </div>
          }
        >
          <PricingCards />
        </Suspense>
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        Better car photos help listings feel more trustworthy on Turo, private-sale sites,
        and marketplaces like Facebook Marketplace and eBay.
      </p>

      <PricingAudienceGuides />

      <section className="mx-auto max-w-5xl pb-8">
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Pricing comparison
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-3xl">
            Shoturo vs PhotoRoom vs Spyne for car listing photos
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Approximate framing for Turo hosts, private sellers, and smaller inventory teams.
            Verify current competitor plans on their sites before you buy—this table is for workflow
            fit, not live price quotes.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-3 pr-4 font-semibold text-foreground">Tool</th>
                  <th className="py-3 pr-4 font-semibold text-foreground">Pricing model</th>
                  <th className="py-3 pr-4 font-semibold text-foreground">Typical cost for 10 listing edits</th>
                  <th className="py-3 font-semibold text-foreground">Free tier</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border">
                  <td className="py-3 pr-4 font-medium text-foreground">Shoturo</td>
                  <td className="py-3 pr-4">One-time credit packs (pay-as-you-go)</td>
                  <td className="py-3 pr-4">
                    About $10 for 10 edits (25-pack at $24.99). Turo hosts, private sellers, and
                    small lots—no monthly fee.
                  </td>
                  <td className="py-3">No</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 pr-4 font-medium text-foreground">PhotoRoom</td>
                  <td className="py-3 pr-4">Often subscription or mobile credits</td>
                  <td className="py-3 pr-4">Varies by plan—often monthly if you edit regularly</td>
                  <td className="py-3">Limited free exports on some plans</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">Spyne</td>
                  <td className="py-3 pr-4">Often dealer-oriented plans or custom sales</td>
                  <td className="py-3 pr-4">Usually higher at low volume—built for inventory scale</td>
                  <td className="py-3">Check vendor site for trials</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Turo hosts often use a 25- or 50-credit pack for a full listing gallery refresh; private
            sellers and smaller dealerships use the same pay-as-you-go model. See{" "}
            <Link href="/compare/shoturo-vs-photoroom" className="underline hover:text-foreground">
              Shoturo vs PhotoRoom
            </Link>{" "}
            and{" "}
            <Link href="/compare/shoturo-vs-spyne" className="underline hover:text-foreground">
              Shoturo vs Spyne
            </Link>{" "}
            for full workflow comparisons.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl pb-8">
        <div className="rounded-2xl border border-border bg-muted/30 p-6 md:p-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Compare and plan
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-3xl">
            Use pricing with the workflow that matches your listing volume
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Shoturo works best when you already have real vehicle photos and need a
            faster way to improve presentation. Use the links below to match credits to
            Turo refreshes, one-car online sales, or marketplace batches.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Link href="/platforms/turo" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/40">
              <h3 className="font-semibold text-foreground">Turo workflow</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                See how credits fit hero refreshes, gallery consistency, and host-oriented listing photos.
              </p>
            </Link>
            <Link href="/use-cases/sell-car-online" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/40">
              <h3 className="font-semibold text-foreground">Sell a car online</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Plan a one-car gallery with enough room for retries before you publish.
              </p>
            </Link>
            <Link href="/use-cases/marketplace-listings" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/40">
              <h3 className="font-semibold text-foreground">Marketplace listings</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Upgrade first-image trust for local and resale marketplaces without a heavier editing stack.
              </p>
            </Link>
          </div>
        </div>
      </section>

      <PricingFaqs />
    </div>
  );
}
