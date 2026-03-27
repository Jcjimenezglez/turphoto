import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductFaqs } from "@/components/product-faqs";
import { LandingCta } from "@/components/landing-cta";
import { DeferredHomeGallery } from "@/components/deferred-home-gallery";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import { getUsaLocationExamples, USA_LOCATION_PAGE_COUNT } from "@/lib/seo/usa-pseo";

export const metadata: Metadata = {
  title: "Shoturo — AI Car Photo Editor. See How It Works.",
  description:
    "See how Shoturo replaces car photo backgrounds and enhances lighting with AI. Professional automotive photography results in minutes. No photographer needed.",
};

export default function ProductPage() {
  const locationExamples = getUsaLocationExamples("miami");

  return (
    <div className="min-h-screen bg-background">
      {/* Examples gallery */}
      <section className="w-full pt-24 pb-16 md:pt-28 md:pb-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              See what Shoturo can do for your car photos
            </h1>
          </div>
          <DeferredHomeGallery />
        </div>
      </section>

      {/* What you get */}
      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">What you get</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              No equipment. No experience. No reshoots.
            </h2>
            <div className="mt-6">
              <MarketingCtaLink size="lg" />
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

      {/* Location examples */}
      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Location examples</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Professional backgrounds for your car
            </h2>
            <div className="mt-6">
              <MarketingCtaLink size="lg" />
            </div>
          </div>
          <div className="grid gap-8 grid-cols-1">
            {locationExamples.map((loc) => (
              <article key={loc.title} className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-6 pb-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">{loc.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{loc.description}</p>
                </div>
                <Image
                  src={loc.afterImage ?? "/locations/miami-beach-improved.webp"}
                  alt={loc.alt ?? `${loc.title} background example`}
                  width={1200}
                  height={900}
                  className="w-full h-auto object-cover"
                  sizes="(min-width: 1024px) 960px, 100vw"
                />
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            {USA_LOCATION_PAGE_COUNT} live neighborhood and iconic spot pages across the current Miami rollout. More cities coming soon.
          </p>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Browse the{" "}
            <Link href="/usa/miami" className="text-foreground underline underline-offset-4">
              Miami location hub
            </Link>{" "}
            or use the{" "}
            <Link href="/usa/turo-photo-checklist" className="text-foreground underline underline-offset-4">
              USA Turo photo checklist
            </Link>{" "}
            before planning a full listing refresh.
          </p>
        </div>
      </section>

      <ProductFaqs />
      <LandingCta />
    </div>
  );
}
