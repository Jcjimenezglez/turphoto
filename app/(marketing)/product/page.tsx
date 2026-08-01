import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { JsonLd } from "@/components/json-ld";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { SolutionFaqSection } from "@/components/marketing-seo/solution-faq-section";
import { DeferredHomeGallery } from "@/components/deferred-home-gallery";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { SolutionPageHero } from "@/components/marketing-seo/solution-page-hero";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import {
  getToolPages,
  getUseCasePages,
  MARKETING_SEO_LAST_UPDATED,
} from "@/lib/seo/marketing-pages";
import { PRODUCT_FAQ_ITEMS } from "@/lib/faq-data";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import {
  buildFaqPageSchema,
  buildHowToSchema,
  buildProductSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";
import { getSiteUrl } from "@/lib/site-url";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
import { getHubExamples } from "@/lib/seo/page-visuals";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Photo Editor for Car Listings — How It Works | Shoturo",
  description:
    "AI photo editor for car listings: try 1 photo free, then improve background and lighting on your upload without waiting on a photographer. Plans from $29.99.",
  path: "/product",
  ogImage: "/demo/after.webp",
});

export default function ProductPage() {
  const siteUrl = getSiteUrl();
  const pageLastModified = normalizeSeoDate(MARKETING_SEO_LAST_UPDATED);
  const toolPages = getToolPages();
  const useCasePages = getUseCasePages();
  const featuredComparePages = getAllComparePages().filter((page) =>
    ["shoturo-vs-spyne", "shoturo-vs-autofox", "shoturo-vs-motorcut", "shoturo-vs-car-studio-ai"].includes(page.slug)
  );
  const hubExamples = getHubExamples("/tools") ?? [];
  const heroImages = hubExamples
    .flatMap((example) => [example.afterImage, example.beforeImage])
    .filter((src): src is string => Boolean(src));

  const softwareJsonLd = buildSoftwareApplicationSchema({
    name: "Shoturo",
    path: "/product",
    description:
      "AI photo editor for car listings: try 1 photo free on signup, then improve background and lighting on real uploads. Plans from $29.99.",
    dateModified: pageLastModified,
  });
  const productJsonLd = buildProductSchema({
    id: `${siteUrl}/product#product`,
    name: "Shoturo AI photo editor for car listings",
    description:
      "AI photo editor for Turo hosts, private sellers, and marketplace listings—try 1 photo free, then paid plans from $29.99.",
    url: `${siteUrl}/product`,
    dateModified: pageLastModified,
  });
  const faqJsonLd = buildFaqPageSchema(PRODUCT_FAQ_ITEMS, {
    id: `${siteUrl}/product#faqpage`,
    url: `${siteUrl}/product`,
    dateModified: pageLastModified,
  });
  const howToJsonLd = buildHowToSchema("/product", LANDING_CORE_STEPS, {
    name: "How to edit car listing photos with Shoturo",
    description:
      "Shoot once with your phone (or reuse a usable shot), upload to Shoturo, improve background and lighting, and download a listing-ready image—no photographer required.",
  });

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd data={howToJsonLd} />
      <SolutionPageHero
        kicker="Product"
        title={STATIC_PAGE_HERO.product.title}
        description={STATIC_PAGE_HERO.product.description}
        heroImages={heroImages}
      />
      <section className="w-full pb-12 md:pb-16">
        <div className={MARKETING_SHELL}>
          <DeferredHomeGallery />
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{STATIC_PAGE_HERO.productSteps.kicker}</p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {STATIC_PAGE_HERO.productSteps.title}
            </h2>
            <div className="mt-6 flex justify-start">
              <MarketingCtaLink emphasis="home" />
            </div>
          </div>
          <div className="grid gap-8 grid-cols-1">
            {LANDING_CORE_STEPS.map((item) => (
              <article key={item.title} className="overflow-hidden rounded-2xl border border-black/[0.06] bg-background">
                <div className="border-b border-black/[0.06] p-6 pb-4">
                  <h3 className="font-medium text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Image
                  src={item.imageMobile}
                  alt={item.alt}
                  width={800}
                  height={600}
                  className="w-full h-auto object-cover block md:hidden"
                  sizes="100vw"
                  loading="lazy"
                />
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={800}
                  height={600}
                  className="w-full h-auto object-cover hidden md:block"
                  sizes="(min-width: 768px) min(80vw, 800px), 100vw"
                  loading="lazy"
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Tools</p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Start with the tool that matches the job
            </h2>
            <div className="mt-6 flex justify-start">
              <MarketingCtaLink emphasis="home" />
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {toolPages.map((page) => (
              <article
                key={page.slug}
                className="rounded-2xl border border-black/[0.1] bg-background p-5 transition-colors hover:border-black/20"
              >
                <h3 className="text-base font-medium text-foreground">{page.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {page.metaDescription}
                </p>
                <Link
                  href={page.path}
                  className="mt-5 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Explore tool
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Use cases
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Built for hosts, sellers, lots, and studios who already have the photos
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {useCasePages.map((page) => (
              <article
                key={page.slug}
                className="overflow-hidden rounded-2xl border border-black/[0.1] bg-background transition-colors hover:border-black/20"
              >
                <Image
                  src={page.examples[0]?.afterImage ?? "/what-you-get/improved.webp"}
                  alt={page.examples[0]?.alt ?? page.title}
                  width={1200}
                  height={900}
                  className="aspect-[16/10] w-full object-cover"
                  sizes="(min-width: 1024px) 360px, 100vw"
                />
                <div className="p-5">
                  <h3 className="text-base font-medium text-foreground">{page.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {page.metaDescription}
                  </p>
                  <Link
                    href={page.path}
                    className="mt-4 inline-flex text-sm font-medium text-foreground"
                  >
                    Explore →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Compare
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              How Shoturo compares to other car listing tools
            </h2>
            <p className="mt-4 text-muted-foreground md:text-lg">
              These are the tools people research most when comparing AI car photo workflows for
              Turo, online sales, and marketplaces.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {featuredComparePages.map((page) => (
              <article
                key={page.slug}
                className="rounded-2xl border border-black/[0.1] bg-background p-5 transition-colors hover:border-black/20"
              >
                <h3 className="text-base font-medium text-foreground">Shoturo vs {page.competitorName}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {page.metaDescription}
                </p>
                <Link
                  href={`/compare/${page.slug}`}
                  className="mt-4 inline-flex text-sm font-medium text-foreground"
                >
                  Explore →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SolutionFaqSection
        items={PRODUCT_FAQ_ITEMS}
        path="/product"
        lastUpdated={MARKETING_SEO_LAST_UPDATED}
      />
      <MarketingCtaBand />
    </div>
  );
}
