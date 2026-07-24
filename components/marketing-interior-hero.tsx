import type { ReactNode } from "react";
import { MARKETING_INTERIOR_HERO } from "@/lib/marketing-interior-hero";
import { cn } from "@/lib/utils";

type MarketingInteriorHeroProps = {
  title: string;
  description: string;
  kicker?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
  className?: string;
  /**
   * `section` — full interior page band (tools detail, location, etc.)
   * `inline` — hub pages that already provide outer padding
   */
  variant?: "section" | "inline";
};

/**
 * Editorial, left-aligned interior heroes — compact CTA, no centered “AI SaaS” block.
 */
export function MarketingInteriorHero({
  title,
  description,
  kicker,
  meta,
  actions,
  breadcrumbs,
  className,
  variant = "section",
}: MarketingInteriorHeroProps) {
  const body = (
    <>
      {breadcrumbs}
      <div className={MARKETING_INTERIOR_HERO.content}>
        {kicker ? <p className={MARKETING_INTERIOR_HERO.kicker}>{kicker}</p> : null}
        <h1 className={cn(MARKETING_INTERIOR_HERO.title, !kicker && "mt-0")}>{title}</h1>
        <p className={MARKETING_INTERIOR_HERO.description}>{description}</p>
        {meta}
        {actions ? <div className={MARKETING_INTERIOR_HERO.ctaRow}>{actions}</div> : null}
      </div>
    </>
  );

  if (variant === "inline") {
    return (
      <header className={cn("border-b border-black/[0.06] pb-10 md:pb-12", className)}>{body}</header>
    );
  }

  return (
    <section className={cn(MARKETING_INTERIOR_HERO.section, className)}>
      <div className={MARKETING_INTERIOR_HERO.container}>{body}</div>
    </section>
  );
}
