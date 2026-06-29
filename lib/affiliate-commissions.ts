import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import type { CheckoutPurchaseRecord } from "@/lib/checkout-fulfillment";
import {
  AFFILIATE_COMMISSION_RATE,
  affiliateHoldAvailableAt,
  computeCommissionCents,
} from "@/lib/affiliates-shared";

type AffiliateBlockReason =
  | "shared_email"
  | "shared_ip"
  | "shared_card"
  | "affiliate_not_found"
  | "self_referral";

type AffiliateCommissionStatus =
  | "pending"
  | "approved"
  | "paid"
  | "voided"
  | "blocked_abuse"
  | "blocked_not_first_purchase"
  | "transfer_failed";

async function insertAffiliateCommissionRow(params: {
  affiliateUserId: string;
  referredUserId: string;
  stripeSessionId: string;
  stripePaymentIntentId: string | null;
  stripeChargeId: string | null;
  grossAmountCents: number;
  commissionAmountCents: number;
  status: AffiliateCommissionStatus;
  blockReason: string | null;
  availableAt: string | null;
}) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("affiliate_commissions").insert({
    affiliate_user_id: params.affiliateUserId,
    referred_user_id: params.referredUserId,
    stripe_session_id: params.stripeSessionId,
    stripe_payment_intent_id: params.stripePaymentIntentId,
    stripe_charge_id: params.stripeChargeId,
    gross_amount_cents: params.grossAmountCents,
    commission_rate: AFFILIATE_COMMISSION_RATE,
    commission_amount_cents: params.commissionAmountCents,
    status: params.status,
    block_reason: params.blockReason,
    available_at: params.availableAt ?? new Date().toISOString(),
  });

  if (error) {
    const message = `${error.message || ""}`.toLowerCase();
    if (message.includes("duplicate") || message.includes("unique")) {
      return false;
    }
    throw new Error(error.message || "Failed to insert affiliate commission");
  }
  return true;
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
    console.warn("[affiliates] retrieve checkout session for fingerprint failed", error);
  }

  if (fallbackPaymentIntentId) {
    try {
      const pi = await stripe.paymentIntents.retrieve(fallbackPaymentIntentId, {
        expand: ["payment_method"],
      });
      const method = typeof pi.payment_method !== "string" ? pi.payment_method : null;
      return method?.card?.fingerprint ?? null;
    } catch (error) {
      console.warn("[affiliates] retrieve payment intent for fingerprint failed", error);
    }
  }

  return null;
}

async function affiliateHasSharedCardFingerprint(params: {
  affiliateStripeCustomerId: string | null;
  buyerFingerprint: string | null;
}): Promise<boolean> {
  if (!params.buyerFingerprint || !params.affiliateStripeCustomerId) return false;

  const stripe = getStripe();
  try {
    const methods = await stripe.customers.listPaymentMethods(
      params.affiliateStripeCustomerId,
      { type: "card", limit: 20 }
    );
    return methods.data.some((pm) => pm.card?.fingerprint === params.buyerFingerprint);
  } catch (error) {
    console.warn("[affiliates] listPaymentMethods failed", error);
    return false;
  }
}

async function resolveCheckoutAmounts(sessionId: string, paymentIntentId: string | null) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const grossAmountCents = session.amount_total ?? 0;

  let chargeId: string | null = null;
  const piId =
    paymentIntentId ??
    (typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null);

  if (piId) {
    try {
      const pi = await stripe.paymentIntents.retrieve(piId);
      chargeId =
        typeof pi.latest_charge === "string" ? pi.latest_charge : (pi.latest_charge?.id ?? null);
    } catch (error) {
      console.warn("[affiliates] payment intent lookup failed", error);
    }
  }

  return { grossAmountCents, chargeId, paymentIntentId: piId };
}

