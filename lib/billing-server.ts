import "server-only";

import type { BillingPlanKey } from "@/lib/billing";
import { getCreditsByPlanKey } from "@/lib/billing";

const PLAN_PRICE_IDS: Record<BillingPlanKey, string | undefined> = {
  casualHost: process.env.STRIPE_CASUAL_HOST_PRICE_ID,
  semiPro: process.env.STRIPE_SEMIPRO_PRICE_ID,
  fleet: process.env.STRIPE_FLEET_PRICE_ID,
  largeFleet: process.env.STRIPE_LARGE_FLEET_PRICE_ID,
};

const CREDIT_PACK_PRICE_IDS: Record<string, string | undefined> = {
  credit25: process.env.STRIPE_25_CREDITS_PRICE_ID,
  credit50: process.env.STRIPE_50_CREDITS_PRICE_ID,
  credit100: process.env.STRIPE_100_CREDITS_PRICE_ID,
  credit150: process.env.STRIPE_150_CREDITS_PRICE_ID,
};

const CREDITS_BY_PRICE_ID: Array<{ priceId: string; credits: number }> = [
  { priceId: process.env.STRIPE_25_CREDITS_PRICE_ID!, credits: 25 },
  { priceId: process.env.STRIPE_50_CREDITS_PRICE_ID!, credits: 50 },
  { priceId: process.env.STRIPE_100_CREDITS_PRICE_ID!, credits: 100 },
  { priceId: process.env.STRIPE_150_CREDITS_PRICE_ID!, credits: 150 },
].filter((x) => x.priceId);

export function getPlanStripePriceIds() {
  return Object.values(PLAN_PRICE_IDS).filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0
  );
}

export function getCreditPackStripePriceIds() {
  return Object.values(CREDIT_PACK_PRICE_IDS).filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0
  );
}

export function getAllowedStripePriceIds() {
  return [...getPlanStripePriceIds(), ...getCreditPackStripePriceIds()];
}

export function isPlanPriceId(priceId: string) {
  return getPlanStripePriceIds().includes(priceId.trim());
}

export function isCreditPackPriceId(priceId: string) {
  return getCreditPackStripePriceIds().includes(priceId.trim());
}

/** Returns credits for any valid price ID (main plans + credit packs). */
export function getCreditsByPriceId(priceId: string): number {
  const id = priceId.trim();
  const creditMatch = CREDITS_BY_PRICE_ID.find((x) => x.priceId === id);
  if (creditMatch) return creditMatch.credits;
  const planKey = normalizePlanFromPriceId(id);
  return getCreditsByPlanKey(planKey);
}

export function normalizePlanFromPriceId(priceId: string): BillingPlanKey {
  const normalizedPriceId = priceId.trim();

  for (const [planKey, configuredPriceId] of Object.entries(PLAN_PRICE_IDS) as Array<
    [BillingPlanKey, string | undefined]
  >) {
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
