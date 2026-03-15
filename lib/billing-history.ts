import "server-only";

import { BILLING_PLANS } from "@/lib/billing";
import {
  CREDIT_TOP_UP_PLANS,
  getCustomCreditsAmount,
} from "@/lib/credit-packs";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOrCreateUser } from "@/lib/supabase/user";

export type BillingHistoryItem = {
  id: string;
  createdAt: string;
  fulfilledAt: string | null;
  purchaseType: "plan" | "credit_pack";
  title: string;
  description: string;
  amount: number;
  creditsGranted: number;
  email: string | null;
};

type FulfillmentRow = {
  stripe_session_id: string;
  created_at: string;
  fulfilled_at: string | null;
  purchase_type: "plan" | "credit_pack";
  plan_key: string | null;
  price_id: string;
  credits_granted: number;
  email: string | null;
};

export async function getBillingHistoryForClerkUser(clerkUserId: string): Promise<BillingHistoryItem[]> {
  const user = await getOrCreateUser(clerkUserId);
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id, created_at, fulfilled_at, purchase_type, plan_key, price_id, credits_granted, email")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Failed to load billing history");
  }

  return (data ?? []).map((row) => mapFulfillmentToHistoryItem(row as FulfillmentRow));
}

function mapFulfillmentToHistoryItem(row: FulfillmentRow): BillingHistoryItem {
  if (row.purchase_type === "plan") {
    const plan = BILLING_PLANS.find((item) => item.key === row.plan_key) ?? BILLING_PLANS[0];

    return {
      id: row.stripe_session_id,
      createdAt: row.created_at,
      fulfilledAt: row.fulfilled_at,
      purchaseType: row.purchase_type,
      title: `${plan.name} package`,
      description: `${plan.credits} edited photos included.`,
      amount: plan.price,
      creditsGranted: row.credits_granted,
      email: row.email,
    };
  }

  const legacyPack = CREDIT_TOP_UP_PLANS.find((pack) => pack.publicPriceId === row.price_id);
  const amount = legacyPack ? legacyPack.price : getCustomCreditsAmount(row.credits_granted);

  return {
    id: row.stripe_session_id,
    createdAt: row.created_at,
    fulfilledAt: row.fulfilled_at,
    purchaseType: row.purchase_type,
    title: "Photo credit top-up",
    description: `${row.credits_granted} additional edited photos.`,
    amount,
    creditsGranted: row.credits_granted,
    email: row.email,
  };
}
