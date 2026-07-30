import type { Metadata } from "next";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { Suspense } from "react";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { JsonLd } from "@/components/json-ld";
import { PricingAffiliateBanner } from "@/components/pricing-affiliate-banner";
import { PricingAudienceGuides } from "@/components/pricing-audience-guides";
import { PricingCards } from "@/components/pricing-cards";
import { PricingFaqs } from "@/components/pricing-faqs";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { PRICING_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { MARKETING_SOLUTIONS } from "@/lib/marketing-solutions";
import { normalizeSeoDate } from "@/lib/seo/freshness";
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
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd} />
      <MarketingInteriorHero
        variant="inline"
        className="mx-auto"
        title={STATIC_PAGE_HERO.pricing.title}
        description={STATIC_PAGE_HERO.pricing.description}
        meta={
          <Suspense fallback={null}>
            <PricingAffiliateBanner />
          </Suspense>
        }
      />

      <div className="mx-auto mt-14 w-full">
        <p className="text-center text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground mb-6">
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
        Better car photos help listings feel more trustworthy for Turo hosts, private sales,
        marketplaces, indie lots, flippers, dealership desks, and studio clients.
      </p>

      <PricingAudienceGuides />

      <section className="mx-auto max-w-5xl pb-8">
        <div className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Pricing comparison
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium text-foreground md:text-[2.125rem]">
            Shoturo vs PhotoRoom vs Spyne for car listing photos
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Approximate framing for hosts, private sellers, indie lots, and smaller inventory teams.
            Verify current competitor plans on their sites before you buy—this table is for workflow
            fit, not live price quotes.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-black/[0.06]">
                  <th className="py-3 pr-4 font-semibold text-foreground">Tool</th>
                  <th className="py-3 pr-4 font-semibold text-foreground">Pricing model</th>
                  <th className="py-3 pr-4 font-semibold text-foreground">Typical cost for 10 listing edits</th>
                  <th className="py-3 font-semibold text-foreground">Free tier</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-black/[0.06]">
                  <td className="py-3 pr-4 font-medium text-foreground">Shoturo</td>
                  <td className="py-3 pr-4">1 free photo, then paid credit plans</td>
                  <td className="py-3 pr-4">
                    Try 1 photo free; then plans from $29.99 with credits for finished listing edits.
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
                  <td className="py-3 pr-4">Usually higher at low volume—built for inventory scale</td>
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
      </section>

      <section className="mx-auto max-w-5xl pb-8">
        <div className="rounded-2xl border border-black/[0.06] bg-[#F6F5F2] p-6 md:p-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Compare and plan
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium text-foreground md:text-[2.125rem]">
            Use pricing with the workflow that matches your listing volume
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Shoturo works best when you already have real vehicle photos and need a
            faster way to improve presentation. Match credits to the audience workflow you run.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MARKETING_SOLUTIONS.map((solution) => (
              <Link
                key={solution.id}
                href={solution.href}
                className="rounded-2xl border border-black/[0.1] bg-background p-5 transition-colors hover:border-black/20 hover:bg-white"
              >
                <h3 className="text-base font-medium text-foreground">{solution.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {solution.navDescription}
                </p>
                <span className="mt-4 inline-flex text-sm font-medium text-foreground">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PricingFaqs />
    </div>
  );
}
