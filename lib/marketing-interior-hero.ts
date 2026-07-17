/**
 * Shared interior-page hero styles — editorial, minimal, not centered “AI SaaS” blocks.
 */
export const MARKETING_INTERIOR_HERO = {
  section: "relative w-full border-b border-border/60 pb-12 pt-24 md:pb-14 md:pt-28",
  container: "container mx-auto max-w-3xl px-4 md:px-8",
  kicker:
    "text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground",
  title:
    "mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl",
  description: "mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  meta: "mt-3 text-sm text-muted-foreground",
  ctaRow: "mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5",
} as const;
