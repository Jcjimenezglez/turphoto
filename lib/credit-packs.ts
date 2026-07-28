/**
 * Legacy fixed credit packs (deprecated for UI).
 * Live top-ups use BILLING_PLANS tiers via /api/pricing-config — same $/credits as marketing plans.
 * Custom per-photo checkout remains in the API for old links but is not offered in-product.
 */

export const MIN_CUSTOM_CREDITS = 10;
export const MAX_CUSTOM_CREDITS = 500;
/** @deprecated Do not use for new purchases — undercuts plan pricing. */
export const CUSTOM_CREDIT_PRICE_PER_PHOTO_CENTS = 83;

export type CreditPackKey = "credit25" | "credit50" | "credit100" | "credit150";

export type CreditPack = {
  key: CreditPackKey;
  credits: number;
  price: number;
  publicPriceId: string;
  featured: boolean;
};

export const CREDIT_TOP_UP_PLANS: CreditPack[] = [
  { key: "credit25", credits: 25, price: 24.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_25_CREDITS_PRICE_ID ?? "", featured: false },
  { key: "credit50", credits: 50, price: 44.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_50_CREDITS_PRICE_ID ?? "", featured: false },
  { key: "credit100", credits: 100, price: 84.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_100_CREDITS_PRICE_ID ?? "", featured: false },
  { key: "credit150", credits: 150, price: 124.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_150_CREDITS_PRICE_ID ?? "", featured: false },
];

export function getCustomCreditsAmountCents(credits: number) {
  return Math.max(0, Math.round(credits) * CUSTOM_CREDIT_PRICE_PER_PHOTO_CENTS);
}

export function getCustomCreditsAmount(credits: number) {
  return Number((getCustomCreditsAmountCents(credits) / 100).toFixed(2));
}

export function isValidCustomCredits(value: number) {
  return Number.isInteger(value) && value >= MIN_CUSTOM_CREDITS && value <= MAX_CUSTOM_CREDITS;
}

export function getCreditsByCreditPackKey(key: CreditPackKey): number {
  const pack = CREDIT_TOP_UP_PLANS.find((p) => p.key === key);
  return pack?.credits ?? 25;
}
