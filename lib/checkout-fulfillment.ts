import "server-only";

import Stripe from "stripe";
import { createClerkClient } from "@clerk/backend";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCreditsByPriceId, isPlanPriceId, normalizePlanFromPriceId } from "@/lib/billing-server";
import { getStripe } from "@/lib/stripe";
import { REFERRAL_CREDITS_CAP } from "@/lib/referrals";

type CheckoutPurchaseType = "plan" | "credit_pack";
type CheckoutAccessStage =
  | "stripe_session_lookup"
  | "payment_state"
  | "price_resolution"
  | "email_resolution"
  | "purchase_record"
  | "claim_state"
  | "claim_mismatch"
  | "clerk_user"
  | "supabase_user"
  | "fulfillment_lookup"
  | "credit_grant"
  | "fulfillment_mark";
type CheckoutClaimStatus = "unclaimed" | "claimed" | "needs_review";

type ClaimEvent = {
  at: string;
  type: string;
  email?: string | null;
  clerkUserId?: string | null;
  detail?: string | null;
};

type CheckoutPurchaseClaimRow = {
  stripe_session_id: string;
  stripe_customer_id: string | null;
  initiated_clerk_user_id: string | null;
  checkout_email: string | null;
  price_id: string;
  purchase_type: CheckoutPurchaseType;
  plan_key: string | null;
  credits_granted: number;
  payment_status: string;
  claim_status: CheckoutClaimStatus;
  claimed_clerk_user_id: string | null;
  claimed_user_id: string | null;
  claimed_email: string | null;
  fulfilled_at: string | null;
  claimed_at: string | null;
  last_claim_attempt_at: string | null;
  last_claim_attempt_email: string | null;
  claim_review_reason: string | null;
  claim_events: ClaimEvent[] | null;
  referral_code: string | null;
  referral_referrer_user_id: string | null;
  referral_buyer_ip: string | null;
  created_at: string;
  updated_at: string;
};

export type CheckoutPurchaseRecord = {
  sessionId: string;
  paymentIntentId: string | null;
  stripeCustomerId: string | null;
  initiatedClerkUserId: string | null;
  checkoutEmail: string | null;
  priceId: string;
  purchaseType: CheckoutPurchaseType;
  planKey: string | null;
  creditsGranted: number;
  paymentStatus: string;
  claimStatus: CheckoutClaimStatus;
  claimedClerkUserId: string | null;
  claimedUserId: string | null;
  claimedEmail: string | null;
  fulfilledAt: string | null;
  claimedAt: string | null;
  lastClaimAttemptAt: string | null;
  lastClaimAttemptEmail: string | null;
  claimReviewReason: string | null;
  claimEvents: ClaimEvent[];
  referralCode: string | null;
  referralReferrerUserId: string | null;
  referralBuyerIp: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CheckoutPurchaseStatus = {
  sessionId: string;
  checkoutEmail: string | null;
  purchaseType: CheckoutPurchaseType;
  planKey: string | null;
  creditsGranted: number;
  claimStatus: CheckoutClaimStatus;
  claimReviewReason: string | null;
  isClaimedByCurrentUser: boolean;
};

export type CheckoutReconcileResult = {
  sessionId: string;
  status: "claimed" | "already_claimed" | "needs_review" | "unclaimed" | "claim_failed";
  claimStatus: CheckoutClaimStatus;
  initiatedClerkUserId: string | null;
  claimedClerkUserId: string | null;
  claimedEmail: string | null;
  reason: string | null;
  retryable: boolean;
  code: string | null;
};

export type CheckoutClaimResult =
  | {
      status: "claimed";
      sessionId: string;
      checkoutEmail: string | null;
      accountEmail: string | null;
      redirectUrl: string;
    }
  | {
      status: "needs_review";
      sessionId: string;
      checkoutEmail: string | null;
      accountEmail: string | null;
      reason: string;
    }
  | {
      status: "already_claimed";
      sessionId: string;
      checkoutEmail: string | null;
      claimedEmail: string | null;
    };

const ACCESS_FINALIZING_MESSAGE = "We're still finalizing your purchase. Please try again in a moment.";
const ACCESS_SUPPORT_MESSAGE = "We couldn't finish setting up your purchase automatically. Please sign in or contact support.";

function logCheckoutEvent(event: string, details: Record<string, unknown>) {
  console.info("[checkout-fulfillment]", { event, ...details });
}

export class CheckoutAccessError extends Error {
  readonly code: string;
  readonly stage: CheckoutAccessStage;
  readonly retryable: boolean;
  readonly statusCode: number;
  readonly publicMessage: string;
  readonly retryAfterMs: number | null;

  constructor(params: {
    message: string;
    code: string;
    stage: CheckoutAccessStage;
    retryable: boolean;
    statusCode: number;
    publicMessage: string;
    retryAfterMs?: number | null;
    cause?: unknown;
  }) {
    super(params.message, { cause: params.cause });
    this.name = "CheckoutAccessError";
    this.code = params.code;
    this.stage = params.stage;
    this.retryable = params.retryable;
    this.statusCode = params.statusCode;
    this.publicMessage = params.publicMessage;
    this.retryAfterMs = params.retryAfterMs ?? null;
  }
}

function inferRetryable(stage: CheckoutAccessStage, message: string) {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("not ready") ||
    normalized.includes("timed out") ||
    normalized.includes("timeout") ||
    normalized.includes("too many requests") ||
    normalized.includes("rate limit") ||
    normalized.includes("temporar")
  ) {
    return true;
  }

  return !["price_resolution", "email_resolution", "claim_mismatch"].includes(stage);
}

