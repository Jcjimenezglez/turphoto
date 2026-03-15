import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { isCreditPackPriceId, isPlanPriceId, normalizePlanFromPriceId } from "@/lib/billing-server";
import { getCustomCreditsAmountCents, isValidCustomCredits } from "@/lib/credit-packs";

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
    const { userId } = await auth();
    const { priceId, customCredits } = await req.json();
    if (!priceId && customCredits === undefined) {
      return NextResponse.json({ error: "Missing priceId" }, { status: 400 });
    }

    const normalizedPriceId = typeof priceId === "string" ? priceId.trim() : "";
    const requestedCredits = Number.parseInt(String(customCredits ?? ""), 10);
    const hasCustomCredits = Number.isFinite(requestedCredits);
    const origin = req.headers.get("origin") ?? new URL(req.url).origin;

    if (normalizedPriceId && isPlanPriceId(normalizedPriceId)) {
      const planKey = normalizePlanFromPriceId(normalizedPriceId);
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_creation: "always",
        line_items: [{ price: normalizedPriceId, quantity: 1 }],
        allow_promotion_codes: true,
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/pricing?canceled=true`,
        client_reference_id: userId ?? undefined,
        metadata: {
          purchase_type: "plan",
          plan_key: planKey,
          price_id: normalizedPriceId,
          ...(userId ? { clerk_user_id: userId } : {}),
        },
      });

      return NextResponse.json({ url: session.url });
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();

    // Get or create user in our DB
    let { data: user } = await supabase
      .from("users")
      .select("id, stripe_customer_id")
      .eq("clerk_user_id", userId)
      .single();

    if (!user) {
      const { data: newUser, error } = await supabase
        .from("users")
        .insert({ clerk_user_id: userId })
        .select("id")
        .single();

      if (error || !newUser) {
        return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
      }
      user = { id: newUser.id, stripe_customer_id: null };
    }

    let customerId = user.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: { clerk_user_id: userId, supabase_user_id: user.id },
      });
      customerId = customer.id;

      await supabase
        .from("users")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }

    const creditPackPriceId = normalizedPriceId && isCreditPackPriceId(normalizedPriceId)
      ? normalizedPriceId
      : null;
    const customCreditsCount = hasCustomCredits && isValidCustomCredits(requestedCredits)
      ? requestedCredits
      : null;

    if (!creditPackPriceId && customCreditsCount === null) {
      return NextResponse.json({ error: "Invalid credit purchase" }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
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
      success_url: `${origin}/home?credits_purchased=true`,
      cancel_url: `${origin}/home`,
      client_reference_id: userId,
      metadata: {
        clerk_user_id: userId,
        supabase_user_id: user.id,
        purchase_type: "credit_pack",
        price_id: creditPackPriceId ?? `custom_credits_${customCreditsCount}`,
        ...(customCreditsCount !== null ? { custom_credits: String(customCreditsCount) } : {}),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
