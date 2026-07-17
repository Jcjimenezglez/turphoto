import { MarketingCtaLink, MARKETING_PRIMARY_CTA_SHELL } from "@/components/marketing-cta-link";
import { HOME_HERO } from "@/lib/seo/problem-hero-copy";
import { MARKETING_SECTION, MARKETING_SHELL } from "@/lib/marketing-section";
import { cn } from "@/lib/utils";

export function LandingCta() {
  return (
    <section id="resources" className={MARKETING_SECTION.bandPlain}>
      <div className={MARKETING_SHELL}>
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Get listing-ready photos
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Stop losing clicks on photos that look rushed
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {HOME_HERO.description}
          </p>
          <div className={cn("mt-8", MARKETING_PRIMARY_CTA_SHELL, "justify-start")}>
            <MarketingCtaLink emphasis="hero" />
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">Plans from $29.99</p>
        </div>
      </div>
    </section>
  );
}
