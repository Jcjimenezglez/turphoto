/**
 * Credit top-up packs for the "Buy more credits" modal.
 * Cost: 6 images per $1 (~$0.17/image). Price: ~5x → ~$0.83/image.
 */

export type CreditPackKey = "credit25" | "credit50" | "credit100" | "credit150";

export type CreditPack = {
  key: CreditPackKey;
  credits: number;
  price: number;
  publicPriceId: string;
  featured: boolean;
};

// 5x markup on cost (6 img/$1): 25*$0.83=$20.83, 50=$41.67, 100=$83.33, 150=$125
export const CREDIT_TOP_UP_PLANS: CreditPack[] = [
  { key: "credit25", credits: 25, price: 24.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_25_CREDITS_PRICE_ID ?? "", featured: false },
  { key: "credit50", credits: 50, price: 44.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_50_CREDITS_PRICE_ID ?? "", featured: false },
  { key: "credit100", credits: 100, price: 84.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_100_CREDITS_PRICE_ID ?? "", featured: false },
  { key: "credit150", credits: 150, price: 124.99, publicPriceId: process.env.NEXT_PUBLIC_STRIPE_150_CREDITS_PRICE_ID ?? "", featured: false },
];

export function getCreditsByCreditPackKey(key: CreditPackKey): number {
  const pack = CREDIT_TOP_UP_PLANS.find((p) => p.key === key);
  return pack?.credits ?? 25;
}
