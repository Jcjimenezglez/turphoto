import "server-only";

import Stripe from "stripe";
import { clerkClient } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCreditsByPriceId, isPlanPriceId, normalizePlanFromPriceId } from "@/lib/billing-server";
import { getStripe } from "@/lib/stripe";

type CheckoutPurchaseType = "plan" | "credit_pack";
type CheckoutAccessStage =
  | "stripe_session_lookup"
  | "payment_state"
  | "price_resolution"
  | "clerk_user"
  | "email_resolution"
  | "supabase_user"
  | "fulfillment_lookup"
  | "fulfillment_claim"
  | "credit_grant"
  | "fulfillment_mark"
  | "token_creation";

const ACCESS_FINALIZING_MESSAGE = "We're still finalizing your access. Please try again in a moment.";
const ACCESS_SUPPORT_MESSAGE = "We couldn't finish setting up your access automatically. Please log in or contact support.";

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

  return !["price_resolution", "email_resolution"].includes(stage);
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

export type CheckoutFulfillmentResult = {
  clerkUserId: string;
  userId: string;
  email: string;
  priceId: string;
  purchaseType: CheckoutPurchaseType;
  planKey: string | null;
  creditsGranted: number;
};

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

async function findOrCreateClerkUser(params: {
  clerkUserId?: string | null;
  email?: string | null;
}) {
  const client = await clerkClient();

  if (params.clerkUserId) {
    try {
      return await client.users.getUser(params.clerkUserId);
    } catch {
      // Fall back to email lookup below if the hint is stale.
    }
  }

  if (!params.email) {
    throw new Error("Missing buyer email for checkout fulfillment");
  }

  const existing = await client.users.getUserList({
    emailAddress: [params.email],
    limit: 1,
  });

  if (existing.data[0]) return existing.data[0];

  return client.users.createUser({
    emailAddress: [params.email],
    skipPasswordRequirement: true,
  });
}

async function ensureSupabaseUser(params: {
  clerkUserId: string;
  email: string;
  stripeCustomerId: string | null;
}) {
  const supabase = createAdminClient();

  const { data: existing, error: existingError } = await supabase
    .from("users")
    .select("id, credits, stripe_customer_id, email")
    .eq("clerk_user_id", params.clerkUserId)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message || "Failed to load Supabase user");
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
        throw new Error(updateError.message || "Failed to update Supabase user");
      }
    }

    return {
      id: existing.id,
      credits: existing.credits ?? 0,
      email: nextEmail,
      stripeCustomerId: nextStripeCustomerId,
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
    throw new Error(createError?.message || "Failed to create Supabase user");
  }

  return {
    id: created.id,
    credits: created.credits ?? 0,
    email: created.email ?? params.email,
    stripeCustomerId: created.stripe_customer_id ?? params.stripeCustomerId,
  };
}

