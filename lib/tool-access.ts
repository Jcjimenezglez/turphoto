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
  hasAccess: boolean;
};

export async function getToolAccessForClerkUser(clerkUserId: string): Promise<ToolAccess> {
  const user = await getOrCreateUser(clerkUserId);
  const supabase = createAdminClient();

  const [{ data: userRecord, error: userError }, { data: subscription, error: subscriptionError }] =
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
    ]);

  if (userError || !userRecord) {
    console.error("Tool access user lookup error:", userError);
    throw new Error(userError?.message || "Failed to load user access");
  }

  if (subscriptionError && subscriptionError.code !== "PGRST116") {
    console.error("Tool access subscription lookup error:", subscriptionError);
    throw new Error(subscriptionError.message || "Failed to load subscription access");
  }

  const credits = userRecord.credits ?? 0;
  const subscriptionStatus = subscription?.status ?? null;

  // En localhost: permite acceder al tool sin suscripción (añade DEV_TOOL_BYPASS=true en .env.local)
  const devBypass =
    process.env.NODE_ENV === "development" && process.env.DEV_TOOL_BYPASS === "true";

  return {
    clerkUserId,
    userId: user.id,
    credits,
    plan: userRecord.plan ?? null,
    subscriptionStatus,
    currentPeriodEnd: subscription?.current_period_end ?? null,
    hasAccess: devBypass || hasToolEntitlement(subscriptionStatus, credits),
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
      { error: "An active subscription or available credits are required." },
      { status: 403 }
    );
  }

  return access;
}
