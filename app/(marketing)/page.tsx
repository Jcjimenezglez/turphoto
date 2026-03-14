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

      <section className="relative w-full pt-14 pb-20 md:pt-28 md:pb-32 lg:pt-32 lg:pb-36">
        <div className="container mx-auto max-w-5xl px-4 md:px-8 lg:max-w-6xl">
          <div className="mx-auto max-w-3xl text-center lg:max-w-4xl">
            <div className="pulse-soft mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-muted/90 px-5 py-2.5 text-sm text-muted-foreground shadow-sm md:text-base">
              <Sparkles className="h-4 w-4 text-cyan-500" />
              AI car photography for Turo hosts
            </div>
            <h1 className="text-balance text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl xl:leading-[1.05]">
              Professional car photos without a photographer.
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-balance text-lg leading-8 text-muted-foreground sm:text-xl lg:text-2xl lg:leading-9">
              Upload driveway photos. Get pro-grade shots with premium backgrounds.
              Export ready for your listing—no equipment or experience needed.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground md:text-base">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-500" />
                Cancel anytime
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-emerald-500" />
                30-day money-back guarantee
              </span>
            </div>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4 lg:gap-6">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[52px] inline-flex items-center justify-center gap-2 px-10 text-base shadow-lg shadow-primary/20 lg:min-h-[56px] lg:px-12 lg:text-lg`}
                aria-label="Get started free"
              >
                Get Started — From $39/mo
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/pricing"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[52px] px-10 text-base lg:min-h-[56px] lg:px-12 lg:text-lg`}
              >
                Compare plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Before / After comparison - drag to reveal */}
      <section id="use-cases" className="relative w-full py-20 md:py-28 lg:py-32">
        <div className="container mx-auto max-w-6xl px-4 md:px-8 lg:max-w-7xl">
          <div className="mx-auto max-w-2xl text-center mb-12 lg:mb-16">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground md:text-base">
              Before & after
            </p>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
              Drag to compare
            </h2>
            <p className="mt-3 text-muted-foreground md:text-lg">
              Driveway photo → professional shot. One click.
            </p>
          </div>
          <div className="max-w-4xl mx-auto lg:max-w-5xl">
            <div className="aspect-[4/3] overflow-hidden rounded-none border border-border shadow-xl lg:rounded-2xl lg:shadow-2xl">
              <BeforeAfterSlider
                beforeSrc="/demo/before.png"
                afterSrc="/demo/after.png"
                beforeLabel="Original"
                afterLabel="Improved"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/40 py-16 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-4xl px-4 md:px-8">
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
              Photographers: $150–300/session. Shoturo: from $39/mo.
            </p>
            <p className="text-sm text-muted-foreground max-w-xl">
              One extra booking per year pays for itself. Pro quality at a fraction of the cost.
            </p>
          </div>
        </div>
      </section>

      <section id="product" className="w-full border-y border-border bg-muted/40 py-20 md:py-24 lg:py-28">
        <div className="container mx-auto max-w-6xl px-4 md:px-8 lg:max-w-7xl">
          <div className="mx-auto max-w-3xl text-center lg:max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground md:text-base">
              The opportunity
            </p>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
              Better photos = more bookings and higher rates.
            </h2>
            <p className="mt-5 text-lg leading-8 text-muted-foreground md:text-xl">
              Photographers charge $150–300 per session. Every fleet change or minor damage means starting over.
              With Shoturo: upload, pick a background, enhance—done. No reshoots, no scheduling.
            </p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4 xl:gap-8">
            {FEATURES.map((f) => (
              <article
                key={f.title}
                className="card-hover rounded-[1.8rem] border border-border/70 bg-card p-6 lg:p-8"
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

      <section id="resources" className="w-full py-24 md:py-32 lg:py-36">
        <div className="container mx-auto max-w-5xl px-4 md:px-8 lg:max-w-6xl">
          <div className="shine-border relative overflow-hidden rounded-[2.4rem] border border-border bg-card px-6 py-14 text-center shadow-lg md:px-16 md:py-20">
            <div className="hero-orb left-6 top-6 h-28 w-28 bg-cyan-200 opacity-50" />
            <div className="hero-orb bottom-6 right-6 h-28 w-28 bg-amber-200 opacity-50" />
            <p className="relative text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              The offer
            </p>
            <h2 className="relative mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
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
            <div className="relative mt-12 flex flex-col justify-center gap-4 sm:flex-row lg:gap-6">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-10 shadow-md lg:min-h-[56px] lg:px-12 lg:text-lg`}
                aria-label="Get started"
              >
                Get Started — From $39/mo
              </Link>
              <Link
                href="/pricing"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[52px] bg-muted/80 px-10 lg:min-h-[56px] lg:px-12 lg:text-lg`}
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