function wrapCheckoutAccessError(
  stage: CheckoutAccessStage,
  error: unknown,
  overrides?: Partial<Pick<CheckoutAccessError, "code" | "retryable" | "statusCode" | "publicMessage" | "retryAfterMs">>
) {
  if (error instanceof CheckoutAccessError) return error;

  const message = error instanceof Error ? error.message : "Unknown checkout access error";
  const retryable = overrides?.retryable ?? inferRetryable(stage, message);

  return new CheckoutAccessError({
    message,
    code: overrides?.code ?? stage,
    stage,
    retryable,
    statusCode: overrides?.statusCode ?? (retryable ? 503 : 500),
    publicMessage: overrides?.publicMessage ?? (retryable ? ACCESS_FINALIZING_MESSAGE : ACCESS_SUPPORT_MESSAGE),
    retryAfterMs: overrides?.retryAfterMs ?? (retryable ? 4000 : null),
    cause: error,
  });
}

function normalizeEmail(email?: string | null) {
  return typeof email === "string" ? email.trim().toLowerCase() : null;
}

function getPrimaryEmail(user: {
  primaryEmailAddressId: string | null;
  emailAddresses: Array<{ id: string; emailAddress: string }>;
}) {
  return (
    user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId)?.emailAddress ??
    user.emailAddresses[0]?.emailAddress ??
    null
  );
}

function toClaimEvents(value: ClaimEvent[] | null | unknown): ClaimEvent[] {
  return Array.isArray(value) ? (value as ClaimEvent[]) : [];
}

function appendClaimEvent(existing: ClaimEvent[] | null | unknown, event: ClaimEvent) {
  return [...toClaimEvents(existing), event].slice(-20);
}

function mapRowToPurchaseRecord(
  row: CheckoutPurchaseClaimRow,
  overrides?: Partial<Pick<
    CheckoutPurchaseRecord,
    "referralCode" | "referralReferrerUserId" | "referralBuyerIp" | "paymentIntentId"
  >>
): CheckoutPurchaseRecord {
  return {
    sessionId: row.stripe_session_id,
    paymentIntentId: overrides?.paymentIntentId ?? null,
    stripeCustomerId: row.stripe_customer_id,
    initiatedClerkUserId: row.initiated_clerk_user_id,
    checkoutEmail: row.checkout_email,
    priceId: row.price_id,
    purchaseType: row.purchase_type,
    planKey: row.plan_key,
    creditsGranted: row.credits_granted,
    paymentStatus: row.payment_status,
    claimStatus: row.claim_status,
    claimedClerkUserId: row.claimed_clerk_user_id,
    claimedUserId: row.claimed_user_id,
    claimedEmail: row.claimed_email,
    fulfilledAt: row.fulfilled_at,
    claimedAt: row.claimed_at,
    lastClaimAttemptAt: row.last_claim_attempt_at,
    lastClaimAttemptEmail: row.last_claim_attempt_email,
    claimReviewReason: row.claim_review_reason,
    claimEvents: toClaimEvents(row.claim_events),
    referralCode: overrides?.referralCode ?? row.referral_code ?? null,
    referralReferrerUserId: overrides?.referralReferrerUserId ?? row.referral_referrer_user_id ?? null,
    referralBuyerIp: overrides?.referralBuyerIp ?? row.referral_buyer_ip ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getReferralMetadata(session: Stripe.Checkout.Session) {
  const code = session.metadata?.referral_code?.trim() || null;
  const referrerUserId = session.metadata?.referral_referrer_user_id?.trim() || null;
  const buyerIp = session.metadata?.referral_buyer_ip?.trim() || null;
  return { code, referrerUserId, buyerIp };
}

function getSessionPaymentIntentId(session: Stripe.Checkout.Session): string | null {
  if (!session.payment_intent) return null;
  if (typeof session.payment_intent === "string") return session.payment_intent;
  return session.payment_intent.id ?? null;
}

async function getCheckoutPriceId(session: Stripe.Checkout.Session) {
  const metadataPriceId = session.metadata?.price_id?.trim();
  if (metadataPriceId) return metadataPriceId;

  const stripe = getStripe();
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 1 });
  return lineItems.data[0]?.price?.id?.trim() ?? null;
}

