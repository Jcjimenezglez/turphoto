import { MARKETING_SHELL } from "@/lib/marketing-section";

/**
 * Shared interior-page hero styles — same horizontal shell and editorial type as homepage.
 */
export const MARKETING_INTERIOR_HERO = {
  section: "relative w-full border-b border-black/[0.06] pb-14 pt-20 md:pb-16 md:pt-24",
  container: MARKETING_SHELL,
  content: "max-w-2xl text-left",
  kicker:
    "text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground",
  title:
    "mt-3 text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem]",
  description:
    "mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  meta: "mt-3 text-sm text-muted-foreground",
  ctaRow: "mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-3",
} as const;
