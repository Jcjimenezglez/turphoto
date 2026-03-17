import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { MarketingPricingPreview } from "@/components/marketing-pricing-preview";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { ArrowRight, Quote, Star } from "lucide-react";
import { LandingFaqs } from "@/components/landing-faqs";
import { LandingCta } from "@/components/landing-cta";
import { DeferredHomeGallery } from "@/components/deferred-home-gallery";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { HideWhenHasToolAccess } from "@/components/hide-when-has-tool-access";
import { USA_LOCATION_PAGE_COUNT } from "@/lib/seo/usa-pseo";

/** Poner ruta (ej. /demo/hero.mp4) para usar video en vez de before/after */
const HERO_VIDEO_SRC: string | null = null;

export const metadata: Metadata = {
  title: "Shoturo — AI Car Photo Editor. Professional Car Photos in Minutes.",
  description:
    "Upload your car photo and get professional-quality results in under 2 minutes. AI background replacement and lighting enhancement for Turo hosts, car sellers, and dealerships.",
};

export default function LandingPage() {
  return (
    <div className="landing-grid relative min-h-screen overflow-hidden bg-background">
      <div className="hero-orb hidden md:block left-[-8rem] top-24 h-72 w-72 bg-cyan-200" />
      <div className="hero-orb hidden md:block right-[-6rem] top-32 h-80 w-80 bg-amber-200" />

      {/* 1. HERO — Hook + See the difference (before/after) + CTA */}
      <section className="relative w-full pt-14 pb-16 md:pt-20 md:pb-20 lg:pt-24 lg:pb-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="text-center mb-8 lg:mb-10">
            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Fire your car photographer.
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-base text-muted-foreground md:max-w-xl md:text-lg">
              Upload any car photo. Get professional shots with perfect lighting and clean backgrounds - in under 2 minutes. No photographer. No equipment. No reshoots.
            </p>
            <div className="mt-8 flex justify-center">
              <MarketingCtaLink
                className="min-h-[52px] inline-flex items-center justify-center gap-2 px-10 text-base shadow-lg shadow-primary/20"
                size="lg"
                showArrow
              />
            </div>
          </div>
          {/* Video o imagen en hero */}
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
                  aria-label="Demostración de Shoturo"
                />
              ) : (
                <BeforeAfterSlider
                  beforeSrc="/demo/after.png"
                  afterSrc="/demo/before.png"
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

      {/* 2. TESTIMONIALS — What hosts are saying */}
      <section id="testimonials" className="relative w-full py-16 md:py-24 lg:py-28">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <div className="inline-flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
              ))}
              <span className="ml-2 text-sm font-medium text-muted-foreground">{TESTIMONIAL_RATING} — Trusted by Turo hosts and car owners</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground md:text-4xl">
              What car owners are saying
            </h2>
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
                    <span className="text-muted-foreground"> — {t.role}</span>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 2b. PAIN — The problem (moved below the hero fold for mobile LCP) */}
      <section className="w-full border-y border-border bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
          <h2 className="text-2xl font-bold text-foreground md:text-3xl">
            Scheduling. Waiting. Rescheduling.
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Every new car, every scratch repair, every season-you book a photographer again. Wait days or weeks. Reschedule when life happens. Plus $150-300 per session. Shoturo: upload now, done in minutes.
          </p>
        </div>
      </section>

      {/* 3. EXAMPLES — Gallery from /home */}
      <section id="examples" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground md:text-4xl">
              See what Shoturo can do
            </h2>
          </div>
          <DeferredHomeGallery />
        </div>
      </section>

      {/* 4. WHAT YOU GET — Tool screenshots */}
      <section id="product" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">What you get</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              No equipment. No experience. No reshoots.
            </h2>
          </div>
          <div className="grid gap-8 grid-cols-1">
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Upload</h3>
                <p className="mt-2 text-sm text-muted-foreground">Add 1–15 photos from your driveway or garage. Set location and lighting.</p>
              </div>
              <Image src="/what-you-get/upload-mobile.png" alt="Upload your car photos" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/upload.png" alt="Upload your car photos" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Pick Location</h3>
                <p className="mt-2 text-sm text-muted-foreground">Choose a background or use Pick for me. Ocean view, urban, marina, and more.</p>
              </div>
              <Image src="/what-you-get/pick-location-mobile.png" alt="Pick location for your car" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/pick-location.png" alt="Pick location for your car" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Pick Lighting</h3>
                <p className="mt-2 text-sm text-muted-foreground">Day, sunrise, sunset, cloudy, or indoor. Or let us pick the best for your car.</p>
              </div>
              <Image src="/what-you-get/pick-lighting-mobile.png" alt="Pick lighting" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/pick-lighting.png" alt="Pick lighting" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Export</h3>
                <p className="mt-2 text-sm text-muted-foreground">Turo-ready format in one click. Download or share.</p>
              </div>
              <Image src="/what-you-get/export-mobile.png" alt="Turo-ready export" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/export.png" alt="Turo-ready export" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Compare</h3>
                <p className="mt-2 text-sm text-muted-foreground">Slide between original and improved to see the transformation.</p>
              </div>
              <Image src="/what-you-get/compare-view-mobile.png" alt="Compare original vs improved" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/compare-view.png" alt="Compare original vs improved" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Original</h3>
                <p className="mt-2 text-sm text-muted-foreground">Your photo as shot—driveway, garage, or anywhere.</p>
              </div>
              <Image src="/what-you-get/original-mobile.png" alt="Original photo" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/original.png" alt="Original photo" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Improved</h3>
                <p className="mt-2 text-sm text-muted-foreground">Pro background, better lighting. Ready for your listing, sale, or inventory.</p>
              </div>
              <Image src="/what-you-get/improved-mobile.png" alt="Improved photo" width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
              <Image src="/what-you-get/improved.png" alt="Improved photo" width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
            </article>
          </div>
        </div>
      </section>

      {/* 4b. LOCATION EXAMPLES — Compare by location */}
      <section id="locations" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Location examples</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Professional backgrounds for your car
            </h2>
          </div>
          <div className="grid gap-8 grid-cols-1">
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Rickenbacker Causeway</h3>
                <p className="mt-2 text-sm text-muted-foreground">Bridge to Key Biscayne with Miami skyline across the bay. Day lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/rickenbacker-original.png"
                  afterSrc="/locations/rickenbacker-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">MacArthur Causeway</h3>
                <p className="mt-2 text-sm text-muted-foreground">Bridge across Biscayne Bay. Miami skyline, turquoise water, boats. Day lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/macarthur-causeway-original.png"
                  afterSrc="/locations/macarthur-causeway-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Key Biscayne</h3>
                <p className="mt-2 text-sm text-muted-foreground">Island park. Palm trees, turquoise ocean, tropical beachfront. Day lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/key-biscayne-original.png"
                  afterSrc="/locations/key-biscayne-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Old Cutler Road</h3>
                <p className="mt-2 text-sm text-muted-foreground">Coral Gables. Scenic tree-lined road with iconic banyan canopy. Day lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/old-cutler-original.png"
                  afterSrc="/locations/old-cutler-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Miami Beach</h3>
                <p className="mt-2 text-sm text-muted-foreground">Ocean, palms, iconic beachfront. Sunset lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/miami-beach-original.png"
                  afterSrc="/locations/miami-beach-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Wynwood</h3>
                <p className="mt-2 text-sm text-muted-foreground">Arts district. Colorful street art murals, cobblestone streets. Day lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/wynwood-original.png"
                  afterSrc="/locations/wynwood-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-6 pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Design District</h3>
                <p className="mt-2 text-sm text-muted-foreground">Miami. Modern architecture, luxury retail. Cloudy lighting.</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <BeforeAfterSlider
                  beforeSrc="/locations/design-district-original.png"
                  afterSrc="/locations/design-district-improved.png"
                  beforeLabel="Original"
                  afterLabel="Improved"
                />
              </div>
            </article>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            {USA_LOCATION_PAGE_COUNT} live neighborhood and iconic spot pages across the current Miami rollout. More cities coming soon.
          </p>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Explore the full{" "}
            <Link href="/usa/miami" className="text-foreground underline underline-offset-4">
              Miami location hub
            </Link>{" "}
            or review the{" "}
            <Link href="/usa/turo-photo-checklist" className="text-foreground underline underline-offset-4">
              USA Turo photo checklist
            </Link>
            .
          </p>
        </div>
      </section>

      {/* 5. PRICING — Plan cards */}
      <HideWhenHasToolAccess>
        <section id="pricing" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
          <div className="container mx-auto max-w-6xl px-4 md:px-8">
            <div className="mx-auto max-w-2xl text-center mb-12">
              <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Pricing</p>
              <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
                Simple pricing. No surprises.
              </h2>
              <p className="mt-4 text-muted-foreground">No subscription. No recurring charges.</p>
            </div>
            <MarketingPricingPreview />
            <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
              One extra booking per year pays for your package. Better photos drive more rentals and higher daily rates.
            </p>
          </div>
        </section>
      </HideWhenHasToolAccess>

      {/* 6. FAQs */}
      <LandingFaqs />

      {/* 7. CTA */}
      <LandingCta />
    </div>
  );
}
