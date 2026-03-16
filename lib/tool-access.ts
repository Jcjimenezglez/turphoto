import "server-only";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { hasToolEntitlement } from "@/lib/billing";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOrCreateUser } from "@/lib/supabase/user";

export type ToolAccess = {
  clerkUserId: string;
  userId: string;
  credits: number;
  plan: string | null;
  subscriptionStatus: string | null;
  currentPeriodEnd: string | null;
  canGenerate: boolean;
  hasAccess: boolean;
};

export async function getToolAccessForClerkUser(clerkUserId: string): Promise<ToolAccess> {
  const user = await getOrCreateUser(clerkUserId);
  const supabase = createAdminClient();

  const [
    { data: userRecord, error: userError },
    { data: subscription, error: subscriptionError },
    { data: fulfillments, error: fulfillmentError },
    { data: claimedPurchases, error: claimedPurchasesError },
  ] =
    await Promise.all([
      supabase
        .from("users")
        .select("credits, plan")
        .eq("id", user.id)
        .single(),
      supabase
        .from("subscriptions")
        .select("status, current_period_end")
        .eq("user_id", user.id)
        .single(),
      supabase
        .from("checkout_fulfillments")
        .select("stripe_session_id")
        .eq("user_id", user.id)
        .limit(1),
      supabase
        .from("checkout_purchase_claims")
        .select("stripe_session_id")
        .eq("claimed_user_id", user.id)
        .eq("claim_status", "claimed")
        .limit(1),
    ]);

  if (userError || !userRecord) {
    console.error("Tool access user lookup error:", userError);
    throw new Error(userError?.message || "Failed to load user access");
  }

  if (subscriptionError && subscriptionError.code !== "PGRST116") {
    console.error("Tool access subscription lookup error:", subscriptionError);
    throw new Error(subscriptionError.message || "Failed to load subscription access");
  }

  if (fulfillmentError) {
    console.error("Tool access fulfillment lookup error:", fulfillmentError);
    throw new Error(fulfillmentError.message || "Failed to load checkout access");
  }

  if (claimedPurchasesError) {
    console.error("Tool access claimed purchase lookup error:", claimedPurchasesError);
    throw new Error(claimedPurchasesError.message || "Failed to load claimed purchase access");
  }

  const credits = userRecord.credits ?? 0;
  const subscriptionStatus = subscription?.status ?? null;
  const hasPreviousPurchase =
    Boolean(userRecord.plan) ||
    credits > 0 ||
    (fulfillments?.length ?? 0) > 0 ||
    (claimedPurchases?.length ?? 0) > 0;

  // hasAccess = account access. canGenerate = permission to spend remaining balance.
  const canGenerate = hasToolEntitlement(subscriptionStatus, credits);
  const hasAccess = subscriptionStatus === "active" || hasPreviousPurchase;

  return {
    clerkUserId,
    userId: user.id,
    credits,
    plan: userRecord.plan ?? null,
    subscriptionStatus,
    currentPeriodEnd: subscription?.current_period_end ?? null,
    canGenerate,
    hasAccess,
  };
}

export async function requireToolPageAccess() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const access = await getToolAccessForClerkUser(userId);
  if (!access.hasAccess) redirect("/pricing");
  return access;
}

export async function requireToolApiAccess() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await getToolAccessForClerkUser(userId);
  if (!access.hasAccess) {
    return NextResponse.json(
      { error: "A previous purchase is required." },
      { status: 403 }
    );
  }

  return access;
}
