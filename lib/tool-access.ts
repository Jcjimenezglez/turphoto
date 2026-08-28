import "server-only";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { hasToolEntitlement } from "@/lib/billing";
import { isTransientSupabaseEdgeError, sleepMs, toPublicApiError } from "@/lib/public-api-error";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createToolRequestId } from "@/lib/tool-observability";

export type ToolAccess = {
  clerkUserId: string;
  userId: string;
  credits: number;
  plan: string | null;
  subscriptionStatus: string | null;
  currentPeriodEnd: string | null;
  canGenerate: boolean;
  hasAccess: boolean;
  /** True when the user has a paid fulfillment/claim or plan — not free-trial-only. */
  hasPaidEntitlement: boolean;
};

const LOCAL_DEV_ACCESS_EMAIL = "jcjimenezglez@gmail.com";
const LOCAL_DEV_ACCESS_CREDITS = 999;

/** Avoid infinite Next.js `loading.tsx` when Supabase is slow or throttled (e.g. egress limits). */
const TOOL_ACCESS_LOOKUP_TIMEOUT_MS = 12_000;

function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(timeoutMessage)), ms);
    promise.then(
      (value) => {
        clearTimeout(t);
        resolve(value);
      },
      (err) => {
        clearTimeout(t);
        reject(err);
      }
    );
  });
}

function normalizeEmail(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

async function hasLocalDevAccessOverride(clerkUserId: string) {
  if (process.env.NODE_ENV !== "development") return false;

  const client = await clerkClient();
  const clerkUser = await client.users.getUser(clerkUserId);
  const primaryEmail =
    clerkUser.emailAddresses.find((email) => email.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    null;

  return normalizeEmail(primaryEmail) === LOCAL_DEV_ACCESS_EMAIL;
}

async function loadToolAccessForClerkUser(clerkUserId: string): Promise<ToolAccess> {
  const user = await getOrCreateUser(clerkUserId);
  const supabase = createAdminClient();

  const { data: userRecord, error: userError } = await supabase
    .from("users")
    .select("credits, plan")
    .eq("id", user.id)
    .single();

  if (userError || !userRecord) {
    console.error("Tool access user lookup error:", userError);
    throw new Error(userError?.message || "Failed to load user access");
  }

  const credits = userRecord.credits ?? 0;
  const hasPlan = Boolean(userRecord.plan);
  const hasDirectAccess = hasPlan || credits > 0;

  let hasPaidPurchase = hasPlan;
  if (!hasPaidPurchase) {
    const [
      { data: fulfillments, error: fulfillmentError },
      { data: claimedPurchases, error: claimedPurchasesError },
    ] = await Promise.all([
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

    if (fulfillmentError) {
      console.error("Tool access fulfillment lookup error:", fulfillmentError);
      throw new Error(fulfillmentError.message || "Failed to load checkout access");
    }

    if (claimedPurchasesError) {
      console.error("Tool access claimed purchase lookup error:", claimedPurchasesError);
      throw new Error(claimedPurchasesError.message || "Failed to load claimed purchase access");
    }

    hasPaidPurchase =
      (fulfillments?.length ?? 0) > 0 ||
      (claimedPurchases?.length ?? 0) > 0;
  }

  // hasAccess = paid purchase or remaining credits. canGenerate = spend remaining balance.
  const canGenerate = hasToolEntitlement(null, credits);
  const hasAccess = hasDirectAccess || hasPaidPurchase;

  if (await hasLocalDevAccessOverride(clerkUserId)) {
    return {
      clerkUserId,
      userId: user.id,
      credits: Math.max(credits, LOCAL_DEV_ACCESS_CREDITS),
      plan: userRecord.plan ?? "local_dev_override",
      subscriptionStatus: null,
      currentPeriodEnd: null,
      canGenerate: true,
      hasAccess: true,
      hasPaidEntitlement: true,
    };
  }

  return {
    clerkUserId,
    userId: user.id,
    credits,
    plan: userRecord.plan ?? null,
    subscriptionStatus: null,
    currentPeriodEnd: null,
    canGenerate,
    hasAccess,
    hasPaidEntitlement: hasPaidPurchase,
  };
}

async function loadToolAccessForClerkUserWithRetry(clerkUserId: string): Promise<ToolAccess> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await loadToolAccessForClerkUser(clerkUserId);
    } catch (err) {
      lastError = err;
      const message = err instanceof Error ? err.message : String(err);
      if (!isTransientSupabaseEdgeError({ message }) || attempt === 2) throw err;
      await sleepMs(300 * (attempt + 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Failed to load user access");
}

export async function getToolAccessForClerkUser(clerkUserId: string): Promise<ToolAccess> {
  return withTimeout(
    loadToolAccessForClerkUserWithRetry(clerkUserId),
    TOOL_ACCESS_LOOKUP_TIMEOUT_MS,
    "Account data took too long to load. Your database may be slow or over quota—try again in a moment."
  );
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
    return NextResponse.json(
      {
        error: "Unauthorized",
        code: "auth_unauthorized",
        source: "auth",
        requestId: createToolRequestId("tool_access"),
      },
      { status: 401 }
    );
  }

  try {
    const access = await getToolAccessForClerkUser(userId);
    if (!access.hasAccess) {
      return NextResponse.json(
        {
          error: "Buy a photo package to use the editor.",
          code: "billing_access_required",
          source: "billing",
          requestId: createToolRequestId("tool_access"),
        },
        { status: 403 }
      );
    }
    return access;
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to load account";
    const message = toPublicApiError(
      raw,
      "Account data took too long to load. Your database may be slow or over quota—try again in a moment."
    );
    const isTimeout = /took too long|timeout|522|524|520/i.test(`${raw} ${message}`);
    console.error("requireToolApiAccess failed:", err);
    return NextResponse.json(
      {
        error: message,
        code: isTimeout ? "tool_access_timeout" : "tool_access_failed",
        source: "supabase",
        requestId: createToolRequestId("tool_access"),
      },
      { status: isTimeout ? 503 : 500 }
    );
  }
}
