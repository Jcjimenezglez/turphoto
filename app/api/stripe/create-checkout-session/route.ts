import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAllowedStripePriceIds, normalizePlanFromPriceId } from "@/lib/billing-server";

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { priceId } = await req.json();
    if (!priceId) {
      return NextResponse.json({ error: "Missing priceId" }, { status: 400 });
    }

    const allowedPrices = getAllowedStripePriceIds();

    if (!allowedPrices.length) {
      return NextResponse.json({ error: "Stripe prices are not configured" }, { status: 500 });
    }

    if (!allowedPrices.includes(priceId)) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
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

    const planKey = normalizePlanFromPriceId(priceId);
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${req.headers.get("origin")}/pricing?success=true`,
      cancel_url: `${req.headers.get("origin")}/pricing?canceled=true`,
      client_reference_id: userId,
      metadata: {
        clerk_user_id: userId,
        supabase_user_id: user.id,
        plan_key: planKey,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
