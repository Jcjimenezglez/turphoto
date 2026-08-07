"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import {
  buildAppEntryHref,
  buildToolAppEntryHref,
  type AppWorkflowPreset,
} from "@/lib/marketing-app-links";
import { cn } from "@/lib/utils";

/** Centers a primary `MarketingCtaLink` at intrinsic (content) width — shared by home hero and Start Creating. */
export const MARKETING_PRIMARY_CTA_SHELL = "flex justify-center";

/**
 * Interior/page heroes — pill CTAs matching homepage.
 */
const HERO_EMPHASIS_CLASSNAME =
  "h-11 min-h-11 w-auto gap-2 rounded-full px-6 text-[15px] font-medium shadow-none sm:px-6";

/** Homepage / marketing primary pill CTA. */
const HOME_EMPHASIS_CLASSNAME =
  "h-11 min-h-11 w-auto gap-2 rounded-full px-6 text-[15px] font-medium shadow-none";

/** Nav primary CTA — compact pill. */
const HEADER_NAV_CTA_CLASSNAME =
  "h-9 min-h-9 gap-1.5 rounded-full px-4 py-2 text-sm shadow-none";

/** Default primary CTA copy — pay-first funnel. */
export const MARKETING_PRIMARY_CTA_LABEL = "View pricing";

export const MARKETING_PRIMARY_CTA_ARIA_LABEL =
  "View Shoturo pricing and buy photo credits";

export const MARKETING_PRIMARY_CTA_HREF_SIGNED_OUT = "/pricing";
export const MARKETING_PRIMARY_CTA_HREF_SIGNED_IN = "/home";

type MarketingCtaLinkProps = {
  className?: string;
  href?: string;
  label?: string;
  ariaLabel?: string;
  emphasis?: "default" | "hero" | "header" | "home";
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost";
  showArrow?: boolean;
  appPreset?: AppWorkflowPreset;
  appTool?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export function MarketingCtaLink({
  className,
  href,
  label = MARKETING_PRIMARY_CTA_LABEL,
  ariaLabel,
  emphasis = "default",
  size = "lg",
  variant = "default",
  showArrow: showArrowProp,
  appPreset,
  appTool,
  onClick,
}: MarketingCtaLinkProps) {
  const { isSignedIn } = useAuth();
  const resolvedHref =
    href ??
    (appTool
      ? buildToolAppEntryHref(appTool, Boolean(isSignedIn))
      : appPreset
        ? buildAppEntryHref(appPreset, Boolean(isSignedIn))
        : isSignedIn
          ? MARKETING_PRIMARY_CTA_HREF_SIGNED_IN
          : MARKETING_PRIMARY_CTA_HREF_SIGNED_OUT);

  const headerNavApplies = emphasis === "header" && size === "sm";
  const heroApplies = emphasis === "hero" && size !== "sm" && size !== "icon";
  const homeApplies = emphasis === "home" && size !== "sm" && size !== "icon";
  const showArrow = showArrowProp ?? (heroApplies || homeApplies);

  return (
    <Link
      href={resolvedHref}
      className={cn(
        buttonVariants({ size, variant }),
        headerNavApplies && HEADER_NAV_CTA_CLASSNAME,
        heroApplies && HERO_EMPHASIS_CLASSNAME,
        homeApplies && HOME_EMPHASIS_CLASSNAME,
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
