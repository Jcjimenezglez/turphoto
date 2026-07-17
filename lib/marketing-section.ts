/**
 * Shared marketing section styles — Geist + editorial, not centered AI SaaS blocks.
 */
export const MARKETING_SHELL =
  "mx-auto w-full max-w-6xl px-4 md:px-8 lg:max-w-7xl";

export const MARKETING_SECTION = {
  kicker:
    "text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground",
  title: "mt-3 text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl",
  description: "mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  /** Left-aligned section intro (default for hubs + SEO bodies) */
  header: "mb-10 max-w-2xl text-left md:mb-12",
  /** Quiet interactive tile — hairline border, no soft purple pills */
  tile: "rounded-lg border border-border bg-background p-5 transition-colors hover:border-foreground/20",
  tileMuted: "rounded-lg border border-border bg-card p-5",
  iconWrap: "rounded-md bg-muted p-2 text-muted-foreground",
  band: "w-full border-y border-border/60 py-14 md:py-16",
  bandMuted: "w-full border-y border-border/60 bg-muted/40 py-14 md:py-16",
} as const;