export async function fulfillPaidCheckoutSession(session: Stripe.Checkout.Session): Promise<CheckoutFulfillmentResult> {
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

  const customCredits = getCustomCreditsFromMetadata(session);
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

  const clerkUserIdHint = session.metadata?.clerk_user_id?.trim() || null;
  const emailHint = await getCheckoutEmail(session);
  let clerkUser;
  try {
    clerkUser = await findOrCreateClerkUser({
      clerkUserId: clerkUserIdHint,
      email: emailHint,
    });
  } catch (error) {
    throw wrapCheckoutAccessError("clerk_user", error, {
      code: "clerk_user_sync_failed",
    });
  }

  const email = emailHint ?? getPrimaryEmail(clerkUser);
  if (!email) {
    throw new CheckoutAccessError({
      message: "Unable to resolve buyer email after checkout",
      code: "email_unavailable",
      stage: "email_resolution",
      retryable: false,
      statusCode: 422,
      publicMessage: ACCESS_SUPPORT_MESSAGE,
    });
  }

  let supabaseUser;
  try {
    supabaseUser = await ensureSupabaseUser({
      clerkUserId: clerkUser.id,
      email,
      stripeCustomerId: typeof session.customer === "string" ? session.customer : null,
    });
  } catch (error) {
    throw wrapCheckoutAccessError("supabase_user", error, {
      code: "supabase_user_sync_failed",
    });
  }

  const supabase = createAdminClient();
  const existingFulfillment = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id")
    .eq("stripe_session_id", session.id)
    .maybeSingle();

  if (existingFulfillment.error) {
    throw wrapCheckoutAccessError("fulfillment_lookup", existingFulfillment.error, {
      code: "fulfillment_lookup_failed",
    });
  }

  const purchaseType: CheckoutPurchaseType =
    customCredits !== null || !isPlanPriceId(priceId) ? "credit_pack" : "plan";
  const planKey = purchaseType === "plan" ? normalizePlanFromPriceId(priceId) : null;
  const creditsGranted = customCredits ?? getCreditsByPriceId(priceId);

  if (!existingFulfillment.data) {
    const { error: claimError } = await supabase.from("checkout_fulfillments").insert({
      stripe_session_id: session.id,
      stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
      clerk_user_id: clerkUser.id,
      user_id: supabaseUser.id,
      email,
      price_id: priceId,
      purchase_type: purchaseType,
      plan_key: planKey,
      credits_granted: creditsGranted,
    });

    if (claimError) {
      throw wrapCheckoutAccessError("fulfillment_claim", claimError, {
        code: "fulfillment_claim_failed",
      });
    }

    try {
      const { error: updateUserError } = await supabase
        .from("users")
        .update({
          credits: (supabaseUser.credits ?? 0) + creditsGranted,
          email,
          stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
          ...(planKey ? { plan: planKey } : {}),
        })
        .eq("id", supabaseUser.id);

      if (updateUserError) {
        throw wrapCheckoutAccessError("credit_grant", updateUserError, {
          code: "credit_grant_failed",
        });
      }

      const { error: markFulfilledError } = await supabase
        .from("checkout_fulfillments")
        .update({ fulfilled_at: new Date().toISOString() })
        .eq("stripe_session_id", session.id);

      if (markFulfilledError) {
        throw wrapCheckoutAccessError("fulfillment_mark", markFulfilledError, {
          code: "fulfillment_mark_failed",
        });
      }
    } catch (error) {
      await supabase.from("checkout_fulfillments").delete().eq("stripe_session_id", session.id);
      throw wrapCheckoutAccessError("credit_grant", error, {
        code: "fulfillment_finalize_failed",
      });
    }
  }

  return {
    clerkUserId: clerkUser.id,
    userId: supabaseUser.id,
    email,
    priceId,
    purchaseType,
    planKey,
    creditsGranted,
  };
}

export async function createCheckoutAccessLink(sessionId: string) {
  const stripe = getStripe();
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    throw wrapCheckoutAccessError("stripe_session_lookup", error, {
      code: "session_lookup_failed",
    });
  }

  const fulfillment = await fulfillPaidCheckoutSession(session);

  if (fulfillment.purchaseType !== "plan") {
    throw new CheckoutAccessError({
      message: "Magic-link access is only available for plan purchases",
      code: "plan_access_required",
      stage: "token_creation",
      retryable: false,
      statusCode: 403,
      publicMessage: ACCESS_SUPPORT_MESSAGE,
    });
  }

  const client = await clerkClient();
  let signInToken;
  try {
    signInToken = await client.signInTokens.createSignInToken({
      userId: fulfillment.clerkUserId,
      expiresInSeconds: 60 * 30,
    });
  } catch (error) {
    throw wrapCheckoutAccessError("token_creation", error, {
      code: "sign_in_token_failed",
    });
  }

  return {
    email: fulfillment.email,
    accessUrl: `/auth/accept-token?token=${encodeURIComponent(signInToken.token)}`,
  };
}
