export type BillingPlanKey = "starter" | "growth" | "influencer";

export type BillingPlan = {
  key: BillingPlanKey;
  name: string;
  price: number;
  sets: number;
  photos: number;
  publicPriceId: string;
  featured: boolean;
};

export const BILLING_PLANS: BillingPlan[] = [
  {
    key: "starter",
    name: "Host",
    price: 30,
    sets: 5,
    photos: 75,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID ?? "",
    featured: false,
  },
  {
    key: "growth",
    name: "Fleet",
    price: 90,
    sets: 15,
    photos: 225,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID ?? "",
    featured: true,
  },
  {
    key: "influencer",
    name: "Pro",
    price: 180,
    sets: 30,
    photos: 450,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_INFLUENCER_PRICE_ID ?? "",
    featured: false,
  },
];

export function hasToolEntitlement(subscriptionStatus: string | null | undefined, credits: number | null | undefined) {
  return subscriptionStatus === "active" || (credits ?? 0) > 0;
}