export async function processAffiliateCommission(
  record: CheckoutPurchaseRecord,
  buyer: { userId: string; email: string | null }
) {
  if (record.purchaseType !== "plan") return;

  const supabase = createAdminClient();
  let affiliateUserId = record.referralReferrerUserId;

  if (!affiliateUserId) {
    const { data: buyerReferral, error: buyerReferralError } = await supabase
      .from("users")
      .select("referred_by_user_id")
      .eq("id", buyer.userId)
      .maybeSingle();

    if (buyerReferralError) {
      console.error("[affiliates] buyer referral fallback failed", buyerReferralError);
      return;
    }

    affiliateUserId = buyerReferral?.referred_by_user_id ?? null;
  }

  if (!affiliateUserId) return;

  const block = async (status: AffiliateCommissionStatus, blockReason: AffiliateBlockReason | null) => {
    await insertAffiliateCommissionRow({
      affiliateUserId,
      referredUserId: buyer.userId,
      stripeSessionId: record.sessionId,
      stripePaymentIntentId: record.paymentIntentId,
      stripeChargeId: null,
      grossAmountCents: 0,
      commissionAmountCents: 0,
      status,
      blockReason,
      availableAt: new Date().toISOString(),
    }).catch(() => false);
  };

  if (affiliateUserId === buyer.userId) {
    await block("blocked_abuse", "self_referral");
    return;
  }

  const { count: fulfillmentCount, error: countError } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id", { count: "exact", head: true })
    .eq("user_id", buyer.userId);

  if (countError) {
    console.error("[affiliates] buyer fulfillment count failed", countError);
    return;
  }

  if ((fulfillmentCount ?? 0) > 1) {
    await block("blocked_not_first_purchase", null);
    return;
  }

  const { data: affiliate, error: affiliateError } = await supabase
    .from("users")
    .select("id, email, signup_ip, stripe_customer_id")
    .eq("id", affiliateUserId)
    .maybeSingle();

  if (affiliateError || !affiliate) {
    console.error("[affiliates] affiliate lookup failed", affiliateError);
    await block("blocked_abuse", "affiliate_not_found");
    return;
  }

  const affiliateEmail = affiliate.email?.trim().toLowerCase() ?? null;
  const buyerEmail = buyer.email?.trim().toLowerCase() ?? null;
  if (affiliateEmail && buyerEmail && affiliateEmail === buyerEmail) {
    await block("blocked_abuse", "shared_email");
    return;
  }

  if (record.referralBuyerIp && affiliate.signup_ip && record.referralBuyerIp === affiliate.signup_ip) {
    await block("blocked_abuse", "shared_ip");
    return;
  }

  const buyerFingerprint = await buyerPaymentMethodFingerprint(
    record.sessionId,
    record.paymentIntentId
  );
  const sharedCard = await affiliateHasSharedCardFingerprint({
    affiliateStripeCustomerId: affiliate.stripe_customer_id ?? null,
    buyerFingerprint,
  });
  if (sharedCard) {
    await block("blocked_abuse", "shared_card");
    return;
  }

  const { grossAmountCents, chargeId, paymentIntentId } = await resolveCheckoutAmounts(
    record.sessionId,
    record.paymentIntentId
  );

  if (grossAmountCents <= 0) {
    console.error("[affiliates] missing gross amount for session", record.sessionId);
    return;
  }

  const commissionAmountCents = computeCommissionCents(grossAmountCents);
  if (commissionAmountCents <= 0) return;

  const inserted = await insertAffiliateCommissionRow({
    affiliateUserId: affiliate.id,
    referredUserId: buyer.userId,
    stripeSessionId: record.sessionId,
    stripePaymentIntentId: paymentIntentId,
    stripeChargeId: chargeId,
    grossAmountCents,
    commissionAmountCents,
    status: "pending",
    blockReason: null,
    availableAt: affiliateHoldAvailableAt().toISOString(),
  });

  if (!inserted) return;

  console.info("[affiliates] commission_pending", {
    sessionId: record.sessionId,
    affiliateUserId: affiliate.id,
    referredUserId: buyer.userId,
    grossAmountCents,
    commissionAmountCents,
  });
}

export async function voidAffiliateCommissionForCharge(chargeId: string) {
  const supabase = createAdminClient();
  const { data: rows, error } = await supabase
    .from("affiliate_commissions")
    .select("id, status, stripe_transfer_id")
    .eq("stripe_charge_id", chargeId)
    .in("status", ["pending", "approved"]);

  if (error) {
    console.error("[affiliates] void lookup failed", error);
    return;
  }

  for (const row of rows ?? []) {
    const { error: updateError } = await supabase
      .from("affiliate_commissions")
      .update({ status: "voided", block_reason: "refunded" })
      .eq("id", row.id);

    if (updateError) {
      console.error("[affiliates] void update failed", updateError);
    } else {
      console.info("[affiliates] commission_voided", { commissionId: row.id, chargeId });
    }
  }
}
