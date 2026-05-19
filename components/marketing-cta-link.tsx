import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

/** Centers a primary `MarketingCtaLink` at intrinsic (content) width — shared by home hero and Start Creating. */
export const MARKETING_PRIMARY_CTA_SHELL = "flex justify-center";

/** Visual treatment for primary marketing CTAs (matches home hero). Skipped for `size="sm"` / `size="icon"` unless paired with `emphasis="header"` for the nav CTA. */
const HERO_EMPHASIS_CLASSNAME =
  "min-h-[52px] justify-center gap-2.5 text-balance px-6 text-base shadow-lg shadow-primary/20 sm:px-10 lg:px-12";

/** Extra vertical room for the nav primary CTA (`size="sm"` only). No hero shadow — keeps the header bar balanced. */
const HEADER_NAV_CTA_CLASSNAME =
  "h-10 min-h-10 gap-1.5 px-4 py-2 text-sm shadow-none";

/** Default primary CTA copy — car listings broadly, not Turo-only. */
export const MARKETING_PRIMARY_CTA_LABEL = "Improve my car photos";

export const MARKETING_PRIMARY_CTA_ARIA_LABEL =
  "Improve my car listing photos — view pricing and photo packages";

type MarketingCtaLinkProps = {
  className?: string;
  href?: string;
  label?: string;
  ariaLabel?: string;
  emphasis?: "default" | "hero" | "header";
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost";
  showArrow?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export function MarketingCtaLink({
  className,
  href = "/pricing",
  label = MARKETING_PRIMARY_CTA_LABEL,
  ariaLabel,
  emphasis = "default",
  size = "lg",
  variant = "default",
  showArrow: showArrowProp,
  onClick,
}: MarketingCtaLinkProps) {
  const headerNavApplies = emphasis === "header" && size === "sm";
  const heroApplies = emphasis === "hero" && size !== "sm" && size !== "icon";
  const showArrow = showArrowProp ?? heroApplies;

  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ size, variant }),
        headerNavApplies && HEADER_NAV_CTA_CLASSNAME,
        heroApplies && HERO_EMPHASIS_CLASSNAME,
        className
      )}
      aria-label={ariaLabel ?? label}
      onClick={onClick}
    >
      {label}
      {showArrow ? <ArrowRight className="h-5 w-5 shrink-0" aria-hidden /> : null}
    </Link>
  );
}
