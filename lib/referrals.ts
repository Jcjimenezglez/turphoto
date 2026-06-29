import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  REFERRAL_CODE_LENGTH,
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  buildReferralLink,
  normalizeReferralCode,
  randomReferralCode,
} from "@/lib/referrals-shared";

export {
  REFERRAL_CODE_LENGTH,
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  buildReferralLink,
  normalizeReferralCode,
};

async function hasQualifyingPlanPurchase(userId: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("purchase_type", "plan");

  if (error) {
    console.error("[affiliates] plan purchase lookup failed", error);
    return false;
  }

  return (count ?? 0) > 0;
}

export async function isUserAffiliateEligible(userId: string): Promise<boolean> {
  return hasQualifyingPlanPurchase(userId);
}

/** @deprecated Use isUserAffiliateEligible */
export const isUserReferralEligible = isUserAffiliateEligible;

export async function findUserByReferralCode(rawCode: string | null | undefined) {
  const code = normalizeReferralCode(rawCode);
  if (!code) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select(
      "id, clerk_user_id, email, referral_code, signup_ip, stripe_customer_id, stripe_connect_account_id, connect_onboarding_complete"
    )
    .eq("referral_code", code)
    .maybeSingle();

  if (error) {
    console.error("[affiliates] findUserByReferralCode failed", error);
    return null;
  }

  return data ?? null;
}

export async function getOrCreateReferralCodeForUser(userId: string): Promise<string | null> {
  if (!(await hasQualifyingPlanPurchase(userId))) return null;

  const supabase = createAdminClient();

  const { data: existing, error: existingError } = await supabase
    .from("users")
    .select("referral_code")
    .eq("id", userId)
    .maybeSingle();

  if (existingError) {
    console.error("[affiliates] read existing referral_code failed", existingError);
    return null;
  }

  if (existing?.referral_code) return existing.referral_code as string;

  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = randomReferralCode();
    const { data, error } = await supabase
      .from("users")
      .update({ referral_code: candidate })
      .eq("id", userId)
      .is("referral_code", null)
      .select("referral_code")
      .maybeSingle();

    if (!error && data?.referral_code) return data.referral_code as string;

    if (error && !`${error.message}`.toLowerCase().includes("duplicate")) {
      console.error("[affiliates] assign referral_code failed", error);
      return null;
    }

    const { data: refetched } = await supabase
      .from("users")
      .select("referral_code")
      .eq("id", userId)
      .maybeSingle();
    if (refetched?.referral_code) return refetched.referral_code as string;
  }

  return null;
}

export type AffiliateStats = {
  invited: number;
  converted: number;
  earningsTotalCents: number;
  earningsPendingCents: number;
  earningsPaidCents: number;
  earningsPayableCents: number;
};

/** @deprecated Use AffiliateStats */
export type ReferralStats = AffiliateStats;

const EARNING_STATUSES = ["pending", "approved", "paid"] as const;

export async function getAffiliateStatsForUser(userId: string): Promise<AffiliateStats> {
  const supabase = createAdminClient();

  const [{ count: invitedCount }, { data: commissions }] = await Promise.all([
    supabase
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("referred_by_user_id", userId),
    supabase
      .from("affiliate_commissions")
      .select("commission_amount_cents, status")
      .eq("affiliate_user_id", userId)
      .in("status", [...EARNING_STATUSES]),
  ]);

  let earningsTotalCents = 0;
  let earningsPendingCents = 0;
  let earningsPaidCents = 0;
  let converted = 0;

  for (const row of commissions ?? []) {
    const cents = row.commission_amount_cents ?? 0;
    earningsTotalCents += cents;
    if (row.status === "paid") {
      earningsPaidCents += cents;
      converted += 1;
    } else {
      earningsPendingCents += cents;
    }
  }

  return {
    invited: invitedCount ?? 0,
    converted,
    earningsTotalCents,
    earningsPendingCents,
    earningsPaidCents,
    earningsPayableCents: earningsPendingCents,
  };
}

/** @deprecated Use getAffiliateStatsForUser */
export const getReferralStatsForUser = getAffiliateStatsForUser;

export async function getAffiliateConnectStatus(userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("stripe_connect_account_id, connect_onboarding_complete")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return {
      hasConnectAccount: false,
      onboardingComplete: false,
    };
  }

  return {
    hasConnectAccount: Boolean(data.stripe_connect_account_id),
    onboardingComplete: Boolean(data.connect_onboarding_complete),
  };
}
