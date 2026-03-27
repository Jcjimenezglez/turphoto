import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

type MarketingCtaLinkProps = {
  className?: string;
  href?: string;
  label?: string;
  ariaLabel?: string;
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost";
  showArrow?: boolean;
};

export function MarketingCtaLink({
  className,
  href = "/pricing",
  label = "Choose a package",
  ariaLabel,
  size = "lg",
  variant = "default",
  showArrow = false,
}: MarketingCtaLinkProps) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ size, variant }), className)}
      aria-label={ariaLabel ?? label}
    >
      {label}
      {showArrow ? <ArrowRight className="h-5 w-5" /> : null}
    </Link>
  );
}
