/**
 * Homepage helpers. Visual tokens live in `marketing-section` so all marketing
 * pages share one language; this file keeps homepage FAQ keys + aliases.
 */
export {
  MARKETING_SHELL as HOME_SHELL,
  MARKETING_SHELL_NARROW as HOME_SHELL_NARROW,
  MARKETING_SECTION as HOME_SECTION,
} from "@/lib/marketing-section";

/** Purchase-focused FAQ subset for the homepage (full FAQ lives on /faq). */
export const HOME_FAQ_QUESTION_KEYS = [
  "How does Shoturo work?",
  "Is there a free tier?",
  "How long does each photo take?",
  "How many photos can I process?",
  "What if I'm not happy with the result?",
  "What are the most affordable AI photo editing tools for private sellers?",
] as const;