function getCustomCreditsFromMetadata(session: Stripe.Checkout.Session) {
  const rawValue = session.metadata?.custom_credits?.trim();
  if (!rawValue) return null;

  const parsed = Number.parseInt(rawValue, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function getCheckoutEmail(session: Stripe.Checkout.Session) {
  const directEmail = session.customer_details?.email?.trim() || session.customer_email?.trim();
  if (directEmail) return directEmail;

  if (typeof session.customer === "string") {
    const stripe = getStripe();
    const customer = await stripe.customers.retrieve(session.customer);
    if (!("deleted" in customer)) {
      return customer.email?.trim() ?? null;
    }
  }

  return null;
}

async function resolveCheckoutPurchase(session: Stripe.Checkout.Session) {
  const isSettledPayment = session.payment_status === "paid" || session.payment_status === "no_payment_required";
  if (session.mode !== "payment" || !isSettledPayment) {
    throw new CheckoutAccessError({
      message: `Checkout session is not ready for fulfillment (${session.payment_status})`,
      code: "session_not_ready",
      stage: "payment_state",
      retryable: true,
      statusCode: 409,
      publicMessage: ACCESS_FINALIZING_MESSAGE,
      retryAfterMs: 4000,
    });
  }

  let priceId: string | null;
  try {
    priceId = await getCheckoutPriceId(session);
  } catch (error) {
    throw wrapCheckoutAccessError("price_resolution", error, {
      code: "price_lookup_failed",
      retryable: false,
      statusCode: 422,
      publicMessage: ACCESS_SUPPORT_MESSAGE,
    });
  }

  if (!priceId) {
    throw new CheckoutAccessError({
      message: "Missing Stripe price ID for checkout session",
      code: "price_missing",
      stage: "price_resolution",
      retryable: false,
      statusCode: 422,
      publicMessage: ACCESS_SUPPORT_MESSAGE,
    });
  }

  const checkoutEmail = await getCheckoutEmail(session);
  const customCredits = getCustomCreditsFromMetadata(session);
  const purchaseType: CheckoutPurchaseType =
    customCredits !== null || !isPlanPriceId(priceId) ? "credit_pack" : "plan";

  if (!checkoutEmail && purchaseType === "plan") {
    throw new CheckoutAccessError({
      message: "Unable to resolve buyer email after checkout",
      code: "email_unavailable",
      stage: "email_resolution",
      retryable: false,
      statusCode: 422,
      publicMessage: ACCESS_SUPPORT_MESSAGE,
    });
  }

  const referral = getReferralMetadata(session);

  return {
    sessionId: session.id,
    paymentIntentId: getSessionPaymentIntentId(session),
    stripeCustomerId: typeof session.customer === "string" ? session.customer : null,
    initiatedClerkUserId: session.metadata?.clerk_user_id?.trim() || null,
    checkoutEmail,
    priceId,
    purchaseType,
    planKey: purchaseType === "plan" ? normalizePlanFromPriceId(priceId) : null,
    creditsGranted: customCredits ?? getCreditsByPriceId(priceId),
    paymentStatus: session.payment_status,
    referralCode: referral.code,
    referralReferrerUserId: referral.referrerUserId,
    referralBuyerIp: referral.buyerIp,
  };
}

async function getCheckoutSession(sessionId: string) {
  const stripe = getStripe();

  try {
    return await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    throw wrapCheckoutAccessError("stripe_session_lookup", error, {
      code: "session_lookup_failed",
    });
  }
}

async function loadCheckoutPurchaseRow(sessionId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("checkout_purchase_claims")
    .select("*")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();

  if (error) {
    throw wrapCheckoutAccessError("purchase_record", error, {
      code: "purchase_record_lookup_failed",
    });
  }

  return (data as CheckoutPurchaseClaimRow | null) ?? null;
}

async function updateCheckoutPurchaseRow(
  sessionId: string,
  values: Record<string, unknown>
): Promise<CheckoutPurchaseRecord> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("checkout_purchase_claims")
    .update({
      ...values,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_session_id", sessionId)
    .select("*")
    .single();

  if (error || !data) {
    throw wrapCheckoutAccessError("purchase_record", error, {
      code: "purchase_record_update_failed",
    });
  }

  return mapRowToPurchaseRecord(data as CheckoutPurchaseClaimRow);
}

export async function ensureCheckoutPurchaseRecord(session: Stripe.Checkout.Session): Promise<CheckoutPurchaseRecord> {
  const purchase = await resolveCheckoutPurchase(session);
  const existing = await loadCheckoutPurchaseRow(session.id);
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const overrides = {
    paymentIntentId: purchase.paymentIntentId,
    referralCode: purchase.referralCode,
    referralReferrerUserId: purchase.referralReferrerUserId,
    referralBuyerIp: purchase.referralBuyerIp,
  } as const;

  if (existing) {
    const nextEvents =
      existing.payment_status !== purchase.paymentStatus
        ? appendClaimEvent(existing.claim_events, {
            at: now,
            type: "payment_status_updated",
            email: purchase.checkoutEmail,
            clerkUserId: purchase.initiatedClerkUserId,
            detail: purchase.paymentStatus,
          })
        : toClaimEvents(existing.claim_events);

    const { data, error } = await supabase
      .from("checkout_purchase_claims")
      .update({
        stripe_customer_id: purchase.stripeCustomerId,
        initiated_clerk_user_id: purchase.initiatedClerkUserId,
        checkout_email: purchase.checkoutEmail ?? existing.checkout_email,
        price_id: purchase.priceId,
        purchase_type: purchase.purchaseType,
        plan_key: purchase.planKey,
        credits_granted: purchase.creditsGranted,
        payment_status: purchase.paymentStatus,
        fulfilled_at: existing.fulfilled_at ?? now,
        referral_code: purchase.referralCode ?? existing.referral_code,
        referral_referrer_user_id: purchase.referralReferrerUserId ?? existing.referral_referrer_user_id,
        referral_buyer_ip: purchase.referralBuyerIp ?? existing.referral_buyer_ip,
        claim_events: nextEvents,
        updated_at: now,
      })
      .eq("stripe_session_id", session.id)
      .select("*")
      .single();

    if (error || !data) {
      throw wrapCheckoutAccessError("purchase_record", error, {
        code: "purchase_record_sync_failed",
      });
    }

    return mapRowToPurchaseRecord(data as CheckoutPurchaseClaimRow, overrides);
  }

  const { data, error } = await supabase
    .from("checkout_purchase_claims")
    .insert({
      stripe_session_id: purchase.sessionId,
      stripe_customer_id: purchase.stripeCustomerId,
      initiated_clerk_user_id: purchase.initiatedClerkUserId,
      checkout_email: purchase.checkoutEmail,
      price_id: purchase.priceId,
      purchase_type: purchase.purchaseType,
      plan_key: purchase.planKey,
      credits_granted: purchase.creditsGranted,
      payment_status: purchase.paymentStatus,
      claim_status: "unclaimed",
      fulfilled_at: now,
      referral_code: purchase.referralCode,
      referral_referrer_user_id: purchase.referralReferrerUserId,
      referral_buyer_ip: purchase.referralBuyerIp,
      claim_events: [
        {
          at: now,
          type: "purchase_recorded",
          email: purchase.checkoutEmail,
          clerkUserId: purchase.initiatedClerkUserId,
          detail: purchase.paymentStatus,
        },
      ],
    })
    .select("*")
    .single();

  if (error || !data) {
    throw wrapCheckoutAccessError("purchase_record", error, {
      code: "purchase_record_create_failed",
    });
  }

  return mapRowToPurchaseRecord(data as CheckoutPurchaseClaimRow, overrides);
}

async function ensureCheckoutPurchaseRecordBySessionId(sessionId: string) {
  const session = await getCheckoutSession(sessionId);
  return ensureCheckoutPurchaseRecord(session);
}

async function getStoredCheckoutPurchaseRecord(sessionId: string) {
  const row = await loadCheckoutPurchaseRow(sessionId);
  return row ? mapRowToPurchaseRecord(row) : null;
}

export async function getCheckoutPurchaseRecord(sessionId: string) {
  return (await getStoredCheckoutPurchaseRecord(sessionId)) ?? ensureCheckoutPurchaseRecordBySessionId(sessionId);
}

async function getCurrentClerkUser(clerkUserId: string) {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) {
    throw wrapCheckoutAccessError("clerk_user", new Error("Missing CLERK_SECRET_KEY"), {
      code: "clerk_secret_missing",
      retryable: false,
      statusCode: 500,
      publicMessage: ACCESS_SUPPORT_MESSAGE,
    });
  }

  const client = createClerkClient({ secretKey });

  try {
    return await client.users.getUser(clerkUserId);
  } catch (error) {
    throw wrapCheckoutAccessError("clerk_user", error, {
      code: "clerk_user_lookup_failed",
    });
  }
}

async function ensureSupabaseUser(params: {
  clerkUserId: string;
  email: string | null;
  stripeCustomerId: string | null;
}) {
  const supabase = createAdminClient();
  const { data: existing, error: existingError } = await supabase
    .from("users")
    .select("id, credits, stripe_customer_id, email")
    .eq("clerk_user_id", params.clerkUserId)
    .maybeSingle();

  if (existingError) {
    throw wrapCheckoutAccessError("supabase_user", existingError, {
      code: "supabase_user_lookup_failed",
    });
  }

  if (existing) {
    const nextStripeCustomerId = params.stripeCustomerId ?? existing.stripe_customer_id ?? null;
    const nextEmail = existing.email ?? params.email;

    if (nextStripeCustomerId !== existing.stripe_customer_id || nextEmail !== existing.email) {
      const { error: updateError } = await supabase
        .from("users")
        .update({
          stripe_customer_id: nextStripeCustomerId,
          email: nextEmail,
        })
        .eq("id", existing.id);

      if (updateError) {
        throw wrapCheckoutAccessError("supabase_user", updateError, {
          code: "supabase_user_update_failed",
        });
      }
    }

    return {
      id: existing.id,
      credits: existing.credits ?? 0,
      email: nextEmail,
    };
  }

  const { data: created, error: createError } = await supabase
    .from("users")
    .insert({
      clerk_user_id: params.clerkUserId,
      email: params.email,
      stripe_customer_id: params.stripeCustomerId,
    })
    .select("id, credits, stripe_customer_id, email")
    .single();

  if (createError || !created) {
    throw wrapCheckoutAccessError("supabase_user", createError, {
      code: "supabase_user_create_failed",
    });
  }

  return {
    id: created.id,
    credits: created.credits ?? 0,
    email: created.email ?? params.email,
  };
}

async function loadExistingFulfillment(sessionId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id, clerk_user_id, user_id, email")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();

  if (error) {
    throw wrapCheckoutAccessError("fulfillment_lookup", error, {
      code: "fulfillment_lookup_failed",
    });
  }

  return data as {
    stripe_session_id: string;
    clerk_user_id: string;
    user_id: string;
    email: string | null;
  } | null;
}

type ReferralBlockReason =
  | "shared_email"
  | "shared_ip"
  | "shared_card"
  | "referrer_not_found"
  | "self_referral";

type ReferralRewardStatus =
  | "granted"
  | "voided"
  | "blocked_abuse"
  | "blocked_cap"
  | "blocked_not_first_purchase";

async function insertReferralRewardRow(params: {
  referrerUserId: string;
  referredUserId: string;
  fulfillmentSessionId: string;
  creditsGranted: number;
  status: ReferralRewardStatus;
  blockReason: string | null;
}) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("referral_rewards").insert({
    referrer_user_id: params.referrerUserId,
    referred_user_id: params.referredUserId,
    fulfillment_session_id: params.fulfillmentSessionId,
    credits_granted: params.creditsGranted,
    status: params.status,
    block_reason: params.blockReason,
  });

  if (error) {
    const message = `${error.message || ""}`.toLowerCase();
    if (message.includes("duplicate") || message.includes("unique")) {
      return false;
    }
    throw new Error(error.message || "Failed to insert referral reward");
  }
  return true;
}

async function incrementReferrerCredits(params: {
  referrerUserId: string;
  credits: number;
}) {
  if (params.credits <= 0) return;
  const supabase = createAdminClient();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data: row, error } = await supabase
      .from("users")
      .select("credits, referral_credits_earned")
      .eq("id", params.referrerUserId)
      .maybeSingle();

    if (error || !row) {
      throw new Error(error?.message || "Failed to load referrer");
    }

    const beforeCredits = row.credits ?? 0;
    const beforeEarned = row.referral_credits_earned ?? 0;
    const afterCredits = beforeCredits + params.credits;
    const afterEarned = beforeEarned + params.credits;

    const { data: updated, error: updateError } = await supabase
      .from("users")
      .update({ credits: afterCredits, referral_credits_earned: afterEarned })
      .eq("id", params.referrerUserId)
      .eq("credits", beforeCredits)
      .eq("referral_credits_earned", beforeEarned)
      .select("id")
      .maybeSingle();

    if (updateError) {
      throw new Error(updateError.message || "Failed to update referrer credits");
    }

    if (updated) {
      await supabase.from("credit_adjustments").insert({
        user_id: params.referrerUserId,
        admin_clerk_user_id: "system:referral_program",
        admin_email: null,
        delta: params.credits,
        before_credits: beforeCredits,
        after_credits: afterCredits,
        reason: "referral_reward",
      });
      return;
    }
  }

  throw new Error("Referrer balance changed while applying reward");
}

