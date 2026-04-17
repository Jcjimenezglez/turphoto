import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { reconcileCheckoutPurchase, type CheckoutReconcileResult } from "@/lib/checkout-fulfillment";
import type { SupportAdminIdentity } from "@/lib/admin-access";
import { REFERRAL_CREDITS_CAP, buildReferralLink } from "@/lib/referrals-shared";

type UserRow = {
  id: string;
  clerk_user_id: string;
  email: string | null;
  credits: number | null;
  plan: string | null;
  stripe_customer_id: string | null;
  created_at: string;
  referral_code: string | null;
  referred_by_user_id: string | null;
  referral_credits_earned: number | null;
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
  referrals: {
    code: string | null;
    link: string | null;
    cap: number;
    creditsEarned: number;
    creditsRemainingCap: number;
    invitedCount: number;
    convertedCount: number;
    blockedCount: number;
    referredBy: {
      id: string;
      clerkUserId: string;
      email: string | null;
      referralCode: string | null;
    } | null;
    invited: Array<{
      id: string;
      clerkUserId: string;
      email: string | null;
      createdAt: string;
      planPurchaseCount: number;
      creditPackPurchaseCount: number;
    }>;
    rewards: Array<{
      id: string;
      referredUserId: string;
      referredEmail: string | null;
      referredClerkUserId: string | null;
      fulfillmentSessionId: string;
      creditsGranted: number;
      status:
        | "granted"
        | "voided"
        | "blocked_abuse"
        | "blocked_cap"
        | "blocked_not_first_purchase";
      blockReason: string | null;
      createdAt: string;
    }>;
  };
};

function normalizeQuery(query: string) {
  return query.trim().toLowerCase();
}

async function findUserByQuery(query: string): Promise<UserRow | null> {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery) return null;

  const supabase = createAdminClient();

  const userSelect =
    "id, clerk_user_id, email, credits, plan, stripe_customer_id, created_at, referral_code, referred_by_user_id, referral_credits_earned";

  if (normalizedQuery.startsWith("user_")) {
    const { data, error } = await supabase
      .from("users")
      .select(userSelect)
      .eq("clerk_user_id", normalizedQuery)
      .maybeSingle();

    if (error) throw new Error(error.message || "Failed to load user");
    return (data as UserRow | null) ?? null;
  }

  const { data, error } = await supabase
    .from("users")
    .select(userSelect)
    .ilike("email", normalizedQuery)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message || "Failed to load user");
  return (data as UserRow | null) ?? null;
}

type ReferralRewardRow = {
  id: string;
  referred_user_id: string;
  fulfillment_session_id: string;
  credits_granted: number;
  status:
    | "granted"
    | "voided"
    | "blocked_abuse"
    | "blocked_cap"
    | "blocked_not_first_purchase";
  block_reason: string | null;
  created_at: string;
};

type InvitedUserRow = {
  id: string;
  clerk_user_id: string;
  email: string | null;
  created_at: string;
};

type ReferrerInfoRow = {
  id: string;
  clerk_user_id: string;
  email: string | null;
  referral_code: string | null;
};

type InvitedFulfillmentCountRow = {
  user_id: string;
  purchase_type: "plan" | "credit_pack";
};

