import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { PricingCards } from "@/components/pricing-cards";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  Quote,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";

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
              Get more Turo trips. Better photos, no photographer needed.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Upload photos from your driveway or garage. Miami backgrounds now—more locations coming soon. Better photos improve your Turo listing SEO and help you rank higher in search.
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
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">The problem</p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-3xl">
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
                <p className="text-foreground leading-relaxed">"{t.quote}"</p>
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

      {/* 4. WHAT YOU GET — Simple list */}
      <section id="product" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">What you get</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              No equipment. No experience. No reshoots.
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: Upload, title: "Upload", desc: "1–15 photos. Driveway, garage, anywhere." },
              { icon: Sparkles, title: "Pick Location", desc: "Miami now. LA, NYC, Austin, and more coming soon." },
              { icon: Camera, title: "Export", desc: "Turo-ready format. Upload directly." },
            ].map((f) => (
              <article key={f.title} className="rounded-xl border border-border bg-card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <f.icon className="h-5 w-5 text-foreground" />
                </div>
                <h3 className="mt-4 font-semibold text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </article>
            ))}
          </div>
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
                How many photos can I process?
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Each plan includes a set number of image credits. One credit = one enhanced photo. You can buy more credits anytime. Credits don&apos;t expire.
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
