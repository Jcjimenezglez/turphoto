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
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export function MarketingCtaLink({
  className,
  href = "/pricing",
  label = "Get my first car photos",
  ariaLabel,
  size = "lg",
  variant = "default",
  showArrow = false,
  onClick,
}: MarketingCtaLinkProps) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ size, variant }), className)}
      aria-label={ariaLabel ?? label}
      onClick={onClick}
    >
      {label}
      {showArrow ? <ArrowRight className="h-5 w-5" /> : null}
    </Link>
  );
}
