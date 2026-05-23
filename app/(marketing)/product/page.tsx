import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductFaqs } from "@/components/product-faqs";
import { LandingCta } from "@/components/landing-cta";
import { DeferredHomeGallery } from "@/components/deferred-home-gallery";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import {
  getToolPages,
  getUseCasePages,
} from "@/lib/seo/marketing-pages";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Vehicle Listing Photo Workflow | Shoturo",
  description:
    "Vehicle listing photo workflow: upload a real car photo, improve background and lighting, and export cleaner images for Turo, marketplaces, and classifieds.",
  alternates: {
    canonical: `${SITE_URL}/product`,
  },
  openGraph: {
    title: "Vehicle Listing Photo Workflow | Shoturo",
    description:
      "Vehicle listing photo workflow: upload a real car photo, improve background and lighting, and export cleaner images for Turo, marketplaces, and classifieds.",
    url: `${SITE_URL}/product`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vehicle Listing Photo Workflow | Shoturo",
    description:
      "Vehicle listing photo workflow: upload a real car photo, improve background and lighting, and export cleaner images for Turo, marketplaces, and classifieds.",
  },
};

export default function ProductPage() {
  const toolPages = getToolPages();
  const useCasePages = getUseCasePages();
  const featuredComparePages = getAllComparePages().filter((page) =>
    ["shoturo-vs-spyne", "shoturo-vs-autofox", "shoturo-vs-car-studio-ai"].includes(page.slug)
  );

  return (
    <div className="min-h-screen bg-background">
      <section className="w-full pt-24 pb-16 md:pt-28 md:pb-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              Vehicle listing photo workflow in four steps
            </h1>
            <p className="mt-4 text-muted-foreground md:text-lg">
              Shoturo is built for a simple job: take a real uploaded car photo,
              improve the background, improve the lighting, and export a cleaner
              listing image for Turo, marketplaces, classifieds, or dealer inventory.
            </p>
            <div className="mt-8 flex justify-center">
              <MarketingCtaLink emphasis="hero" />
            </div>
          </div>
          <DeferredHomeGallery />
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">What you get</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              A fast workflow for cleaner car listing images
            </h2>
            <div className="mt-6">
              <MarketingCtaLink emphasis="hero" />
            </div>
          </div>
          <div className="grid gap-8 grid-cols-1">
            {LANDING_CORE_STEPS.map((item) => (
              <article key={item.title} className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-6 pb-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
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

      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Tools</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Start with the workflow that matches the car-photo job
            </h2>
            <div className="mt-6">
              <MarketingCtaLink emphasis="hero" />
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {toolPages.map((page) => (
              <article key={page.slug} className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-semibold text-foreground">{page.title}</h3>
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

      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Use cases
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Built for the moments where better car photos change outcomes
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {useCasePages.map((page) => (
              <article key={page.slug} className="rounded-xl border border-border bg-card overflow-hidden">
                <Image
                  src={page.examples[0]?.afterImage ?? "/what-you-get/improved.webp"}
                  alt={page.examples[0]?.alt ?? page.title}
                  width={1200}
                  height={900}
                  className="w-full h-auto object-cover"
                  sizes="(min-width: 1024px) 360px, 100vw"
                />
                <div className="p-6">
                  <h3 className="font-semibold text-foreground">{page.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {page.metaDescription}
                  </p>
                  <Link
                    href={page.path}
                    className="mt-5 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                  >
                    Explore use case
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Compare
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              See how Shoturo compares to other automotive listing tools
            </h2>
            <p className="mt-4 text-muted-foreground md:text-lg">
              These are the tools buyers and sellers research most when comparing AI car
              photo workflows for Turo, online sales, and marketplaces.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {featuredComparePages.map((page) => (
              <article key={page.slug} className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-semibold text-foreground">Shoturo vs {page.competitorName}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {page.metaDescription}
                </p>
                <Link
                  href={`/compare/${page.slug}`}
                  className="mt-5 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Explore comparison
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ProductFaqs />
      <LandingCta />
    </div>
  );
}
