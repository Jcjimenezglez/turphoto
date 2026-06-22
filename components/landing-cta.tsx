import { MarketingCtaLink, MARKETING_PRIMARY_CTA_SHELL } from "@/components/marketing-cta-link";
import { HOME_HERO } from "@/lib/seo/problem-hero-copy";
import { cn } from "@/lib/utils";

export function LandingCta() {
  return (
    <section id="resources" className="w-full py-20 md:py-28">
      <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Start creating
        </p>
        <h2 className="mt-4 text-2xl font-bold text-foreground md:text-4xl">
          Find out if your Turo photos are costing you bookings
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          {HOME_HERO.description}
        </p>
        <div className={cn("mt-10", MARKETING_PRIMARY_CTA_SHELL)}>
          <MarketingCtaLink emphasis="hero" />
        </div>
      </div>
    </section>
  );
}
