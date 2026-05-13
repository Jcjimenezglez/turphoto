import type { Metadata } from "next";
import Link from "next/link";
import { Shield } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { PricingAudienceGuides } from "@/components/pricing-audience-guides";
import { PricingCards } from "@/components/pricing-cards";
import { PricingFaqs } from "@/components/pricing-faqs";
import { CREDIT_TOP_UP_PLANS } from "@/lib/credit-packs";
import { PRICING_FAQ_ITEMS } from "@/lib/faq-data";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Shoturo Pricing for Turo Hosts and Car Listing Photos",
  description:
    "Buy credits for Shoturo's AI car photo editor. Improve Turo listing photos, online car sales, and marketplace listings with better background and lighting—no subscription.",
  alternates: {
    canonical: `${SITE_URL}/pricing`,
  },
  openGraph: {
    title: "Shoturo Pricing for Turo Hosts and Car Listing Photos",
    description:
      "Buy credits for Shoturo's AI car photo editor. Improve Turo listing photos, online car sales, and marketplace listings with better background and lighting—no subscription.",
    url: `${SITE_URL}/pricing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shoturo Pricing for Turo Hosts and Car Listing Photos",
    description:
      "Buy credits for Shoturo's AI car photo editor. Improve Turo listing photos, online car sales, and marketplace listings with better background and lighting—no subscription.",
  },
};

export default function PricingPage() {
  const sortedPrices = CREDIT_TOP_UP_PLANS.map((plan) => plan.price).sort((a, b) => a - b);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Shoturo credit packs",
    description:
      "One-time credit packs for Shoturo's AI car photo editor. No subscription required.",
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
          Pricing for Turo hosts, selling a car online, and marketplace listings.
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg lg:text-xl">
          Buy credits when you need them. Use Shoturo to upgrade car listing photos for
          Turo first, then private-sale sites and marketplaces—without locking yourself
          into a subscription-first workflow.
        </p>
        <div className="mt-8 flex justify-center">
          <MarketingCtaLink emphasis="hero" />
        </div>
        <div className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-5 py-3 text-sm md:text-base">
          <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>No subscription. No recurring charges.</span>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Turo hosts</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Best when you refresh hero photos, test seasonal looks, or want room to retry
            backgrounds across a multi-photo gallery.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Sell a car online</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Best when you need a full gallery for one vehicle—hero angle, details, and a
            few alternates—before you publish to classifieds or resale sites.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Marketplace listings</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Best when buyers judge you from the first image on Facebook Marketplace, eBay,
            or similar. Larger credit packs also work if you run higher-volume batches.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-14 w-full">
        <p className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6">
          Packages
        </p>
        <PricingCards />
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        Better car photos help listings feel more trustworthy on Turo, private-sale sites,
        and marketplaces like Facebook Marketplace and eBay.
      </p>

      <PricingAudienceGuides />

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
