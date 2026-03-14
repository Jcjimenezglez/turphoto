import "server-only";

import type { BillingPlanKey } from "@/lib/billing";

const SERVER_PRICE_IDS: Record<BillingPlanKey, string | undefined> = {
  casualHost: process.env.STRIPE_CASUAL_HOST_PRICE_ID,
  semiPro: process.env.STRIPE_SEMIPRO_PRICE_ID,
  fleet: process.env.STRIPE_FLEET_PRICE_ID,
  largeFleet: process.env.STRIPE_LARGE_FLEET_PRICE_ID,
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
  if (fallback.includes("casual")) return "casualHost";
  if (fallback.includes("semi") || fallback.includes("semipro")) return "semiPro";
  if (fallback.includes("large")) return "largeFleet";
  if (fallback.includes("fleet")) return "fleet";
  if (fallback.includes("starter")) return "casualHost";
  if (fallback.includes("growth") || fallback.includes("pro")) return "semiPro";
  if (fallback.includes("influencer") || fallback.includes("agency")) return "largeFleet";
  return "casualHost";
}
