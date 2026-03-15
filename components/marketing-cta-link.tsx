"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";
import { useToolAccessStatus } from "@/components/use-tool-access-status";

type MarketingCtaLinkProps = {
  className?: string;
  signedOutHref?: string;
  signedOutLabel?: string;
  signedInHref?: string;
  signedInLabel?: string;
  ariaLabel?: string;
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost";
  showArrow?: boolean;
};

export function MarketingCtaLink({
  className,
  signedOutHref = "/pricing",
  signedOutLabel = "Choose a package",
  signedInHref = "/home",
  signedInLabel = "Go to Home",
  ariaLabel,
  size = "lg",
  variant = "default",
  showArrow = false,
}: MarketingCtaLinkProps) {
  const { hasAccess } = useToolAccessStatus();
  const href = hasAccess ? signedInHref : signedOutHref;
  const label = hasAccess ? signedInLabel : signedOutLabel;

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
