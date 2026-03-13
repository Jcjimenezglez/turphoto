import "server-only";

import type { BillingPlanKey } from "@/lib/billing";

const SERVER_PRICE_IDS: Record<BillingPlanKey, string | undefined> = {
  starter: process.env.STRIPE_STARTER_PRICE_ID,
  growth: process.env.STRIPE_GROWTH_PRICE_ID,
  influencer: process.env.STRIPE_INFLUENCER_PRICE_ID,
};

export function getAllowedStripePriceIds() {
  return Object.values(SERVER_PRICE_IDS).filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0
  );
}

export function normalizePlanFromPriceId(priceId: string): BillingPlanKey {
  const normalizedPriceId = priceId.trim();

  for (const [planKey, configuredPriceId] of Object.entries(SERVER_PRICE_IDS) as Array<[BillingPlanKey, string | undefined]>) {
    if (configuredPriceId && configuredPriceId === normalizedPriceId) {
      return planKey;
    }
  }

  const fallback = normalizedPriceId.toLowerCase();
  if (fallback.includes("starter") || fallback.includes("host")) return "starter";
  if (fallback.includes("growth") || fallback.includes("fleet")) return "growth";
  if (fallback.includes("influencer") || fallback.includes("pro")) return "influencer";
  return "starter";
}
