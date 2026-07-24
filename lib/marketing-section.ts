/**
 * Shared marketing layout — editorial light language (homepage + all marketing routes).
 * Not used by tool routes (`/home`, `/history`, etc.).
 */
export const MARKETING_SHELL_PAD = "px-6 md:px-10 lg:px-12";

/** Default section/header shell — matches homepage canvas width */
export const MARKETING_SHELL =
  `mx-auto w-full max-w-[1280px] ${MARKETING_SHELL_PAD}`;

/** @deprecated Alias — same as MARKETING_SHELL (kept for existing imports) */
export const MARKETING_SHELL_WIDE = MARKETING_SHELL;

/** Narrow reading / FAQ column with the same side gutters */
export const MARKETING_SHELL_NARROW =
  `mx-auto w-full max-w-2xl ${MARKETING_SHELL_PAD}`;

export const MARKETING_SECTION = {
  kicker:
    "text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground",
  /** Alias used by homepage components */
  eyebrow:
    "text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground",
  title:
    "mt-3 text-balance text-[1.75rem] font-medium leading-[1.15] tracking-tight text-foreground md:text-[2.125rem]",
  description:
    "mt-3 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  body: "mt-3 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  /** Left-aligned section intro */
  header: "mb-10 max-w-xl text-left md:mb-12",
  /** Centered section intro (FAQs) */
  headerCenter: "mx-auto mb-10 max-w-xl text-center md:mb-12",
  tile:
    "rounded-2xl border border-black/[0.06] bg-background p-5 transition-colors hover:border-black/15 hover:bg-[#F6F5F2]/50",
  tileMuted: "rounded-2xl border border-black/[0.06] bg-background p-5",
  iconWrap: "rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground",
  band: "w-full py-16 md:py-20",
  bandMuted: "w-full bg-[#F6F5F2] py-16 md:py-20",
  bandWarm: "w-full bg-[#F6F5F2] py-16 md:py-20",
  bandPlain: "w-full py-16 md:py-20",
} as const;
