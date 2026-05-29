import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Quote, Star } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { LandingCta } from "@/components/landing-cta";
import { LandingFaqs } from "@/components/landing-faqs";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
  MARKETING_PRIMARY_CTA_SHELL,
} from "@/components/marketing-cta-link";
import { MarketingPricingPreview } from "@/components/marketing-pricing-preview";
import { JsonLd } from "@/components/json-ld";
import { LANDING_FAQ_ITEMS } from "@/lib/faq-data";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { cn } from "@/lib/utils";

const HERO_VIDEO_SRC: string | null = null;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

/** Matches Start Creating (`LandingCta`): same max width + horizontal padding as that block. */
const MARKETING_HERO_CTA_STACK =
  "mx-auto flex w-full max-w-3xl flex-col items-center gap-3 px-4 md:px-8";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "AI Photo Editor for Car Listings | Shoturo",
    description:
      "AI photo editor for car listings. Upload real car photos and turn them into cleaner listing images for Turo, classifieds, marketplaces, dealer inventory, and private sales.",
    path: "/",
    ogImage: "/og-image.png",
  }),
  other: {
    "msvalidate.01": "445B496F558FCA640C925E1798F9C504",
  },
};

export default function LandingPage() {
  const toolPages = getToolPages();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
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
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: TESTIMONIAL_RATING,
      reviewCount: TESTIMONIALS.length,
    },
    offers: {
      "@type": "Offer",
      price: "29.99",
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
    <div className="landing-grid relative min-h-screen overflow-hidden bg-background">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={appJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <div className="hero-orb hidden md:block left-[-8rem] top-24 h-72 w-72 bg-cyan-200" />
      <div className="hero-orb hidden md:block right-[-6rem] top-32 h-80 w-80 bg-amber-200" />

      <section className="relative w-full pt-14 pb-16 md:pt-20 md:pb-20 lg:pt-24 lg:pb-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="text-center mb-8 lg:mb-10">
            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Car listing photos that sell at first sight.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Shoturo is an AI photo editor built for car listings. Speed up your workflow and create
              listing-ready images that stay true to your real vehicle—from $29.99.
            </p>
            <div className={cn("mt-8", MARKETING_HERO_CTA_STACK)}>
              <div className={MARKETING_PRIMARY_CTA_SHELL}>
                <MarketingCtaLink emphasis="hero" ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL} />
              </div>
              <p className="mx-auto max-w-md text-center text-[12px] font-normal text-muted-foreground md:max-w-lg">
                For Turo, classifieds, marketplaces, dealer inventory, and private sales.
              </p>
              <Link
                href="/use-cases"
                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                See listing photo use cases
              </Link>
            </div>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border shadow-2xl lg:rounded-2xl bg-muted/30">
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
                  sizes="(min-width: 1024px) 896px, 100vw"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="testimonials" className="relative w-full py-16 md:py-24 lg:py-28">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <div className="mb-4 inline-flex flex-col items-center gap-2 sm:flex-row sm:gap-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
                ))}
              </div>
              <span className="text-sm font-medium text-muted-foreground sm:ml-2">
                {TESTIMONIAL_RATING} — Trusted by car sellers and Turo hosts
              </span>
            </div>
            <h2 className="text-2xl font-bold text-foreground md:text-4xl">
              What sellers say
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              Real proof from car sellers and hosts who want cleaner listing photos
              without another photo shoot.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <blockquote
                key={i}
                className="rounded-2xl border border-border bg-card p-6 md:p-8"
              >
                <Quote className="h-8 w-8 text-muted-foreground/40 mb-4" />
                <p className="italic text-foreground leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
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
                        className="font-semibold text-foreground hover:underline"
                      >
                        {t.name}
                      </Link>
                    </cite>
                    <span className="text-muted-foreground"> - {t.role}</span>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
          <h2 className="text-2xl font-bold text-foreground md:text-3xl">
            Create cleaner car photos that help listings sell.
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The bottleneck is usually not taking the photo. It is making the photo look
            clean, bright, and ready to publish. Shoturo helps you fix the part that
            hurts car listings fastest: presentation.
          </p>
        </div>
      </section>

      <section id="product" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              How it works
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Fast background and lighting edits for real car photos.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8">
            {LANDING_CORE_STEPS.map((item) => (
              <article key={item.title} className="overflow-hidden rounded-xl border border-border bg-card">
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

      <section id="tools" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Tools
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Start with the car-photo jobs that matter most
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {toolPages.map((page) => (
              <article key={page.slug} className="rounded-xl border border-border bg-card p-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Tool
                </p>
                <h3 className="mt-3 text-lg font-semibold text-foreground">{page.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {page.metaDescription}
                </p>
                <Link
                  href={page.path}
                  className="mt-6 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Explore page
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="use-cases" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Use cases
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Turo-first listing photos—then online and marketplace sales
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <article className="rounded-xl border border-border bg-card p-6">
              <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted/20">
                <Image
                  src="/locations/rickenbacker-improved.webp"
                  alt="Car photo improved for a Turo listing"
                  width={1200}
                  height={900}
                  className="h-full w-full object-cover"
                  sizes="(min-width: 768px) 33vw, 100vw"
                />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">Turo hosts</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Create cleaner hero angles for Turo without reshooting the car every time
                you want a better listing.
              </p>
              <Link
                href="/platforms/turo"
                className="mt-6 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
              >
                Explore use case
              </Link>
            </article>
            <article className="rounded-xl border border-border bg-card p-6">
              <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted/20">
                <Image
                  src="/locations/miami-beach-improved.webp"
                  alt="Car photo improved for selling a car online"
                  width={1200}
                  height={900}
                  className="h-full w-full object-cover"
                  sizes="(min-width: 768px) 33vw, 100vw"
                />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">Sell a car online</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Turn ordinary driveway or parking-lot photos into cleaner car listing
                images for resale sites and classified listings.
              </p>
              <Link
                href="/use-cases/sell-car-online"
                className="mt-6 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
              >
                Explore use case
              </Link>
            </article>
            <article className="rounded-xl border border-border bg-card p-6">
              <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted/20">
                <Image
                  src="/locations/design-district-improved.webp"
                  alt="Car photo improved for Facebook Marketplace"
                  width={1200}
                  height={900}
                  className="h-full w-full object-cover"
                  sizes="(min-width: 768px) 33vw, 100vw"
                />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">Marketplace listings</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Clean up car photos for Facebook Marketplace, eBay, and other places
                where buyers judge the listing from the first image.
              </p>
              <Link
                href="/platforms/facebook-marketplace"
                className="mt-6 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
              >
                Explore use case
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section id="platforms" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Platforms
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Better car photos for the places people actually shop
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/platforms/turo" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">Turo</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Cleaner hero shots and listing photos for hosts.
              </p>
            </Link>
            <Link href="/platforms/facebook-marketplace" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">Facebook Marketplace</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Faster upgrades for local car listings and resale photos.
              </p>
            </Link>
            <Link href="/platforms/ebay" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">eBay</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Cleaner resale photos without a slower editing workflow.
              </p>
            </Link>
            <Link href="/use-cases/sell-car-online" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">Private sale</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Better-looking car photos for classified listings and one-off sales.
              </p>
            </Link>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Shoturo is built around one simple job: make real car photos look more
            professional before you publish them.
            <Link href="/product" className="ml-1 text-foreground underline underline-offset-4">
              See how it works
            </Link>
            .
          </p>
        </div>
      </section>

      <section id="pricing" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Pricing
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Simple pricing. No subscription pressure.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Buy credits when you need them and use them across your car-photo editing
              workflow.
            </p>
          </div>
          <MarketingPricingPreview />
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            Better car photos can make listings feel more trustworthy when you list on Turo,
            sell a car online, or post on marketplaces like Facebook Marketplace and eBay.
          </p>
        </div>
      </section>

      <section id="compare" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Compare
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Compare Shoturo with the automotive tools buyers research most
            </h2>
            <p className="mt-4 text-muted-foreground">
              See how Shoturo differs from other automotive listing tools when your goal is
              cleaner real-photo editing for Turo, online car sales, and marketplace listings.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredComparePages.map((page) => (
              <Link key={page.slug} href={`/compare/${page.slug}`} className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
                <h3 className="font-semibold text-foreground">Shoturo vs {page.competitorName}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {page.tldr}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/compare" className="text-sm font-medium text-foreground underline underline-offset-4">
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
