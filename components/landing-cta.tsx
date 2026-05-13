import { MarketingCtaLink, MARKETING_PRIMARY_CTA_SHELL } from "@/components/marketing-cta-link";
import { cn } from "@/lib/utils";

export function LandingCta() {
  return (
    <section id="resources" className="w-full py-20 md:py-28">
      <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Start creating
        </p>
        <h2 className="mt-4 text-2xl font-bold text-foreground md:text-4xl">
          Create cleaner car photos in minutes.
        </h2>
        <div className={cn("mt-10", MARKETING_PRIMARY_CTA_SHELL)}>
          <MarketingCtaLink emphasis="hero" />
        </div>
      </div>
    </section>
  );
}
