import { auth, clerkClient } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { isCreditPackPriceId, isPlanPriceId, normalizePlanFromPriceId } from "@/lib/billing-server";
import { getCustomCreditsAmountCents, isValidCustomCredits } from "@/lib/credit-packs";
import { getSiteUrl } from "@/lib/site-url";
import { REFERRAL_COOKIE_NAME, findUserByReferralCode, normalizeReferralCode } from "@/lib/referrals";

function logCheckoutSessionEvent(
  event: string,
  details: Record<string, unknown>
) {
  console.info("[stripe-checkout]", { event, ...details });
}

async function ensureCheckoutUser(clerkUserId: string) {
  const stripe = getStripe();
  const supabase = createAdminClient();
  const client = await clerkClient();
  const clerkUser = await client.users.getUser(clerkUserId);
  const primaryEmail =
    clerkUser.emailAddresses.find((email) => email.id === clerkUser.primaryEmailAddressId)?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    null;

  const { data: existingUser, error } = await supabase
    .from("users")
    .select("id, stripe_customer_id")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load user");
  }

  let user = existingUser;
  if (!user) {
    const { data: createdUser, error: insertError } = await supabase
      .from("users")
      .insert({
        clerk_user_id: clerkUserId,
        email: primaryEmail,
      })
      .select("id, stripe_customer_id")
      .single();

    if (insertError || !createdUser) {
      throw new Error(insertError?.message || "Failed to create user");
    }

    user = createdUser;
  } else if (primaryEmail) {
    await supabase.from("users").update({ email: primaryEmail }).eq("id", user.id);
  }

  let customerId = user.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: primaryEmail ?? undefined,
      metadata: {
        clerk_user_id: clerkUserId,
        supabase_user_id: user.id,
      },
    });
    customerId = customer.id;

    await supabase
      .from("users")
      .update({ stripe_customer_id: customerId, email: primaryEmail })
      .eq("id", user.id);
  }

  return {
    userId: user.id,
    email: primaryEmail,
    stripeCustomerId: customerId,
  };
}

function extractClientIp(req: Request): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip");
  return realIp?.trim() || null;
}

type ResolvedReferral = {
  code: string;
  referrerUserId: string;
  referrerEmail: string | null;
} | null;

