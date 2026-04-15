import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { reconcileCheckoutPurchase, type CheckoutReconcileResult } from "@/lib/checkout-fulfillment";
import type { SupportAdminIdentity } from "@/lib/admin-access";

type UserRow = {
  id: string;
  clerk_user_id: string;
  email: string | null;
  credits: number | null;
  plan: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

type FulfillmentRow = {
  stripe_session_id: string;
  purchase_type: "plan" | "credit_pack";
  price_id: string;
  plan_key: string | null;
  credits_granted: number;
  email: string | null;
  fulfilled_at: string | null;
  created_at: string;
};

type PurchaseClaimRow = {
  stripe_session_id: string;
  purchase_type: "plan" | "credit_pack";
  price_id: string;
  plan_key: string | null;
  credits_granted: number;
  payment_status: string;
  claim_status: "unclaimed" | "claimed" | "needs_review";
  initiated_clerk_user_id: string | null;
  claimed_clerk_user_id: string | null;
  checkout_email: string | null;
  claimed_email: string | null;
  claim_review_reason: string | null;
  fulfilled_at: string | null;
  claimed_at: string | null;
  created_at: string;
  updated_at: string;
};

type CreditAdjustmentRow = {
  id: string;
  delta: number;
  before_credits: number;
  after_credits: number;
  reason: string;
  admin_clerk_user_id: string;
  admin_email: string | null;
  created_at: string;
};

export type SupportCreditsAudit = {
  user: {
    id: string;
    clerkUserId: string;
    email: string | null;
    credits: number;
    plan: string | null;
    stripeCustomerId: string | null;
    createdAt: string;
  };
  summary: {
    currentBalance: number;
    fulfilledCredits: number;
    usedCredits: number;
    pendingCredits: number;
    adjustedCredits: number;
    reconstructedBalanceWithoutPending: number;
    reconstructedBalanceWithPending: number;
  };
  fulfillments: Array<{
    sessionId: string;
    purchaseType: "plan" | "credit_pack";
    priceId: string;
    planKey: string | null;
    creditsGranted: number;
    email: string | null;
    fulfilledAt: string | null;
    createdAt: string;
  }>;
  purchaseClaims: Array<{
    sessionId: string;
    purchaseType: "plan" | "credit_pack";
    priceId: string;
    planKey: string | null;
    creditsGranted: number;
    paymentStatus: string;
    claimStatus: "unclaimed" | "claimed" | "needs_review";
    initiatedClerkUserId: string | null;
    claimedClerkUserId: string | null;
    checkoutEmail: string | null;
    claimedEmail: string | null;
    claimReviewReason: string | null;
    fulfilledAt: string | null;
    claimedAt: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  adjustments: Array<{
    id: string;
    delta: number;
    beforeCredits: number;
    afterCredits: number;
    reason: string;
    adminClerkUserId: string;
    adminEmail: string | null;
    createdAt: string;
  }>;
};

function normalizeQuery(query: string) {
  return query.trim().toLowerCase();
}

async function findUserByQuery(query: string): Promise<UserRow | null> {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery) return null;

  const supabase = createAdminClient();

  if (normalizedQuery.startsWith("user_")) {
    const { data, error } = await supabase
      .from("users")
      .select("id, clerk_user_id, email, credits, plan, stripe_customer_id, created_at")
      .eq("clerk_user_id", normalizedQuery)
      .maybeSingle();

    if (error) throw new Error(error.message || "Failed to load user");
    return (data as UserRow | null) ?? null;
  }

  const { data, error } = await supabase
    .from("users")
    .select("id, clerk_user_id, email, credits, plan, stripe_customer_id, created_at")
    .ilike("email", normalizedQuery)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message || "Failed to load user");
  return (data as UserRow | null) ?? null;
}

