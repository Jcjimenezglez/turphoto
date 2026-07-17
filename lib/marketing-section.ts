/**
 * Shared marketing layout — one horizontal inset for header, home, and interiors.
 * Padding matches the pre-redesign content gutters (generous side air).
 */
export const MARKETING_SHELL_PAD = "px-6 md:px-10 lg:px-12";

export const MARKETING_SHELL =
  `mx-auto w-full max-w-6xl ${MARKETING_SHELL_PAD} lg:max-w-7xl`;

/** Narrow reading column that keeps the same side padding as the shell. */
export const MARKETING_SHELL_NARROW =
  `mx-auto w-full max-w-3xl ${MARKETING_SHELL_PAD}`;

export const MARKETING_SHELL_WIDE =
  `mx-auto w-full max-w-5xl ${MARKETING_SHELL_PAD} lg:max-w-6xl`;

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
  band: "w-full border-y border-border/60 py-16 md:py-24",
  bandMuted: "w-full border-y border-border/60 bg-muted/40 py-16 md:py-24",
} as const;
