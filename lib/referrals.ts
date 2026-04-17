import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  REFERRAL_CODE_LENGTH,
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  REFERRAL_CREDITS_CAP,
  buildReferralLink,
  normalizeReferralCode,
  randomReferralCode,
} from "@/lib/referrals-shared";

export {
  REFERRAL_CODE_LENGTH,
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  REFERRAL_CREDITS_CAP,
  buildReferralLink,
  normalizeReferralCode,
};

export type ReferralEligibilityReason =
  | "eligible"
  | "no_plan_purchase"
  | "user_not_found";

async function hasQualifyingPlanPurchase(userId: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("purchase_type", "plan");

  if (error) {
    console.error("[referrals] plan purchase lookup failed", error);
    return false;
  }

  return (count ?? 0) > 0;
}

export async function isUserReferralEligible(userId: string): Promise<boolean> {
  return hasQualifyingPlanPurchase(userId);
}

export async function findUserByReferralCode(rawCode: string | null | undefined) {
  const code = normalizeReferralCode(rawCode);
  if (!code) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, clerk_user_id, email, referral_code, referral_credits_earned, signup_ip, stripe_customer_id")
    .eq("referral_code", code)
    .maybeSingle();

  if (error) {
    console.error("[referrals] findUserByReferralCode failed", error);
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
    console.error("[referrals] read existing referral_code failed", existingError);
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
      console.error("[referrals] assign referral_code failed", error);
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

export type ReferralStats = {
  invited: number;
  converted: number;
  creditsEarned: number;
  creditsRemainingCap: number;
};

export async function getReferralStatsForUser(userId: string): Promise<ReferralStats> {
  const supabase = createAdminClient();

  const [{ count: invitedCount }, { count: convertedCount }, { data: userRow }] = await Promise.all([
    supabase
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("referred_by_user_id", userId),
    supabase
      .from("referral_rewards")
      .select("id", { count: "exact", head: true })
      .eq("referrer_user_id", userId)
      .eq("status", "granted"),
    supabase
      .from("users")
      .select("referral_credits_earned")
      .eq("id", userId)
      .maybeSingle(),
  ]);

  const creditsEarned = Number(userRow?.referral_credits_earned ?? 0);
  const creditsRemainingCap = Math.max(REFERRAL_CREDITS_CAP - creditsEarned, 0);

  return {
    invited: invitedCount ?? 0,
    converted: convertedCount ?? 0,
    creditsEarned,
    creditsRemainingCap,
  };
}
