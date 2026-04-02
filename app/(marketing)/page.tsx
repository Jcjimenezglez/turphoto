import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Quote, Star } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { LandingCta } from "@/components/landing-cta";
import { LandingFaqs } from "@/components/landing-faqs";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingPricingPreview } from "@/components/marketing-pricing-preview";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import {
  getToolPages,
  getUseCasePages,
} from "@/lib/seo/marketing-pages";

const HERO_VIDEO_SRC: string | null = null;

const USE_CASE_LABELS = [
  { title: "Cars", description: "Turo, resale, and dealership-style listings" },
  { title: "Clothing", description: "Catalog and storefront product images" },
  { title: "Furniture", description: "Marketplace and ecommerce listings" },
  { title: "Food", description: "Menus, delivery apps, and digital catalogs" },
  { title: "Jewelry", description: "Small-item listings that need cleaner presentation" },
] as const;

export const metadata: Metadata = {
  title: "Shoturo - AI Photo Editor | Professional Listing Photos",
  description:
    "Transform product and listing photos into cleaner, more professional images with AI background replacement and lighting enhancement.",
  other: {
    "msvalidate.01": "445B496F558FCA640C925E1798F9C504",
  },
};

export default function LandingPage() {
  const toolPages = getToolPages();
  const useCasePages = getUseCasePages();

  return (
    <div className="landing-grid relative min-h-screen overflow-hidden bg-background">
      <div className="hero-orb hidden md:block left-[-8rem] top-24 h-72 w-72 bg-cyan-200" />
      <div className="hero-orb hidden md:block right-[-6rem] top-32 h-80 w-80 bg-amber-200" />

      <section className="relative w-full pt-14 pb-16 md:pt-20 md:pb-20 lg:pt-24 lg:pb-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="text-center mb-8 lg:mb-10">
            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              AI photo editor for product and listing photos.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg">
              Upload a real photo, change the background, improve the lighting, and
              download a cleaner image that is ready for your storefront, marketplace,
              or listing page.
            </p>
            <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2">
              {USE_CASE_LABELS.map((item) => (
                <span
                  key={item.title}
                  className="rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground md:text-sm"
                >
                  <strong className="text-foreground">{item.title}</strong> - {item.description}
                </span>
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <MarketingCtaLink
                className="min-h-[52px] inline-flex items-center justify-center gap-2 px-10 text-base shadow-lg shadow-primary/20"
                size="lg"
                showArrow
              />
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
                  beforeLabel="Photo uploaded"
                  afterLabel="Photo improved"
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
            <div className="inline-flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
              ))}
              <span className="ml-2 text-sm font-medium text-muted-foreground">
                {TESTIMONIAL_RATING} - Trusted by sellers and Turo hosts
              </span>
            </div>
            <h2 className="text-2xl font-bold text-foreground md:text-4xl">
              Real proof from Shoturo&apos;s strongest vertical
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              Shoturo&apos;s live proof today is strongest in car listings and Turo. The
              pivot keeps that credibility while broadening the site to product and
              listing-photo workflows.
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
            Create pro visuals that help listings sell.
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The bottleneck is usually not getting a photo. It is getting a photo that
            looks clean, bright, and ready to publish. Shoturo helps you fix the part
            that hurts conversion fastest: presentation.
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
              Fast background and lighting edits without the clutter.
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
              Start with the highest-intent workflows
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
              Built for selling workflows, not bloated editing suites
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {useCasePages.map((page) => (
              <article key={page.slug} className="rounded-xl border border-border bg-card p-6">
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted/20">
                  <Image
                    src={page.examples[0]?.afterImage ?? "/what-you-get/improved.webp"}
                    alt={page.examples[0]?.alt ?? page.title}
                    width={1200}
                    height={900}
                    className="h-full w-full object-cover"
                    sizes="(min-width: 768px) 33vw, 100vw"
                  />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{page.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {page.metaDescription}
                </p>
                <Link
                  href={page.path}
                  className="mt-6 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Explore use case
                </Link>
              </article>
            ))}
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
              Stronger images for the places where people actually sell
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/platforms/shopify" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">Shopify</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Cleaner storefront images for product pages and catalogs.
              </p>
            </Link>
            <Link href="/platforms/amazon" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">Amazon</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Better listing presentation for search and category pages.
              </p>
            </Link>
            <Link href="/platforms/ebay" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">eBay</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Cleaner resale photos without a slower editing workflow.
              </p>
            </Link>
            <Link href="/platforms/facebook-marketplace" className="rounded-xl border border-border bg-card p-5 hover:bg-muted/30">
              <h3 className="font-semibold text-foreground">Facebook Marketplace</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Faster upgrades for local listings and selling photos.
              </p>
            </Link>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Cars and Turo stay as a strong vertical inside the broader product and
            listing-photo brand.
            <Link href="/platforms/turo" className="ml-1 text-foreground underline underline-offset-4">
              Explore Turo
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
              Buy credits when you need them and use them across your listing-photo
              workflow.
            </p>
          </div>
          <MarketingPricingPreview />
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            Better presentation can move listings faster, whether you sell products,
            marketplace inventory, or vehicles.
          </p>
        </div>
      </section>

      <LandingFaqs />
      <LandingCta />
    </div>
  );
}