async function buyerPaymentMethodFingerprint(
  sessionId: string,
  fallbackPaymentIntentId: string | null
): Promise<string | null> {
  const stripe = getStripe();

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent.payment_method"],
    });
    const paymentIntent =
      session.payment_intent && typeof session.payment_intent !== "string"
        ? session.payment_intent
        : null;
    const method =
      paymentIntent?.payment_method && typeof paymentIntent.payment_method !== "string"
        ? paymentIntent.payment_method
        : null;
    const fp = method?.card?.fingerprint ?? null;
    if (fp) return fp;
  } catch (error) {
    console.warn("[referrals] retrieve checkout session for fingerprint failed", error);
  }

  if (fallbackPaymentIntentId) {
    try {
      const pi = await stripe.paymentIntents.retrieve(fallbackPaymentIntentId, {
        expand: ["payment_method"],
      });
      const method = typeof pi.payment_method !== "string" ? pi.payment_method : null;
      return method?.card?.fingerprint ?? null;
    } catch (error) {
      console.warn("[referrals] retrieve payment intent for fingerprint failed", error);
    }
  }

  return null;
}

async function referrerHasSharedCardFingerprint(params: {
  referrerStripeCustomerId: string | null;
  buyerFingerprint: string | null;
}): Promise<boolean> {
  if (!params.buyerFingerprint || !params.referrerStripeCustomerId) return false;

  const stripe = getStripe();
  try {
    const methods = await stripe.customers.listPaymentMethods(
      params.referrerStripeCustomerId,
      { type: "card", limit: 20 }
    );
    return methods.data.some((pm) => pm.card?.fingerprint === params.buyerFingerprint);
  } catch (error) {
    console.warn("[referrals] listPaymentMethods failed", error);
    return false;
  }
}

