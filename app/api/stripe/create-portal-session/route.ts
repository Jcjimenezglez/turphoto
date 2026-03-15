import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { data: existingUser, error } = await supabase
      .from("users")
      .select("id, stripe_customer_id")
      .eq("clerk_user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Stripe portal DB error:", error);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    let user = existingUser;

    if (!user) {
      const { data: newUser, error: insertError } = await supabase
        .from("users")
        .insert({ clerk_user_id: userId })
        .select("id")
        .single();

      if (insertError || !newUser) {
        console.error("Stripe portal user create:", insertError);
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
      await supabase.from("users").update({ stripe_customer_id: customerId }).eq("id", user.id);
    }

    const origin = req.headers.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/home`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe portal error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