async function resolveReferralForPlanPurchase(params: {
  cookieValue: string | null;
  buyerUserId: string;
  buyerEmail: string | null;
  buyerIp: string | null;
}): Promise<ResolvedReferral> {
  const code = normalizeReferralCode(params.cookieValue);
  if (!code) return null;

  const referrer = await findUserByReferralCode(code);
  if (!referrer) return null;
  if (referrer.id === params.buyerUserId) return null;

  const buyerEmail = params.buyerEmail?.trim().toLowerCase() ?? null;
  const referrerEmail = referrer.email?.trim().toLowerCase() ?? null;
  if (buyerEmail && referrerEmail && buyerEmail === referrerEmail) return null;

  const supabase = createAdminClient();

  const { count: priorFulfillments, error: priorError } = await supabase
    .from("checkout_fulfillments")
    .select("stripe_session_id", { count: "exact", head: true })
    .eq("user_id", params.buyerUserId);
  if (priorError) {
    console.error("[referrals] prior fulfillment check failed", priorError);
    return null;
  }
  if ((priorFulfillments ?? 0) > 0) return null;

  const { data: buyerRow, error: buyerError } = await supabase
    .from("users")
    .select("referred_by_user_id, signup_ip")
    .eq("id", params.buyerUserId)
    .maybeSingle();
  if (buyerError) {
    console.error("[referrals] buyer row lookup failed", buyerError);
    return null;
  }
  if (buyerRow?.referred_by_user_id && buyerRow.referred_by_user_id !== referrer.id) {
    return null;
  }

  const update: Record<string, unknown> = {};
  if (!buyerRow?.referred_by_user_id) update.referred_by_user_id = referrer.id;
  if (!buyerRow?.signup_ip && params.buyerIp) update.signup_ip = params.buyerIp;

  if (Object.keys(update).length > 0) {
    const { error: updateError } = await supabase
      .from("users")
      .update(update)
      .eq("id", params.buyerUserId);
    if (updateError) {
      console.error("[referrals] persist buyer referral failed", updateError);
      return null;
    }
  }

  return {
    code,
    referrerUserId: referrer.id,
    referrerEmail: referrer.email ?? null,
  };
}

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
    const { userId } = await auth();
    const { priceId, customCredits, affiliateIntent } = await req.json();
    if (!priceId && customCredits === undefined) {
      return NextResponse.json({ error: "Missing priceId" }, { status: 400 });
    }

    // Custom $/photo top-ups are retired — same tiers as marketing plans only.
    if (customCredits !== undefined && customCredits !== null && !priceId) {
      return NextResponse.json(
        {
          error:
            "Custom credit amounts are no longer available. Choose a photo package from pricing.",
        },
        { status: 400 }
      );
    }

    const normalizedPriceId = typeof priceId === "string" ? priceId.trim() : "";
    const requestedCredits = Number.parseInt(String(customCredits ?? ""), 10);
    const hasCustomCredits = Number.isFinite(requestedCredits);
    const siteUrl = getSiteUrl();
    const affiliateSuccessQuery = affiliateIntent === true ? "&affiliate=open" : "";

    if (normalizedPriceId && isPlanPriceId(normalizedPriceId)) {
      if (!userId) {
        logCheckoutSessionEvent("plan_checkout_unauthorized", {
          priceId: normalizedPriceId,
        });
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const checkoutUser = await ensureCheckoutUser(userId);
      const planKey = normalizePlanFromPriceId(normalizedPriceId);

      const cookieStore = await cookies();
      const referralCookie = cookieStore.get(REFERRAL_COOKIE_NAME)?.value ?? null;
      const buyerIp = extractClientIp(req);
      const referral = await resolveReferralForPlanPurchase({
        cookieValue: referralCookie,
        buyerUserId: checkoutUser.userId,
        buyerEmail: checkoutUser.email,
        buyerIp,
      });

      const referralMetadata = referral
        ? {
            referral_code: referral.code,
            referral_referrer_user_id: referral.referrerUserId,
            ...(buyerIp ? { referral_buyer_ip: buyerIp } : {}),
          }
        : {};

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer: checkoutUser.stripeCustomerId,
        line_items: [{ price: normalizedPriceId, quantity: 1 }],
        allow_promotion_codes: true,
        success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}${affiliateSuccessQuery}`,
        cancel_url: `${siteUrl}/pricing?canceled=true`,
        client_reference_id: userId,
        metadata: {
          purchase_type: "plan",
          plan_key: planKey,
          price_id: normalizedPriceId,
          clerk_user_id: userId,
          supabase_user_id: checkoutUser.userId,
          ...(checkoutUser.email ? { checkout_email: checkoutUser.email } : {}),
          ...referralMetadata,
        },
        ...(referral
          ? {
              payment_intent_data: {
                metadata: referralMetadata,
              },
            }
          : {}),
      });

      logCheckoutSessionEvent("plan_checkout_created", {
        clerkUserId: userId,
        userId: checkoutUser.userId,
        email: checkoutUser.email,
        planKey,
        priceId: normalizedPriceId,
        stripeCustomerId: checkoutUser.stripeCustomerId,
        sessionId: session.id,
        referralCode: referral?.code ?? null,
        referralReferrerUserId: referral?.referrerUserId ?? null,
      });

      return NextResponse.json({ url: session.url });
    }

    if (!userId) {
      logCheckoutSessionEvent("credit_checkout_unauthorized", {
        priceId: normalizedPriceId || null,
        customCredits: customCredits ?? null,
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const checkoutUser = await ensureCheckoutUser(userId);

    const creditPackPriceId = normalizedPriceId && isCreditPackPriceId(normalizedPriceId)
      ? normalizedPriceId
      : null;
    const customCreditsCount = hasCustomCredits && isValidCustomCredits(requestedCredits)
      ? requestedCredits
      : null;

    if (!creditPackPriceId && customCreditsCount === null) {
      logCheckoutSessionEvent("credit_checkout_invalid", {
        clerkUserId: userId,
        priceId: normalizedPriceId || null,
        requestedCredits: hasCustomCredits ? requestedCredits : null,
      });
      return NextResponse.json({ error: "Invalid credit purchase" }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      customer: checkoutUser.stripeCustomerId,
      mode: "payment",
      line_items: creditPackPriceId
        ? [{ price: creditPackPriceId, quantity: 1 }]
        : [{
            price_data: {
              currency: "usd",
              product_data: {
                name: `${customCreditsCount} Shoturo photo credits`,
                description: `${customCreditsCount} additional edited photos for your Shoturo account.`,
              },
              unit_amount: getCustomCreditsAmountCents(customCreditsCount!),
            },
            quantity: 1,
          }],
      allow_promotion_codes: true,
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/home`,
      client_reference_id: userId,
      metadata: {
        clerk_user_id: userId,
        supabase_user_id: checkoutUser.userId,
        purchase_type: "credit_pack",
        price_id: creditPackPriceId ?? `custom_credits_${customCreditsCount}`,
        ...(customCreditsCount !== null ? { custom_credits: String(customCreditsCount) } : {}),
      },
    });

    logCheckoutSessionEvent("credit_checkout_created", {
      clerkUserId: userId,
      userId: checkoutUser.userId,
      email: checkoutUser.email,
      priceId: creditPackPriceId ?? null,
      customCredits: customCreditsCount,
      stripeCustomerId: checkoutUser.stripeCustomerId,
      sessionId: session.id,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