export async function getSupportCreditsAudit(query: string): Promise<SupportCreditsAudit | null> {
  const user = await findUserByQuery(query);
  if (!user) return null;

  const supabase = createAdminClient();
  const normalizedEmail = user.email?.trim().toLowerCase() ?? null;

  const [
    { data: fulfillmentsData, error: fulfillmentsError },
    { data: purchaseClaimsData, error: purchaseClaimsError },
    { data: adjustmentsData, error: adjustmentsError },
    { count: usedCreditsCount, error: usedCreditsError },
  ] = await Promise.all([
    supabase
      .from("checkout_fulfillments")
      .select("stripe_session_id, purchase_type, price_id, plan_key, credits_granted, email, fulfilled_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("checkout_purchase_claims")
      .select(
        "stripe_session_id, purchase_type, price_id, plan_key, credits_granted, payment_status, claim_status, initiated_clerk_user_id, claimed_clerk_user_id, checkout_email, claimed_email, claim_review_reason, fulfilled_at, claimed_at, created_at, updated_at"
      )
      .or(
        normalizedEmail
          ? `initiated_clerk_user_id.eq.${user.clerk_user_id},claimed_clerk_user_id.eq.${user.clerk_user_id},checkout_email.ilike.${normalizedEmail},claimed_email.ilike.${normalizedEmail}`
          : `initiated_clerk_user_id.eq.${user.clerk_user_id},claimed_clerk_user_id.eq.${user.clerk_user_id}`
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("credit_adjustments")
      .select("id, delta, before_credits, after_credits, reason, admin_clerk_user_id, admin_email, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("enhance_charges")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);

  if (fulfillmentsError) throw new Error(fulfillmentsError.message || "Failed to load fulfillments");
  if (purchaseClaimsError) throw new Error(purchaseClaimsError.message || "Failed to load purchase claims");
  if (adjustmentsError) throw new Error(adjustmentsError.message || "Failed to load adjustments");
  if (usedCreditsError) throw new Error(usedCreditsError.message || "Failed to load used credits");

  const fulfillments = (fulfillmentsData ?? []) as FulfillmentRow[];
  const purchaseClaims = (purchaseClaimsData ?? []) as PurchaseClaimRow[];
  const adjustments = (adjustmentsData ?? []) as CreditAdjustmentRow[];

  const fulfilledCredits = fulfillments.reduce((total, row) => total + (row.credits_granted ?? 0), 0);
  const pendingCredits = purchaseClaims
    .filter((row) => row.payment_status === "paid" && row.claim_status !== "claimed")
    .reduce((total, row) => total + (row.credits_granted ?? 0), 0);
  const adjustedCredits = adjustments.reduce((total, row) => total + (row.delta ?? 0), 0);
  const usedCredits = usedCreditsCount ?? 0;

  return {
    user: {
      id: user.id,
      clerkUserId: user.clerk_user_id,
      email: user.email,
      credits: user.credits ?? 0,
      plan: user.plan,
      stripeCustomerId: user.stripe_customer_id,
      createdAt: user.created_at,
    },
    summary: {
      currentBalance: user.credits ?? 0,
      fulfilledCredits,
      usedCredits,
      pendingCredits,
      adjustedCredits,
      reconstructedBalanceWithoutPending: fulfilledCredits + adjustedCredits - usedCredits,
      reconstructedBalanceWithPending: fulfilledCredits + pendingCredits + adjustedCredits - usedCredits,
    },
    fulfillments: fulfillments.map((row) => ({
      sessionId: row.stripe_session_id,
      purchaseType: row.purchase_type,
      priceId: row.price_id,
      planKey: row.plan_key,
      creditsGranted: row.credits_granted,
      email: row.email,
      fulfilledAt: row.fulfilled_at,
      createdAt: row.created_at,
    })),
    purchaseClaims: purchaseClaims.map((row) => ({
      sessionId: row.stripe_session_id,
      purchaseType: row.purchase_type,
      priceId: row.price_id,
      planKey: row.plan_key,
      creditsGranted: row.credits_granted,
      paymentStatus: row.payment_status,
      claimStatus: row.claim_status,
      initiatedClerkUserId: row.initiated_clerk_user_id,
      claimedClerkUserId: row.claimed_clerk_user_id,
      checkoutEmail: row.checkout_email,
      claimedEmail: row.claimed_email,
      claimReviewReason: row.claim_review_reason,
      fulfilledAt: row.fulfilled_at,
      claimedAt: row.claimed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    adjustments: adjustments.map((row) => ({
      id: row.id,
      delta: row.delta,
      beforeCredits: row.before_credits,
      afterCredits: row.after_credits,
      reason: row.reason,
      adminClerkUserId: row.admin_clerk_user_id,
      adminEmail: row.admin_email,
      createdAt: row.created_at,
    })),
  };
}

export async function adjustUserCredits(params: {
  userId: string;
  delta: number;
  reason: string;
  admin: SupportAdminIdentity;
}) {
  if (!Number.isInteger(params.delta) || params.delta === 0) {
    throw new Error("Adjustment must be a non-zero whole number.");
  }

  const reason = params.reason.trim();
  if (!reason) {
    throw new Error("A reason is required for every manual credit adjustment.");
  }

  const supabase = createAdminClient();

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, credits")
      .eq("id", params.userId)
      .single();

    if (userError || !user) {
      throw new Error(userError?.message || "Failed to load user credits");
    }

    const beforeCredits = user.credits ?? 0;
    const afterCredits = beforeCredits + params.delta;
    if (afterCredits < 0) {
      throw new Error("This adjustment would make the user's credits negative.");
    }

    const { data: updatedUser, error: updateError } = await supabase
      .from("users")
      .update({ credits: afterCredits })
      .eq("id", params.userId)
      .eq("credits", beforeCredits)
      .select("id, credits")
      .maybeSingle();

    if (updateError) {
      throw new Error(updateError.message || "Failed to update user credits");
    }

    if (!updatedUser) {
      continue;
    }

    const { error: adjustmentError } = await supabase.from("credit_adjustments").insert({
      user_id: params.userId,
      admin_clerk_user_id: params.admin.clerkUserId,
      admin_email: params.admin.email,
      delta: params.delta,
      before_credits: beforeCredits,
      after_credits: afterCredits,
      reason,
    });

    if (adjustmentError) {
      await supabase.from("users").update({ credits: beforeCredits }).eq("id", params.userId).eq("credits", afterCredits);
      throw new Error(adjustmentError.message || "Failed to record credit adjustment");
    }

    return {
      beforeCredits,
      afterCredits,
    };
  }

  throw new Error("The user's balance changed while applying the adjustment. Please try again.");
}

export async function replayCheckoutClaim(sessionId: string): Promise<CheckoutReconcileResult> {
  const normalizedSessionId = sessionId.trim();
  if (!normalizedSessionId) {
    throw new Error("Missing session ID.");
  }

  return reconcileCheckoutPurchase(normalizedSessionId);
}
