import { MARKETING_SHELL } from "@/lib/marketing-section";

/**
 * Shared interior-page hero styles — same horizontal shell as Data points / site sections.
 */
export const MARKETING_INTERIOR_HERO = {
  section: "relative w-full border-b border-border/60 pb-14 pt-24 md:pb-16 md:pt-28",
  container: MARKETING_SHELL,
  content: "max-w-3xl text-left",
  kicker:
    "text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground",
  title:
    "mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl",
  description: "mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  meta: "mt-3 text-sm text-muted-foreground",
  ctaRow: "mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5",
} as const;
