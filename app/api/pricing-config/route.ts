import { NextResponse } from "next/server";
import { BILLING_PLANS } from "@/lib/billing";
import { CREDIT_TOP_UP_PLANS } from "@/lib/credit-packs";

const PLAN_PRICE_IDS: Record<string, string | undefined> = {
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

export async function GET() {
  const plans = BILLING_PLANS.map((plan) => ({
    ...plan,
    priceId: PLAN_PRICE_IDS[plan.key] ?? "",
  }));

  const creditPacks = CREDIT_TOP_UP_PLANS.map((pack) => ({
    ...pack,
    priceId: CREDIT_PACK_PRICE_IDS[pack.key] ?? "",
  }));

  return NextResponse.json({ plans, creditPacks });
}
