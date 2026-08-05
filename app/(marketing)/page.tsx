import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Quote, Star } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { LandingHomeCta } from "@/components/landing/landing-home-cta";
import { LandingHomeFaqs } from "@/components/landing/landing-home-faqs";
import { LandingFeatureStory } from "@/components/landing/landing-feature-story";
import { LandingProofStrip } from "@/components/landing/landing-proof-strip";
import { LandingToolPicker } from "@/components/landing/landing-tool-picker";
import { LandingWorkflowShowcase } from "@/components/landing/landing-workflow-showcase";
import { MarketingProductStage } from "@/components/landing/marketing-product-stage";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { PricingCards } from "@/components/pricing-cards";
import { JsonLd } from "@/components/json-ld";
import { LANDING_FAQ_ITEMS } from "@/lib/faq-data";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { HOME_HERO, HOME_SECTIONS } from "@/lib/seo/problem-hero-copy";
import { LANDING_EXAMPLES } from "@/lib/seo/landing-examples";
import { MARKETING_SOLUTIONS } from "@/lib/marketing-solutions";
import { BILLING_PLANS } from "@/lib/billing";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { HOME_SECTION, HOME_SHELL } from "@/lib/landing-home";

/** YouTube embed for homepage hero demo. */
const HERO_VIDEO_SRC: string | null = "https://www.youtube.com/embed/6fBHpA7n0Go";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

const FEATURED_SOLUTIONS = MARKETING_SOLUTIONS.slice(0, 4);
const FEATURED_TESTIMONIALS = TESTIMONIALS.slice(0, 3);

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "AI Photo Editor and Listing Studio for Car Photography | Shoturo",
    description:
      "AI photo editor and listing studio for car photography. Background remover, photo enhancer, and lighting fixes on real uploads so buyers open the listing. Try 1 photo free — no card required.",
    path: "/",
    ogImage: "/og-image.png",
  }),
  other: {
    "msvalidate.01": "445B496F558FCA640C925E1798F9C504",
  },
};