async function processReferralReward(record: CheckoutPurchaseRecord, buyer: {
  userId: string;
  email: string | null;
}) {
  if (record.purchaseType !== "plan") return;
  const supabase = createAdminClient();
  let referrerUserId = record.referralReferrerUserId;

  if (!referrerUserId) {
    const { data: buyerReferral, error: buyerReferralError } = await supabase
      .from("users")
      .select("referred_by_user_id")
      .eq("id", buyer.userId)
      .maybeSingle();

    if (buyerReferralError) {
      console.error("[referrals] buyer referral fallback failed", buyerReferralError);
      return;
    }

    referrerUserId = buyerReferral?.referred_by_user_id ?? null;
  }

  if (!referrerUserId) return;
  if (referrerUserId === buyer.userId) {
    await insertReferralRewardRow({
      referrerUserId,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_abuse",
      blockReason: "self_referral" satisfies ReferralBlockReason,
    }).catch(() => false);
    return;
  }

  const { count: fulfillmentCount, error: countError } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id", { count: "exact", head: true })
    .eq("user_id", buyer.userId);
  if (countError) {
    console.error("[referrals] buyer fulfillment count failed", countError);
    return;
  }

  if ((fulfillmentCount ?? 0) > 1) {
    await insertReferralRewardRow({
      referrerUserId,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_not_first_purchase",
      blockReason: null,
    }).catch(() => false);
    return;
  }

  const { data: referrer, error: referrerError } = await supabase
    .from("users")
    .select("id, email, signup_ip, stripe_customer_id, referral_credits_earned")
    .eq("id", referrerUserId)
    .maybeSingle();

  if (referrerError || !referrer) {
    console.error("[referrals] referrer lookup failed", referrerError);
    await insertReferralRewardRow({
      referrerUserId,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_abuse",
      blockReason: "referrer_not_found" satisfies ReferralBlockReason,
    }).catch(() => false);
    return;
  }

  const referrerEmail = referrer.email?.trim().toLowerCase() ?? null;
  const buyerEmail = buyer.email?.trim().toLowerCase() ?? null;
  if (referrerEmail && buyerEmail && referrerEmail === buyerEmail) {
    await insertReferralRewardRow({
      referrerUserId: referrer.id,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_abuse",
      blockReason: "shared_email" satisfies ReferralBlockReason,
    }).catch(() => false);
    return;
  }

  if (record.referralBuyerIp && referrer.signup_ip && record.referralBuyerIp === referrer.signup_ip) {
    await insertReferralRewardRow({
      referrerUserId: referrer.id,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_abuse",
      blockReason: "shared_ip" satisfies ReferralBlockReason,
    }).catch(() => false);
    return;
  }

  const buyerFingerprint = await buyerPaymentMethodFingerprint(
    record.sessionId,
    record.paymentIntentId
  );
  const sharedCard = await referrerHasSharedCardFingerprint({
    referrerStripeCustomerId: referrer.stripe_customer_id ?? null,
    buyerFingerprint,
  });
  if (sharedCard) {
    await insertReferralRewardRow({
      referrerUserId: referrer.id,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_abuse",
      blockReason: "shared_card" satisfies ReferralBlockReason,
    }).catch(() => false);
    return;
  }

  const earned = referrer.referral_credits_earned ?? 0;
  const remaining = Math.max(REFERRAL_CREDITS_CAP - earned, 0);
  if (remaining <= 0) {
    await insertReferralRewardRow({
      referrerUserId: referrer.id,
      referredUserId: buyer.userId,
      fulfillmentSessionId: record.sessionId,
      creditsGranted: 0,
      status: "blocked_cap",
      blockReason: null,
    }).catch(() => false);
    return;
  }

  const grantAmount = Math.min(record.creditsGranted, remaining);
  const inserted = await insertReferralRewardRow({
    referrerUserId: referrer.id,
    referredUserId: buyer.userId,
    fulfillmentSessionId: record.sessionId,
    creditsGranted: grantAmount,
    status: "granted",
    blockReason: null,
  });

  if (!inserted) return;

  await incrementReferrerCredits({
    referrerUserId: referrer.id,
    credits: grantAmount,
  });

  logCheckoutEvent("referral_reward_granted", {
    sessionId: record.sessionId,
    referrerUserId: referrer.id,
    referredUserId: buyer.userId,
    creditsGranted: grantAmount,
    creditsPurchased: record.creditsGranted,
    cappedAt500: grantAmount < record.creditsGranted,
  });
}

