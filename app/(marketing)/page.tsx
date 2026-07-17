import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Quote, Star } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { DeferredBeforeAfterSlider } from "@/components/deferred-before-after-slider";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { LandingCta } from "@/components/landing-cta";
import { LandingFaqs } from "@/components/landing-faqs";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { MarketingPricingPreview } from "@/components/marketing-pricing-preview";
import { JsonLd } from "@/components/json-ld";
import { LANDING_FAQ_ITEMS } from "@/lib/faq-data";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { HOME_HERO, HOME_SECTIONS } from "@/lib/seo/problem-hero-copy";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import { LANDING_EXAMPLES } from "@/lib/seo/landing-examples";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { CREDIT_TOP_UP_PLANS } from "@/lib/credit-packs";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { MARKETING_SECTION } from "@/lib/marketing-section";

/** Set to a `/public` mp4/webm path when a short product walkthrough is ready. */
const HERO_VIDEO_SRC: string | null = null;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "AI Photo Editor for Car Listings | Shoturo",
    description:
      "AI photo editor for car listings. Upload real car photos and turn them into cleaner listing images for Turo, classifieds, marketplaces, dealer inventory, and private sales—from $29.99.",
    path: "/",
    ogImage: "/og-image.png",
  }),
  other: {
    "msvalidate.01": "445B496F558FCA640C925E1798F9C504",
  },
};

