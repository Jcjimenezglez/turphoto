import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { HomeGallery } from "@/components/home-gallery";
import { PricingCards } from "@/components/pricing-cards";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { ArrowRight, ChevronDown, Quote, Star } from "lucide-react";

/** Poner ruta (ej. /demo/hero.mp4) para usar video en vez de before/after */
const HERO_VIDEO_SRC: string | null = null;

export default function LandingPage() {
  return (
    <div className="landing-grid relative min-h-screen overflow-hidden bg-background">
      <div className="hero-orb left-[-8rem] top-24 h-72 w-72 bg-cyan-200" />
      <div className="hero-orb right-[-6rem] top-32 h-80 w-80 bg-amber-200" />

      {/* 1. HERO — Hook + See the difference (before/after) + CTA */}
      <section className="relative w-full pt-14 pb-16 md:pt-20 md:pb-20 lg:pt-24 lg:pb-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="text-center mb-8 lg:mb-10">
            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Get more Turo trips.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Upload photos from your driveway or garage. Better photos improve your Turo listing SEO and help you rank higher in search.
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[52px] inline-flex items-center justify-center gap-2 px-10 text-base shadow-lg shadow-primary/20`}
                aria-label="Get started free"
              >
                Get More Trips
                <ArrowRight className="h-5 w-5" />
              </Link>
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
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. PAIN — The problem (Hormozi: agitate before solution) */}
      <section className="w-full border-y border-border bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
          <h2 className="text-2xl font-bold text-foreground md:text-3xl">
            Scheduling. Waiting. Rescheduling.
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Every new car, every scratch repair, every season—you book a photographer again. Wait days or weeks. Reschedule when life happens. Plus $150–300 per session. Shoturo: upload now, done in minutes.
          </p>
        </div>
      </section>

      {/* 3. TESTIMONIALS — What hosts are saying */}
      <section id="testimonials" className="relative w-full py-16 md:py-24 lg:py-28">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <div className="inline-flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
              ))}
              <span className="ml-2 text-sm font-medium text-muted-foreground">{TESTIMONIAL_RATING} — Trusted by Turo hosts</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground md:text-4xl">
              What hosts are saying
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <blockquote
                key={i}
                className="rounded-2xl border border-border bg-card p-6 md:p-8"
              >
                <Quote className="h-8 w-8 text-muted-foreground/40 mb-4" />
                <p className="italic text-foreground leading-relaxed">"{t.quote}"</p>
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

      {/* 3b. EXAMPLES — Gallery from /home */}
      <section id="examples" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground md:text-4xl">
              See what Shoturo can do
            </h2>
          </div>
          <HomeGallery variant="landing" />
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
                <p className="mt-2 text-sm text-muted-foreground">Pro background, better lighting. Ready for your Turo listing.</p>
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
              Miami backgrounds for your car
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
            33 locations and counting. More coming soon.
          </p>
        </div>
      </section>

      {/* 5. PRICING — Plan cards */}
      <section id="pricing" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Pricing</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Simple pricing. No surprises.
            </h2>
            <p className="mt-4 text-muted-foreground">One-time purchase. No recurring charges.</p>
          </div>
          <PricingCards />
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            One extra booking per year pays for your package. Better photos drive more rentals and higher daily rates.
          </p>
        </div>
      </section>

      {/* 6. FAQs */}
      <section id="faqs" className="w-full py-16 md:py-20">
        <div className="container mx-auto max-w-2xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">FAQs</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Frequently asked questions
            </h2>
          </div>
          <div className="space-y-2">
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                How does Shoturo work?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Upload your car photos from your driveway or garage. Choose a background and lighting. Shoturo uses AI to replace the background and enhance the image to professional quality. Export in Turo-ready format and upload directly to your listing.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                Do I need a photographer?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                No. Shoturo replaces the need for a professional photographer. You can shoot your car with a phone in your driveway and get professional-quality photos with Miami or other location backgrounds.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                Will renters notice the background was changed?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                The AI keeps your car identical—same color, angles, and details—and swaps only the scene behind it. The result looks like a pro shoot on location. Renters see a polished listing that stands out in search.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                Can I use photos taken with my phone?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Yes. Clear phone photos work great. Avoid blurry or heavily cropped shots. Good lighting and a clean view of the car from the sides, front, or three-quarter angle give the best results.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                Does it work with any car?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Yes. Sedans, SUVs, sports cars, trucks—any vehicle. The AI preserves your car&apos;s exact make, model, color, and details. Custom wheels, wraps, and accessories stay intact.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                How long does each photo take?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Usually under a minute per photo. You can process several at once. Results are optimized for web and look great on Turo&apos;s listing pages.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                How many photos can I process?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Each plan includes a set number of image credits. One credit = one enhanced photo. You can buy more credits anytime. Credits don&apos;t expire.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                Can I try different backgrounds for the same photo?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Yes. Each retry with a new background or lighting uses one credit. You can experiment until you get the look you want—sunset at the beach, urban skyline, or scenic causeway.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                Do better photos actually get more rentals?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Yes. Listings with pro-quality photos get more views, higher conversion, and often command better daily rates. One extra trip per year typically covers the cost of your photo package.
              </p>
            </details>
            <details className="group rounded-xl border border-border bg-card px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                What if I&apos;m not happy with the result?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                You can retry different backgrounds and lighting for the same photo. If you have issues, reach out to our support and we&apos;ll help you get the best results.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* 7. CTA */}
      <section id="resources" className="w-full py-20 md:py-28">
        <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Get started</p>
          <h2 className="mt-4 text-2xl font-bold text-foreground md:text-4xl">
            Get pro photos that win more trips. One-time purchase, no subscription.
          </h2>
          <div className="mt-10 flex justify-center">
            <Link
              href="/sign-up"
              className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-10`}
              aria-label="Get started"
            >
              Get More Trips
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
