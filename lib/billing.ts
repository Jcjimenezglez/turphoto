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
    name: "Starter",
    price: 39,
    sets: 5,
    photos: 50,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID ?? "",
    featured: false,
  },
  {
    key: "growth",
    name: "Pro",
    price: 99,
    sets: 15,
    photos: 150,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID ?? "",
    featured: true,
  },
  {
    key: "influencer",
    name: "Agency",
    price: 299,
    sets: 40,
    photos: 400,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_INFLUENCER_PRICE_ID ?? "",
    featured: false,
  },
];

export function hasToolEntitlement(subscriptionStatus: string | null | undefined, credits: number | null | undefined) {
  return subscriptionStatus === "active" || (credits ?? 0) > 0;
}