async function grantPurchaseToUser(record: CheckoutPurchaseRecord, current: {
  clerkUserId: string;
  email: string | null;
}) {
  const supabaseUser = await ensureSupabaseUser({
    clerkUserId: current.clerkUserId,
    email: current.email ?? record.checkoutEmail,
    stripeCustomerId: record.stripeCustomerId,
  });

  const supabase = createAdminClient();
  const existingFulfillment = await loadExistingFulfillment(record.sessionId);

  if (existingFulfillment && existingFulfillment.clerk_user_id !== current.clerkUserId) {
    return {
      status: "already_claimed" as const,
      userId: existingFulfillment.user_id,
      email: existingFulfillment.email,
    };
  }

  if (!existingFulfillment) {
    const { error: insertError } = await supabase.from("checkout_fulfillments").insert({
      stripe_session_id: record.sessionId,
      stripe_customer_id: record.stripeCustomerId,
      clerk_user_id: current.clerkUserId,
      user_id: supabaseUser.id,
      email: record.checkoutEmail,
      price_id: record.priceId,
      purchase_type: record.purchaseType,
      plan_key: record.planKey,
      credits_granted: record.creditsGranted,
      fulfilled_at: record.fulfilledAt ?? new Date().toISOString(),
    });

    if (insertError) {
      throw wrapCheckoutAccessError("credit_grant", insertError, {
        code: "fulfillment_insert_failed",
      });
    }

    try {
      const { error: updateUserError } = await supabase
        .from("users")
        .update({
          credits: (supabaseUser.credits ?? 0) + record.creditsGranted,
          email: supabaseUser.email ?? current.email ?? record.checkoutEmail,
          stripe_customer_id: record.stripeCustomerId,
          ...(record.planKey ? { plan: record.planKey } : {}),
        })
        .eq("id", supabaseUser.id);

      if (updateUserError) {
        throw wrapCheckoutAccessError("credit_grant", updateUserError, {
          code: "credit_grant_failed",
        });
      }
    } catch (error) {
      await supabase.from("checkout_fulfillments").delete().eq("stripe_session_id", record.sessionId);
      throw wrapCheckoutAccessError("credit_grant", error, {
        code: "credit_grant_rollback",
      });
    }

    try {
      await processReferralReward(record, {
        userId: supabaseUser.id,
        email: supabaseUser.email ?? current.email ?? record.checkoutEmail,
      });
    } catch (error) {
      console.error("[referrals] processReferralReward failed", {
        sessionId: record.sessionId,
        error,
      });
    }
  }

  return {
    status: "claimed" as const,
    userId: supabaseUser.id,
    email: supabaseUser.email ?? current.email ?? record.checkoutEmail,
  };
}

function getClaimMismatchReason(record: CheckoutPurchaseRecord, currentEmail: string | null) {
  if (record.checkoutEmail && currentEmail) {
    return `Purchase email ${record.checkoutEmail} does not match signed-in email ${currentEmail}.`;
  }

  return "The signed-in account could not be matched to the purchase email.";
}

