import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

/** Visual treatment for primary marketing CTAs (matches home hero). Not applied for `size="sm"` or `size="icon"` even if set — keeps header compact. */
const HERO_EMPHASIS_CLASSNAME =
  "min-h-[52px] gap-2 px-10 text-base shadow-lg shadow-primary/20";

type MarketingCtaLinkProps = {
  className?: string;
  href?: string;
  label?: string;
  ariaLabel?: string;
  emphasis?: "default" | "hero";
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost";
  showArrow?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export function MarketingCtaLink({
  className,
  href = "/pricing",
  label = "Upgrade my Turo photos",
  ariaLabel,
  emphasis = "default",
  size = "lg",
  variant = "default",
  showArrow: showArrowProp,
  onClick,
}: MarketingCtaLinkProps) {
  const heroApplies = emphasis === "hero" && size !== "sm" && size !== "icon";
  const showArrow = showArrowProp ?? heroApplies;

  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ size, variant }),
        heroApplies && HERO_EMPHASIS_CLASSNAME,
        className
      )}
      aria-label={ariaLabel ?? label}
      onClick={onClick}
    >
      {label}
      {showArrow ? <ArrowRight className="h-5 w-5" /> : null}
    </Link>
  );
}