async function buildReferralsSection(user: UserRow): Promise<SupportCreditsAudit["referrals"]> {
  const supabase = createAdminClient();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://shoturo.com";

  const [
    { data: invitedData, error: invitedError },
    { data: rewardsData, error: rewardsError },
    referrerLookup,
  ] = await Promise.all([
    supabase
      .from("users")
      .select("id, clerk_user_id, email, created_at")
      .eq("referred_by_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("referral_rewards")
      .select("id, referred_user_id, fulfillment_session_id, credits_granted, status, block_reason, created_at")
      .eq("referrer_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100),
    user.referred_by_user_id
      ? supabase
          .from("users")
          .select("id, clerk_user_id, email, referral_code")
          .eq("id", user.referred_by_user_id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (invitedError) throw new Error(invitedError.message || "Failed to load invited users");
  if (rewardsError) throw new Error(rewardsError.message || "Failed to load referral rewards");
  const referrerError = (referrerLookup as { error: { message: string } | null }).error;
  if (referrerError) throw new Error(referrerError.message || "Failed to load referrer");

  const invitedUsers = (invitedData ?? []) as InvitedUserRow[];
  const rewards = (rewardsData ?? []) as ReferralRewardRow[];
  const referrer = (referrerLookup as { data: ReferrerInfoRow | null }).data ?? null;

  const invitedIds = invitedUsers.map((row) => row.id);
  const rewardReferredIds = Array.from(new Set(rewards.map((row) => row.referred_user_id)));
  const allRelatedIds = Array.from(new Set([...invitedIds, ...rewardReferredIds]));

  const [invitedFulfillmentsQuery, referredUsersLookup] = await Promise.all([
    invitedIds.length
      ? supabase
          .from("checkout_fulfillments")
          .select("user_id, purchase_type")
          .in("user_id", invitedIds)
      : Promise.resolve({ data: [] as InvitedFulfillmentCountRow[], error: null }),
    rewardReferredIds.length
      ? supabase
          .from("users")
          .select("id, clerk_user_id, email")
          .in("id", rewardReferredIds)
      : Promise.resolve({ data: [] as Array<{ id: string; clerk_user_id: string; email: string | null }>, error: null }),
  ]);

  if (invitedFulfillmentsQuery.error) {
    throw new Error(invitedFulfillmentsQuery.error.message || "Failed to load invited fulfillments");
  }
  if (referredUsersLookup.error) {
    throw new Error(referredUsersLookup.error.message || "Failed to load referred users");
  }

  const invitedFulfillments = (invitedFulfillmentsQuery.data ?? []) as InvitedFulfillmentCountRow[];
  const referredUserById = new Map(
    ((referredUsersLookup.data ?? []) as Array<{ id: string; clerk_user_id: string; email: string | null }>).map((row) => [
      row.id,
      row,
    ])
  );
  // Include invited users in the lookup too, since some referred_user_ids (e.g. blocked-not-first) may also appear.
  for (const row of invitedUsers) {
    referredUserById.set(row.id, { id: row.id, clerk_user_id: row.clerk_user_id, email: row.email });
  }
  void allRelatedIds;

  const planCountByUser = new Map<string, number>();
  const creditPackCountByUser = new Map<string, number>();
  for (const row of invitedFulfillments) {
    const target = row.purchase_type === "plan" ? planCountByUser : creditPackCountByUser;
    target.set(row.user_id, (target.get(row.user_id) ?? 0) + 1);
  }

  const creditsEarned = user.referral_credits_earned ?? 0;
  const creditsRemainingCap = Math.max(REFERRAL_CREDITS_CAP - creditsEarned, 0);
  const convertedCount = rewards.filter((row) => row.status === "granted").length;
  const blockedCount = rewards.filter((row) => row.status.startsWith("blocked")).length;

  return {
    code: user.referral_code,
    link: user.referral_code ? buildReferralLink(siteUrl, user.referral_code) : null,
    cap: REFERRAL_CREDITS_CAP,
    creditsEarned,
    creditsRemainingCap,
    invitedCount: invitedUsers.length,
    convertedCount,
    blockedCount,
    referredBy: referrer
      ? {
          id: referrer.id,
          clerkUserId: referrer.clerk_user_id,
          email: referrer.email,
          referralCode: referrer.referral_code,
        }
      : null,
    invited: invitedUsers.map((row) => ({
      id: row.id,
      clerkUserId: row.clerk_user_id,
      email: row.email,
      createdAt: row.created_at,
      planPurchaseCount: planCountByUser.get(row.id) ?? 0,
      creditPackPurchaseCount: creditPackCountByUser.get(row.id) ?? 0,
    })),
    rewards: rewards.map((row) => {
      const referredUser = referredUserById.get(row.referred_user_id) ?? null;
      return {
        id: row.id,
        referredUserId: row.referred_user_id,
        referredEmail: referredUser?.email ?? null,
        referredClerkUserId: referredUser?.clerk_user_id ?? null,
        fulfillmentSessionId: row.fulfillment_session_id,
        creditsGranted: row.credits_granted,
        status: row.status,
        blockReason: row.block_reason,
        createdAt: row.created_at,
      };
    }),
  };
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
    referrals,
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
    buildReferralsSection(user),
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
    referrals,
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
