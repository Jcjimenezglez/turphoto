/**
 * Homepage-only visual language. Do not import from tool routes or shared
 * marketing templates — defaults in `marketing-section.ts` stay unchanged.
 */

export const HOME_SHELL =
  "mx-auto w-full max-w-[1280px] px-6 md:px-10 lg:px-12";

export const HOME_SHELL_NARROW =
  "mx-auto w-full max-w-2xl px-6 md:px-10 lg:px-12";

export const HOME_SECTION = {
  eyebrow:
    "text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground",
  title:
    "mt-3 text-balance text-[1.75rem] font-medium leading-[1.15] tracking-tight text-foreground md:text-[2.125rem]",
  body: "mt-3 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]",
  header: "mb-10 max-w-xl text-left md:mb-12",
  band: "w-full py-16 md:py-20",
  bandWarm: "w-full bg-[#F6F5F2] py-16 md:py-20",
  bandPlain: "w-full py-16 md:py-20",
} as const;

/** Purchase-focused FAQ subset for the homepage (full FAQ lives on /faq). */
export const HOME_FAQ_QUESTION_KEYS = [
  "How does Shoturo work?",
  "Is there a free tier?",
  "How long does each photo take?",
  "How many photos can I process?",
  "What if I'm not happy with the result?",
  "What are the most affordable AI photo editing tools for private sellers?",
] as const;