export async function claimCheckoutPurchase(sessionId: string, clerkUserId: string): Promise<CheckoutClaimResult> {
  const record = await getCheckoutPurchaseRecord(sessionId);
  const clerkUser = await getCurrentClerkUser(clerkUserId);
  const currentEmail = getPrimaryEmail(clerkUser);
  const currentEmails = clerkUser.emailAddresses.map((item) => normalizeEmail(item.emailAddress)).filter(Boolean);
  const now = new Date().toISOString();

  logCheckoutEvent("claim_started", {
    sessionId,
    clerkUserId,
    purchaseType: record.purchaseType,
    planKey: record.planKey,
    claimStatus: record.claimStatus,
    checkoutEmail: record.checkoutEmail,
    currentEmail,
    initiatedClerkUserId: record.initiatedClerkUserId,
  });

  if (record.claimStatus === "claimed") {
    if (record.claimedClerkUserId === clerkUserId) {
      const grantResult = await grantPurchaseToUser(record, { clerkUserId, email: currentEmail });
      if (grantResult.status === "already_claimed") {
        logCheckoutEvent("claim_already_owned_by_current_user_conflict", {
          sessionId,
          clerkUserId,
          claimedEmail: grantResult.email,
        });
        return {
          status: "already_claimed",
          sessionId,
          checkoutEmail: record.checkoutEmail,
          claimedEmail: grantResult.email,
        };
      }
      logCheckoutEvent("claim_regranted_to_current_user", {
        sessionId,
        clerkUserId,
        userId: grantResult.userId,
        accountEmail: grantResult.email,
      });
      return {
        status: "claimed",
        sessionId,
        checkoutEmail: record.checkoutEmail,
        accountEmail: grantResult.email,
        redirectUrl: "/home",
      };
    }

    logCheckoutEvent("claim_rejected_already_claimed", {
      sessionId,
      clerkUserId,
      claimedClerkUserId: record.claimedClerkUserId,
      claimedEmail: record.claimedEmail,
    });
    return {
      status: "already_claimed",
      sessionId,
      checkoutEmail: record.checkoutEmail,
      claimedEmail: record.claimedEmail,
    };
  }

  const initiatedMatch = Boolean(record.initiatedClerkUserId && record.initiatedClerkUserId === clerkUserId);
  const emailMatch = Boolean(
    record.checkoutEmail && currentEmails.includes(normalizeEmail(record.checkoutEmail))
  );

  if (!initiatedMatch && !emailMatch) {
    const mismatchReason = getClaimMismatchReason(record, currentEmail);
    logCheckoutEvent("claim_needs_review_email_mismatch", {
      sessionId,
      clerkUserId,
      checkoutEmail: record.checkoutEmail,
      currentEmail,
      initiatedMatch,
      emailMatch,
    });
    await updateCheckoutPurchaseRow(sessionId, {
      claim_status: "needs_review",
      last_claim_attempt_at: now,
      last_claim_attempt_email: currentEmail,
      claim_review_reason: "email_mismatch",
      claim_events: appendClaimEvent(record.claimEvents, {
        at: now,
        type: "claim_needs_review",
        email: currentEmail,
        clerkUserId,
        detail: mismatchReason,
      }),
    });

    return {
      status: "needs_review",
      sessionId,
      checkoutEmail: record.checkoutEmail,
      accountEmail: currentEmail,
      reason: mismatchReason,
    };
  }

  const grantResult = await grantPurchaseToUser(record, { clerkUserId, email: currentEmail });
  if (grantResult.status === "already_claimed") {
    logCheckoutEvent("claim_conflict_other_account", {
      sessionId,
      clerkUserId,
      checkoutEmail: record.checkoutEmail,
      currentEmail,
      claimedEmail: grantResult.email,
    });
    await updateCheckoutPurchaseRow(sessionId, {
      claim_status: "needs_review",
      last_claim_attempt_at: now,
      last_claim_attempt_email: currentEmail,
      claim_review_reason: "claimed_by_other_account",
      claim_events: appendClaimEvent(record.claimEvents, {
        at: now,
        type: "claim_conflict",
        email: currentEmail,
        clerkUserId,
        detail: "Purchase already claimed by another account.",
      }),
    });

    return {
      status: "already_claimed",
      sessionId,
      checkoutEmail: record.checkoutEmail,
      claimedEmail: grantResult.email,
    };
  }

  await updateCheckoutPurchaseRow(sessionId, {
    claim_status: "claimed",
    claimed_clerk_user_id: clerkUserId,
    claimed_user_id: grantResult.userId,
    claimed_email: grantResult.email,
    claimed_at: now,
    last_claim_attempt_at: now,
    last_claim_attempt_email: currentEmail,
    claim_review_reason: null,
    claim_events: appendClaimEvent(record.claimEvents, {
      at: now,
      type: "purchase_claimed",
      email: grantResult.email,
      clerkUserId,
      detail: emailMatch ? "automatic_email_match" : "initiated_account_match",
    }),
  });

  logCheckoutEvent("claim_succeeded", {
    sessionId,
    clerkUserId,
    userId: grantResult.userId,
    checkoutEmail: record.checkoutEmail,
    accountEmail: grantResult.email,
    purchaseType: record.purchaseType,
    planKey: record.planKey,
    creditsGranted: record.creditsGranted,
    matchType: emailMatch ? "email_match" : "initiated_account_match",
  });

  return {
    status: "claimed",
    sessionId,
    checkoutEmail: record.checkoutEmail,
    accountEmail: grantResult.email,
    redirectUrl: "/home",
  };
}

export async function getCheckoutPurchaseStatus(
  sessionId: string,
  currentClerkUserId?: string | null
): Promise<CheckoutPurchaseStatus> {
  const record = await getCheckoutPurchaseRecord(sessionId);

  logCheckoutEvent("status_loaded", {
    sessionId,
    currentClerkUserId: currentClerkUserId ?? null,
    claimStatus: record.claimStatus,
    purchaseType: record.purchaseType,
    planKey: record.planKey,
    isClaimedByCurrentUser: Boolean(currentClerkUserId && record.claimedClerkUserId === currentClerkUserId),
  });

  return {
    sessionId: record.sessionId,
    checkoutEmail: record.checkoutEmail,
    purchaseType: record.purchaseType,
    planKey: record.planKey,
    creditsGranted: record.creditsGranted,
    claimStatus: record.claimStatus,
    claimReviewReason: record.claimReviewReason,
    isClaimedByCurrentUser: Boolean(currentClerkUserId && record.claimedClerkUserId === currentClerkUserId),
  };
}