export default function LandingPage() {
  const toolPages = getToolPages();
  const sortedPrices = CREDIT_TOP_UP_PLANS.map((plan) => plan.price).sort((a, b) => a - b);
  const pageLastModified = normalizeSeoDate(MARKETING_SEO_LAST_UPDATED);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    dateModified: pageLastModified,
    mainEntity: LANDING_FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Shoturo",
    applicationCategory: "PhotoEditingApplication",
    operatingSystem: "Web",
    url: SITE_URL,
    dateModified: pageLastModified,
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
      url: `${SITE_URL}/pricing`,
    },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
    ],
  };
  const featuredComparePages = getAllComparePages().filter((page) =>
    [
      "shoturo-vs-spyne",
      "shoturo-vs-car-studio-ai",
      "shoturo-vs-autofox",
      "shoturo-vs-motorcut",
    ].includes(page.slug)
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={appJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      {/* Photo-first hero: brand + one H1 + one line + CTA, then edge-to-edge product visual */}
      <section className="relative w-full pt-16 md:pt-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="hero-fade-in max-w-2xl pb-10 pt-8 md:pb-12 md:pt-12">
            <p className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              shoturo
            </p>
            <h1 className="mt-6 text-balance text-3xl font-semibold leading-[1.15] tracking-tight text-foreground md:text-5xl">
              {HOME_HERO.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {HOME_HERO.subtitle}
            </p>
            <div className="mt-8 flex flex-col items-start gap-3">
              <MarketingCtaLink emphasis="hero" ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL} />
              <p className="text-[13px] text-muted-foreground">From $29.99 · No subscription</p>
            </div>
          </div>
        </div>
        <div className="w-full border-y border-border bg-muted/30">
          <div className="mx-auto max-w-[1400px]">
            <div className="aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] lg:aspect-[21/9] lg:max-h-[min(72vh,720px)]">
              {HERO_VIDEO_SRC ? (
                <video
                  src={HERO_VIDEO_SRC}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                  aria-label="Shoturo demo"
                />
              ) : (
                <BeforeAfterSlider
                  beforeSrc="/demo/before.webp"
                  afterSrc="/demo/after.webp"
                  beforeLabel="Before"
                  afterLabel="After"
                  imageLoading="eager"
                  priority
                  sizes="100vw"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="examples" className={MARKETING_SECTION.band}>
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.examples.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.examples.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.examples.description}</p>
          </div>
          <div className="grid gap-10 md:grid-cols-3">
            {LANDING_EXAMPLES.map((example) => (
              <article key={example.id} className="flex flex-col gap-3">
                <p className="text-sm font-medium text-foreground">{example.label}</p>
                <div className="aspect-[4/3] overflow-hidden border border-border bg-muted/30">
                  <DeferredBeforeAfterSlider
                    beforeSrc={example.beforeSrc}
                    afterSrc={example.afterSrc}
                    beforeLabel="Before"
                    afterLabel="After"
                    sizes="(min-width: 768px) 33vw, 100vw"
                  />
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{example.caption}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="relative w-full py-14 md:py-16">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-foreground text-foreground" aria-hidden />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {TESTIMONIAL_RATING} — Trusted by car sellers and Turo hosts
              </span>
            </div>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.testimonials.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.testimonials.description}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <blockquote key={i} className={MARKETING_SECTION.tileMuted}>
                <Quote className="mb-4 h-6 w-6 text-muted-foreground/50" />
                <p className="leading-relaxed text-foreground">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-4 flex items-center gap-3">
                  <Image
                    src={t.avatar}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <cite className="not-italic">
                      <Link
                        href={t.turoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-foreground hover:underline"
                      >
                        {t.name}
                      </Link>
                    </cite>
                    <span className="text-muted-foreground"> — {t.role}</span>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className={MARKETING_SECTION.bandMuted}>
        <div className="container mx-auto max-w-3xl px-4 md:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            {HOME_SECTIONS.painBand.title}
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            {HOME_SECTIONS.painBand.description}
          </p>
        </div>
      </section>

      <section id="product" className="w-full py-14 md:py-16">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.howItWorks.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.howItWorks.title}</h2>
          </div>
          <div className="grid grid-cols-1 gap-8">
            {LANDING_CORE_STEPS.map((item) => (
              <article key={item.title} className="overflow-hidden border border-border">
                <div className="border-b border-border p-6 pb-4">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Image
                  src={item.imageMobile}
                  alt={item.alt}
                  width={800}
                  height={600}
                  className="block h-auto w-full object-cover md:hidden"
                  sizes="100vw"
                  loading="lazy"
                />
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={800}
                  height={600}
                  className="hidden h-auto w-full object-cover md:block"
                  sizes="(min-width: 768px) min(80vw, 800px), 100vw"
                  loading="lazy"
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="tools" className={MARKETING_SECTION.bandMuted}>
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.tools.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.tools.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.tools.description}</p>
          </div>
          <ul className="grid gap-3 md:grid-cols-3">
            {toolPages.map((page) => (
              <li key={page.slug}>
                <Link href={page.path} className={`block h-full ${MARKETING_SECTION.tile}`}>
                  <h3 className="font-semibold text-foreground">{page.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {page.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="use-cases" className="w-full py-14 md:py-16">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.useCases.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.useCases.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.useCases.description}</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {(
              [
                {
                  href: "/platforms/turo",
                  src: "/locations/rickenbacker-improved.webp",
                  alt: "Car photo improved for a Turo listing",
                  title: "Turo hosts",
                  body: "Create cleaner hero angles for Turo without reshooting the car every time you want a better listing.",
                },
                {
                  href: "/use-cases/sell-car-online",
                  src: "/locations/miami-beach-improved.webp",
                  alt: "Car photo improved for selling a car online",
                  title: "Sell a car online",
                  body: "Turn ordinary driveway or parking-lot photos into cleaner car listing images for resale sites and classified listings.",
                },
                {
                  href: "/platforms/facebook-marketplace",
                  src: "/locations/design-district-improved.webp",
                  alt: "Car photo improved for Facebook Marketplace",
                  title: "Marketplace listings",
                  body: "Clean up car photos for Facebook Marketplace, eBay, and other places where buyers judge the listing from the first image.",
                },
              ] as const
            ).map((item) => (
              <article key={item.href}>
                <div className="aspect-[4/3] overflow-hidden border border-border bg-muted/20">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={1200}
                    height={900}
                    className="h-full w-full object-cover"
                    sizes="(min-width: 768px) 33vw, 100vw"
                  />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                <Link
                  href={item.href}
                  className="mt-4 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Explore use case
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="platforms" className={MARKETING_SECTION.bandMuted}>
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.platforms.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.platforms.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.platforms.description}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                {
                  href: "/platforms/turo",
                  title: "Turo",
                  body: "Cleaner hero shots and listing photos for hosts.",
                },
                {
                  href: "/platforms/facebook-marketplace",
                  title: "Facebook Marketplace",
                  body: "Faster upgrades for local car listings and resale photos.",
                },
                {
                  href: "/platforms/ebay",
                  title: "eBay",
                  body: "Cleaner resale photos without a slower editing workflow.",
                },
                {
                  href: "/use-cases/sell-car-online",
                  title: "Private sale",
                  body: "Better-looking car photos for classified listings and one-off sales.",
                },
              ] as const
            ).map((item) => (
              <Link key={item.href} href={item.href} className={MARKETING_SECTION.tile}>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              </Link>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            Shoturo is built around one simple job: make real car photos look more professional
            before you publish them.{" "}
            <Link href="/product" className="text-foreground underline underline-offset-4">
              See how it works
            </Link>
            .
          </p>
        </div>
      </section>

      <section id="pricing" className="w-full py-14 md:py-16">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.pricing.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.pricing.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.pricing.description}</p>
          </div>
          <MarketingPricingPreview />
          <p className="mt-8 max-w-2xl text-sm text-muted-foreground">
            Better car photos can make listings feel more trustworthy when you list on Turo, sell a
            car online, or post on marketplaces like Facebook Marketplace and eBay.
          </p>
        </div>
      </section>

      <section id="compare" className={MARKETING_SECTION.bandMuted}>
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>{HOME_SECTIONS.compare.kicker}</p>
            <h2 className={MARKETING_SECTION.title}>{HOME_SECTIONS.compare.title}</h2>
            <p className={MARKETING_SECTION.description}>{HOME_SECTIONS.compare.description}</p>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {featuredComparePages.map((page) => (
              <Link key={page.slug} href={`/compare/${page.slug}`} className={MARKETING_SECTION.tile}>
                <h3 className="font-semibold text-foreground">
                  {page.heroTitle ?? `Shoturo vs ${page.competitorName}`}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{page.tldr}</p>
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <Link
              href="/compare"
              className="text-sm font-medium text-foreground underline underline-offset-4"
            >
              Explore all compare pages
            </Link>
          </div>
        </div>
      </section>

      <LandingFaqs />
      <LandingCta />
    </div>
  );
}
