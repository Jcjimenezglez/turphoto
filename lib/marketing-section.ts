/**
 * Shared marketing layout.
 * Canonical section shell = Data points band (max-w-5xl / lg:max-w-6xl + side gutters).
 */
export const MARKETING_SHELL_PAD = "px-6 md:px-10 lg:px-12";

/** Default section/header shell — same as Data points */
export const MARKETING_SHELL =
  `mx-auto w-full max-w-5xl ${MARKETING_SHELL_PAD} lg:max-w-6xl`;

/** @deprecated Alias — same as MARKETING_SHELL (kept for existing imports) */
export const MARKETING_SHELL_WIDE = MARKETING_SHELL;

/** Narrow reading / FAQ column with the same side gutters */
export const MARKETING_SHELL_NARROW =
  `mx-auto w-full max-w-3xl ${MARKETING_SHELL_PAD}`;

export const MARKETING_SECTION = {
  kicker:
    "text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground",
  title: "mt-3 text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl",
  description: "mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  /** Left-aligned section intro */
  header: "mb-10 max-w-2xl text-left md:mb-12",
  /** Centered section intro (FAQs) */
  headerCenter: "mx-auto mb-10 max-w-2xl text-center md:mb-12",
  tile: "rounded-lg border border-border bg-background p-5 transition-colors hover:border-foreground/20",
  tileMuted: "rounded-lg border border-border bg-card p-5",
  iconWrap: "rounded-md bg-muted p-2 text-muted-foreground",
  /** Match Data points vertical rhythm */
  band: "w-full border-y border-border bg-muted/30 py-16 md:py-20",
  bandMuted: "w-full border-y border-border bg-muted/30 py-16 md:py-20",
  bandPlain: "w-full py-16 md:py-20",
} as const;