function mapClaimResultToReconcileResult(
  record: CheckoutPurchaseRecord,
  result: CheckoutClaimResult
): CheckoutReconcileResult {
  if (result.status === "claimed") {
    return {
      sessionId: record.sessionId,
      status: "claimed",
      claimStatus: "claimed",
      initiatedClerkUserId: record.initiatedClerkUserId,
      claimedClerkUserId: record.claimedClerkUserId,
      claimedEmail: record.claimedEmail,
      reason: null,
      retryable: false,
      code: null,
    };
  }

  if (result.status === "already_claimed") {
    return {
      sessionId: record.sessionId,
      status: "already_claimed",
      claimStatus: record.claimStatus,
      initiatedClerkUserId: record.initiatedClerkUserId,
      claimedClerkUserId: record.claimedClerkUserId,
      claimedEmail: result.claimedEmail ?? record.claimedEmail,
      reason: result.claimedEmail ? `Purchase already claimed by ${result.claimedEmail}.` : "Purchase already claimed.",
      retryable: false,
      code: "already_claimed",
    };
  }

  return {
    sessionId: record.sessionId,
    status: "needs_review",
    claimStatus: record.claimStatus,
    initiatedClerkUserId: record.initiatedClerkUserId,
    claimedClerkUserId: record.claimedClerkUserId,
    claimedEmail: record.claimedEmail,
    reason: result.reason,
    retryable: false,
    code: "needs_review",
  };
}

export async function reconcileCheckoutPurchase(
  sessionId: string,
  preferredClerkUserId?: string | null
): Promise<CheckoutReconcileResult> {
  const record = await getCheckoutPurchaseRecord(sessionId);
  const clerkUserId = preferredClerkUserId ?? record.initiatedClerkUserId;

  if (record.claimStatus === "claimed") {
    return {
      sessionId: record.sessionId,
      status: "already_claimed",
      claimStatus: record.claimStatus,
      initiatedClerkUserId: record.initiatedClerkUserId,
      claimedClerkUserId: record.claimedClerkUserId,
      claimedEmail: record.claimedEmail,
      reason: record.claimedEmail ? `Purchase already claimed by ${record.claimedEmail}.` : "Purchase already claimed.",
      retryable: false,
      code: "already_claimed",
    };
  }

  if (!clerkUserId) {
    return {
      sessionId: record.sessionId,
      status: "unclaimed",
      claimStatus: record.claimStatus,
      initiatedClerkUserId: record.initiatedClerkUserId,
      claimedClerkUserId: record.claimedClerkUserId,
      claimedEmail: record.claimedEmail,
      reason: "No initiated Clerk user ID is attached to this purchase.",
      retryable: false,
      code: "missing_initiated_clerk_user_id",
    };
  }

  try {
    const result = await claimCheckoutPurchase(sessionId, clerkUserId);
    const refreshedRecord = await getCheckoutPurchaseRecord(sessionId);
    return mapClaimResultToReconcileResult(refreshedRecord, result);
  } catch (error) {
    if (error instanceof CheckoutAccessError) {
      const latestRecord = await loadCheckoutPurchaseRow(sessionId).catch(() => null);

      return {
        sessionId,
        status: "claim_failed",
        claimStatus: latestRecord?.claim_status ?? record.claimStatus,
        initiatedClerkUserId: latestRecord?.initiated_clerk_user_id ?? record.initiatedClerkUserId,
        claimedClerkUserId: latestRecord?.claimed_clerk_user_id ?? record.claimedClerkUserId,
        claimedEmail: latestRecord?.claimed_email ?? record.claimedEmail,
        reason: error.publicMessage,
        retryable: error.retryable,
        code: error.code,
      };
    }

    throw error;
  }
}

export async function listPaidUnclaimedCheckoutPurchases(limit = 100): Promise<CheckoutPurchaseRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("checkout_purchase_claims")
    .select("*")
    .eq("payment_status", "paid")
    .neq("claim_status", "claimed")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw wrapCheckoutAccessError("purchase_record", error, {
      code: "purchase_record_list_failed",
    });
  }

  return (data ?? []).map((row) => mapRowToPurchaseRecord(row as CheckoutPurchaseClaimRow));
}

export async function reconcilePendingCheckoutPurchases(options?: {
  limit?: number;
  sessionIds?: string[];
}): Promise<CheckoutReconcileResult[]> {
  const sessionIds = options?.sessionIds?.map((value) => value.trim()).filter(Boolean) ?? [];

  if (sessionIds.length > 0) {
    const results: CheckoutReconcileResult[] = [];
    for (const sessionId of sessionIds) {
      results.push(await reconcileCheckoutPurchase(sessionId));
    }
    return results;
  }

  const pendingRecords = await listPaidUnclaimedCheckoutPurchases(options?.limit ?? 100);
  const results: CheckoutReconcileResult[] = [];
  for (const record of pendingRecords) {
    results.push(await reconcileCheckoutPurchase(record.sessionId, record.initiatedClerkUserId));
  }
  return results;
}

export async function recordCheckoutPurchaseFromWebhook(session: Stripe.Checkout.Session) {
  const record = await ensureCheckoutPurchaseRecord(session);
  logCheckoutEvent("purchase_recorded_from_webhook", {
    sessionId: record.sessionId,
    purchaseType: record.purchaseType,
    planKey: record.planKey,
    paymentStatus: record.paymentStatus,
    initiatedClerkUserId: record.initiatedClerkUserId,
    checkoutEmail: record.checkoutEmail,
    creditsGranted: record.creditsGranted,
  });
  return record;
}

export async function createCheckoutAccessLink(sessionId: string) {
  const record = await getCheckoutPurchaseRecord(sessionId);

  return {
    email: record.checkoutEmail,
    accessUrl: `/sign-in?checkout_session_id=${encodeURIComponent(sessionId)}`,
  };
}
