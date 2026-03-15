import "server-only";

import Stripe from "stripe";
import { clerkClient } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCreditsByPriceId, isPlanPriceId, normalizePlanFromPriceId } from "@/lib/billing-server";
import { getStripe } from "@/lib/stripe";

type CheckoutPurchaseType = "plan" | "credit_pack";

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
  if (session.mode !== "payment" || session.payment_status !== "paid") {
    throw new Error("Checkout session is not ready for fulfillment");
  }

  const customCredits = getCustomCreditsFromMetadata(session);
  const priceId = await getCheckoutPriceId(session);
  if (!priceId) {
    throw new Error("Missing Stripe price ID for checkout session");
  }

  const clerkUserIdHint = session.metadata?.clerk_user_id?.trim() || null;
  const emailHint = await getCheckoutEmail(session);
  const clerkUser = await findOrCreateClerkUser({
    clerkUserId: clerkUserIdHint,
    email: emailHint,
  });

  const email = emailHint ?? getPrimaryEmail(clerkUser);
  if (!email) {
    throw new Error("Unable to resolve buyer email after checkout");
  }

  const supabaseUser = await ensureSupabaseUser({
    clerkUserId: clerkUser.id,
    email,
    stripeCustomerId: typeof session.customer === "string" ? session.customer : null,
  });

  const supabase = createAdminClient();
  const existingFulfillment = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id")
    .eq("stripe_session_id", session.id)
    .maybeSingle();

  if (existingFulfillment.error) {
    throw new Error(existingFulfillment.error.message || "Failed to load checkout fulfillment");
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
      throw new Error(claimError.message || "Failed to claim checkout fulfillment");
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
        throw new Error(updateUserError.message || "Failed to grant checkout credits");
      }

      const { error: markFulfilledError } = await supabase
        .from("checkout_fulfillments")
        .update({ fulfilled_at: new Date().toISOString() })
        .eq("stripe_session_id", session.id);

      if (markFulfilledError) {
        throw new Error(markFulfilledError.message || "Failed to mark checkout as fulfilled");
      }
    } catch (error) {
      await supabase.from("checkout_fulfillments").delete().eq("stripe_session_id", session.id);
      throw error;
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
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const fulfillment = await fulfillPaidCheckoutSession(session);

  if (fulfillment.purchaseType !== "plan") {
    throw new Error("Magic-link access is only available for plan purchases");
  }

  const client = await clerkClient();
  const signInToken = await client.signInTokens.createSignInToken({
    userId: fulfillment.clerkUserId,
    expiresInSeconds: 60 * 30,
  });

  return {
    email: fulfillment.email,
    accessUrl: `/auth/accept-token?token=${encodeURIComponent(signInToken.token)}`,
  };
}
