import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import {
  ArrowRight,
  Camera,
  Check,
  MapPin,
  Shield,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";

const FEATURES = [
  {
    icon: Upload,
    title: "Upload driveway photos",
    description: "1–15 photos per session. No equipment or photographer needed.",
  },
  {
    icon: Sparkles,
    title: "AI enhancement + backgrounds",
    description: "Miami, LA, NYC, Austin, sunset, studio—Turo-ready in seconds.",
  },
  {
    icon: MapPin,
    title: "Location-based backgrounds",
    description: "Match your market. Renters see your car in aspirational settings.",
  },
  {
    icon: Camera,
    title: "Turo-ready export",
    description: "Proper format, naming, and quality. Upload directly to your listing.",
  },
];

export default function LandingPage() {
  return (
    <div className="landing-grid relative min-h-screen overflow-hidden bg-background">
      <div className="hero-orb left-[-8rem] top-24 h-72 w-72 bg-cyan-200" />
      <div className="hero-orb right-[-6rem] top-32 h-80 w-80 bg-amber-200" />

      <section className="relative w-full pt-14 pb-20 md:pt-24 md:pb-28">
        <div className="container mx-auto max-w-4xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="pulse-soft mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-muted/90 px-4 py-2 text-sm text-muted-foreground shadow-sm">
              <Sparkles className="h-4 w-4 text-cyan-500" />
              AI car photography for Turo hosts
            </div>
            <h1 className="text-balance text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl xl:text-6xl xl:leading-[1.02]">
              Professional car photos without a photographer.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-balance text-lg leading-8 text-muted-foreground sm:text-xl">
              Upload driveway photos. Get pro-grade shots with premium backgrounds.
              Export ready for your listing—no equipment or experience needed.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-500" />
                Cancel anytime
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-emerald-500" />
                30-day money-back guarantee
              </span>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] inline-flex items-center justify-center gap-2 px-8 shadow-lg shadow-black/10`}
                aria-label="Get started free"
              >
                Get Started — From $30/mo
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/pricing"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-8`}
              >
                Compare plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Before / After comparison - drag to reveal */}
      <section className="relative w-full py-16 md:py-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Before & after
            </p>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Drag to compare
            </h2>
            <p className="mt-3 text-muted-foreground">
              Driveway photo → professional shot. One click.
            </p>
          </div>
          <BeforeAfterSlider
            beforeSrc="/demo/before.png"
            afterSrc="/demo/after.png"
            beforeLabel="Original"
            afterLabel="Improved"
          />
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/40 py-12 md:py-16">
        <div className="container mx-auto max-w-4xl px-4 md:px-6">
          <div className="flex flex-col items-center justify-center gap-6 text-center">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className="h-5 w-5 fill-amber-400 text-amber-400 sm:h-6 sm:w-6"
                  aria-hidden
                />
              ))}
            </div>
            <p className="text-base font-medium text-foreground sm:text-lg">
              Photographers: $150–300/session. TurPhoto: from $30/mo.
            </p>
            <p className="text-sm text-muted-foreground max-w-xl">
              One extra booking per year pays for itself. Pro quality at a fraction of the cost.
            </p>
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/40 py-18">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              The opportunity
            </p>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
              Better photos = more bookings and higher rates.
            </h2>
            <p className="mt-5 text-lg leading-8 text-muted-foreground">
              Photographers charge $150–300 per session. Every fleet change or minor damage means starting over.
              With TurPhoto: upload, pick a background, enhance—done. No reshoots, no scheduling.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {FEATURES.map((f) => (
              <article
                key={f.title}
                className="card-hover rounded-[1.8rem] border border-border/70 bg-card p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-foreground">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {f.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {f.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full py-22 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="shine-border relative overflow-hidden rounded-[2.4rem] border border-border bg-card px-6 py-14 text-center shadow-lg md:px-12">
            <div className="hero-orb left-6 top-6 h-28 w-28 bg-cyan-200 opacity-50" />
            <div className="hero-orb bottom-6 right-6 h-28 w-28 bg-amber-200 opacity-50" />
            <p className="relative text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              The offer
            </p>
            <h2 className="relative mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
              Professional photos for your fleet. No photographer.
            </h2>
            <p className="relative mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
              Upload driveway photos. Pick from 7 premium backgrounds. AI enhances in seconds.
              Export Turo-ready. Cancel anytime. 30-day money-back guarantee.
            </p>
            <ul className="relative mt-8 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-muted-foreground">
              <li className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                No equipment needed
              </li>
              <li className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                No experience needed
              </li>
              <li className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                No reshoots or scheduling
              </li>
            </ul>
            <div className="relative mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-8 shadow-md`}
                aria-label="Get started"
              >
                Get Started — From $30/mo
              </Link>
              <Link
                href="/pricing"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] bg-muted/80 px-8`}
                aria-label="View pricing"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
