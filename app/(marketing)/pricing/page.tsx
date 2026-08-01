import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { JsonLd } from "@/components/json-ld";
import { PricingAffiliateBanner } from "@/components/pricing-affiliate-banner";
import { PricingAudienceGuides } from "@/components/pricing-audience-guides";
import { PricingCards } from "@/components/pricing-cards";
import { PricingFaqs } from "@/components/pricing-faqs";
import { PricingComparisonTable } from "@/components/pricing/pricing-comparison-table";
import { PricingSupportSection } from "@/components/pricing/pricing-support-section";
import { PRICING_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { buildFaqPageSchema, buildProductSchema } from "@/lib/seo/schema";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = buildPageMetadata({
  title: "Shoturo Pricing for Car Listing Photos",
  description:
    "AI photo editor for car listings. Try 1 photo free on signup, then buy a one-time plan from $29.99 (~$0.86/edit on Casual host). No subscription. Credits for Turo, private sale, marketplace, indie lot, and dealership photos.",
  path: "/pricing",
  ogImage: "/og-image.png",
});

export default function PricingPage() {
  const siteUrl = getSiteUrl();
  const pageLastModified = normalizeSeoDate(MARKETING_SEO_LAST_UPDATED);
  const productJsonLd = buildProductSchema({
    id: `${siteUrl}/pricing#product`,
    name: "Shoturo photo plans",
    description:
      "Paid Shoturo plans with photo credits for the AI photo editor for car listings. Plans start at $29.99.",
    url: `${siteUrl}/pricing`,
    dateModified: pageLastModified,
  });
  const faqJsonLd = buildFaqPageSchema(PRICING_FAQ_ITEMS, {
    id: `${siteUrl}/pricing#faqpage`,
    url: `${siteUrl}/pricing`,
    dateModified: pageLastModified,
  });

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd} />

      <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
        <div className={`${MARKETING_SHELL} text-center`}>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Pricing
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3rem]">
            {STATIC_PAGE_HERO.pricing.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {STATIC_PAGE_HERO.pricing.description}
          </p>
          <p className="mx-auto mt-6 inline-flex rounded-full border border-black/[0.08] bg-background px-4 py-2 text-sm text-muted-foreground">
            One-time credit packs · no subscription · no auto-renew
          </p>
          <Suspense fallback={null}>
            <PricingAffiliateBanner />
          </Suspense>
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className={MARKETING_SHELL}>
          <Suspense
            fallback={
              <div className="py-12 text-center">
                <p className="text-muted-foreground">Loading packages...</p>
              </div>
            }
          >
            <PricingCards variant="marketing" showFreeTier />
          </Suspense>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            Every paid plan includes background cleanup, lighting enhancement, 4K export with no
            watermark, and listing-ready downloads. Credits stay on your account until you use them.
          </p>
        </div>
      </section>

      <PricingComparisonTable />

      <section className="w-full py-16 md:py-20">
        <div className={MARKETING_SHELL}>
          <div className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Pricing comparison
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium text-foreground md:text-[2.125rem]">
              Shoturo vs PhotoRoom vs Spyne for car listing photos
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Approximate framing for hosts, private sellers, indie lots, and smaller inventory
              teams. Verify current competitor plans on their sites before you buy—this table is
              for workflow fit, not live price quotes.
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06]">
                    <th className="py-3 pr-4 font-semibold text-foreground">Tool</th>
                    <th className="py-3 pr-4 font-semibold text-foreground">Pricing model</th>
                    <th className="py-3 pr-4 font-semibold text-foreground">
                      Typical cost for 10 listing edits
                    </th>
                    <th className="py-3 font-semibold text-foreground">Free tier</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr className="border-b border-black/[0.06]">
                    <td className="py-3 pr-4 font-medium text-foreground">Shoturo</td>
                    <td className="py-3 pr-4">1 free photo, then paid credit plans</td>
                    <td className="py-3 pr-4">
                      Try 1 photo free; then plans from $29.99 with credits for finished listing
                      edits.
                    </td>
                    <td className="py-3">1 free photo on signup</td>
                  </tr>
                  <tr className="border-b border-black/[0.06]">
                    <td className="py-3 pr-4 font-medium text-foreground">PhotoRoom</td>
                    <td className="py-3 pr-4">Often subscription or mobile credits</td>
                    <td className="py-3 pr-4">Varies by plan—often monthly if you edit regularly</td>
                    <td className="py-3">Limited free exports on some plans</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-foreground">Spyne</td>
                    <td className="py-3 pr-4">Often dealer-oriented plans or custom sales</td>
                    <td className="py-3 pr-4">
                      Usually higher at low volume—built for inventory scale
                    </td>
                    <td className="py-3">Check vendor site for trials</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Most hosts and private sellers start with the Casual host plan; indie lots, flippers,
              and larger fleets pick Semi-pro or Fleet. See{" "}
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
        </div>
      </section>

      <PricingAudienceGuides />
      <PricingSupportSection />
      <PricingFaqs />
      <MarketingCtaBand />
    </div>
  );
}
