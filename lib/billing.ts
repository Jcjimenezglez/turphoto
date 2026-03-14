export type BillingPlanKey = "casualHost" | "semiPro" | "fleet" | "largeFleet";

export type BillingPlan = {
  key: BillingPlanKey;
  name: string;
  description: string;
  price: number;
  credits: number;
  publicPriceId: string;
  featured: boolean;
};

export const BILLING_PLANS: BillingPlan[] = [
  {
    key: "casualHost",
    name: "Casual host",
    description: "Perfect for one car. Cover your listing with room to retry a few shots.",
    price: 29.99,
    credits: 35,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_CASUAL_HOST_PRICE_ID ?? "",
    featured: false,
  },
  {
    key: "semiPro",
    name: "Semi-pro",
    description: "Best value. One or two cars, experiment with different Miami backdrops.",
    price: 89.99,
    credits: 100,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_SEMIPRO_PRICE_ID ?? "",
    featured: true,
  },
  {
    key: "fleet",
    name: "Fleet",
    description: "For 3–5 cars. Refresh listings seasonally or after repairs.",
    price: 219.99,
    credits: 250,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_FLEET_PRICE_ID ?? "",
    featured: false,
  },
  {
    key: "largeFleet",
    name: "Large fleet",
    description: "Scale without limits. Full fleet, multiple refresh cycles.",
    price: 499.99,
    credits: 600,
    publicPriceId: process.env.NEXT_PUBLIC_STRIPE_LARGE_FLEET_PRICE_ID ?? "",
    featured: false,
  },
];

export function hasToolEntitlement(subscriptionStatus: string | null | undefined, credits: number | null | undefined) {
  return subscriptionStatus === "active" || (credits ?? 0) > 0;
}

export function getCreditsByPlanKey(planKey: BillingPlanKey): number {
  const plan = BILLING_PLANS.find((p) => p.key === planKey);
  return plan?.credits ?? 35;
}