export default function LandingPage() {
  const sortedPrices = BILLING_PLANS.map((plan) => plan.price).sort((a, b) => a - b);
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
      offerCount: BILLING_PLANS.length,
      lowPrice: String(sortedPrices[0] ?? 29.99),
      highPrice: String(sortedPrices.at(-1) ?? 499.99),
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

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={appJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      {/* Hero */}
      <section className="relative w-full pb-10 pt-10 md:pb-14 md:pt-14">
        <div className={HOME_SHELL}>
          <div className="hero-fade-in max-w-2xl pb-8 pt-6 md:pb-10 md:pt-8">
            <h1 className="text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3.25rem]">
              {HOME_HERO.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {HOME_HERO.subtitle}
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <MarketingCtaLink
                emphasis="home"
                ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
              />
              <Link
                href="#examples"
                className="inline-flex h-11 items-center rounded-full border border-black/10 bg-transparent px-5 text-[15px] font-medium text-foreground transition-colors hover:bg-[#F6F5F2]"
              >
                See examples
              </Link>
            </div>
            <p className="mt-3 text-[13px] text-muted-foreground">1 free photo · no card required</p>
          </div>

          <MarketingProductStage
            className="hero-fade-in"
            frameClassName="aspect-[5/3] w-full sm:aspect-[16/10]"
          >
            {HERO_VIDEO_SRC ? (
              HERO_VIDEO_SRC.includes("youtube") || HERO_VIDEO_SRC.includes("youtu.be") ? (
                <iframe
                  src={HERO_VIDEO_SRC.includes("embed") ? HERO_VIDEO_SRC : "https://www.youtube.com/embed/6fBHpA7n0Go"}
                  title="Shoturo demo"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={HERO_VIDEO_SRC}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                  aria-label="Shoturo demo"
                />
              )
            ) : (
              <BeforeAfterSlider
                beforeSrc="/demo/before.webp"
                afterSrc="/demo/after.webp"
                beforeLabel="Before"
                afterLabel="After"
                imageLoading="eager"
                priority
                sizes="(min-width: 1280px) 1280px, 100vw"
                quality={90}
                variant="home"
              />
            )}
          </MarketingProductStage>
        </div>
      </section>

      <LandingProofStrip />

      <LandingToolPicker />

      {/* Product stories */}
      <section id="examples" className={HOME_SECTION.band}>
        <div className={`${HOME_SHELL} space-y-20 md:space-y-28`}>
          <div className={HOME_SECTION.header}>
            <p className={HOME_SECTION.eyebrow}>{HOME_SECTIONS.examples.kicker}</p>
            <h2 className={HOME_SECTION.title}>{HOME_SECTIONS.examples.title}</h2>
            <p className={HOME_SECTION.body}>{HOME_SECTIONS.examples.description}</p>
          </div>

          <LandingFeatureStory
            eyebrow="Background"
            title={LANDING_EXAMPLES[0].label}
            body={LANDING_EXAMPLES[0].caption}
            beforeSrc={LANDING_EXAMPLES[0].beforeSrc}
            afterSrc={LANDING_EXAMPLES[0].afterSrc}
          />
          <LandingFeatureStory
            eyebrow="Lighting"
            title={LANDING_EXAMPLES[1].label}
            body={LANDING_EXAMPLES[1].caption}
            beforeSrc={LANDING_EXAMPLES[1].beforeSrc}
            afterSrc={LANDING_EXAMPLES[1].afterSrc}
            reverse
          />
          <LandingFeatureStory
            eyebrow="Consistency"
            title={LANDING_EXAMPLES[2].label}
            body={LANDING_EXAMPLES[2].caption}
            beforeSrc={LANDING_EXAMPLES[2].beforeSrc}
            afterSrc={LANDING_EXAMPLES[2].afterSrc}
          />
        </div>
      </section>

      {/* Testimonials — 3 strong */}
      <section id="testimonials" className={HOME_SECTION.bandWarm}>
        <div className={HOME_SHELL}>
          <div className={HOME_SECTION.header}>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-foreground text-foreground"
                    aria-hidden
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {TESTIMONIAL_RATING} · Trusted by car sellers and Turo hosts
              </span>
            </div>
            <h2 className={HOME_SECTION.title}>{HOME_SECTIONS.testimonials.title}</h2>
            <p className={HOME_SECTION.body}>{HOME_SECTIONS.testimonials.description}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURED_TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="rounded-2xl border border-black/[0.06] bg-background p-5 md:p-6"
              >
                <Quote className="mb-4 h-5 w-5 text-muted-foreground/40" aria-hidden />
                <p className="text-[15px] leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-5 flex items-center gap-3">
                  <Image
                    src={t.avatar}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <cite className="not-italic">
                      <Link
                        href={t.turoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-foreground hover:underline"
                      >
                        {t.name}
                      </Link>
                    </cite>
                    <span className="block text-xs text-muted-foreground">{t.role}</span>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
          <div className="mt-8">
            <Link
              href="/testimonials"
              className="text-sm font-medium text-foreground underline underline-offset-4"
            >
              Read all customer stories
            </Link>
          </div>
        </div>
      </section>

      {/* Pain band */}
      <section className={HOME_SECTION.bandPlain}>
        <div className={HOME_SHELL}>
          <h2 className="max-w-2xl text-balance text-[1.75rem] font-medium leading-[1.15] tracking-tight text-foreground md:text-[2.125rem]">
            {HOME_SECTIONS.painBand.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {HOME_SECTIONS.painBand.description}
          </p>
        </div>
      </section>

      {/* How it works — tabs */}
      <section id="product" className={HOME_SECTION.bandWarm}>
        <div className={HOME_SHELL}>
          <div className={HOME_SECTION.header}>
            <p className={HOME_SECTION.eyebrow}>{HOME_SECTIONS.howItWorks.kicker}</p>
            <h2 className={HOME_SECTION.title}>{HOME_SECTIONS.howItWorks.title}</h2>
          </div>
          <LandingWorkflowShowcase />
        </div>
      </section>

      {/* Use cases — compact bento */}
      <section id="use-cases" className={HOME_SECTION.band}>
        <div className={HOME_SHELL}>
          <div className={HOME_SECTION.header}>
            <p className={HOME_SECTION.eyebrow}>{HOME_SECTIONS.useCases.kicker}</p>
            <h2 className={HOME_SECTION.title}>{HOME_SECTIONS.useCases.title}</h2>
            <p className={HOME_SECTION.body}>{HOME_SECTIONS.useCases.description}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {FEATURED_SOLUTIONS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group overflow-hidden rounded-2xl border border-black/[0.1] bg-background transition-colors hover:border-black/20 hover:bg-[#F6F5F2]/50"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    width={1200}
                    height={750}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    sizes="(min-width: 640px) 50vw, 100vw"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-medium text-foreground">{item.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  <span className="mt-4 inline-flex text-sm font-medium text-foreground">
                    Explore →
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            Also for indie lots, flippers, dealerships, and studios.{" "}
            <Link href="/use-cases" className="font-medium text-foreground underline underline-offset-4">
              See all use cases
            </Link>
            {" · "}
            <Link href="/tools" className="font-medium text-foreground underline underline-offset-4">
              Tools
            </Link>
            {" · "}
            <Link href="/platforms" className="font-medium text-foreground underline underline-offset-4">
              Platforms
            </Link>
            {" · "}
            <Link href="/compare" className="font-medium text-foreground underline underline-offset-4">
              Compare
            </Link>
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className={HOME_SECTION.bandWarm}>
        <div className={HOME_SHELL}>
          <div className={HOME_SECTION.header}>
            <p className={HOME_SECTION.eyebrow}>{HOME_SECTIONS.pricing.kicker}</p>
            <h2 className={HOME_SECTION.title}>{HOME_SECTIONS.pricing.title}</h2>
            <p className={HOME_SECTION.body}>{HOME_SECTIONS.pricing.description}</p>
          </div>
          <PricingCards />
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            Try 1 photo free, then one-time plans with photo credits — no subscription. Cleaner listing photos for Turo,
            private sales, and marketplaces.{" "}
            <Link href="/pricing" className="font-medium text-foreground underline underline-offset-4">
              Full pricing details
            </Link>
          </p>
        </div>
      </section>

      <LandingHomeFaqs />
      <LandingHomeCta />
    </div>
  );
}
