import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const CREDITS_BY_PLAN: Record<string, number> = {
  starter: 40,
  growth: 120,
  influencer: 240,
  ultra: 500,
};

function planFromPriceId(priceId: string): string {
  const id = priceId.toLowerCase();
  if (id.includes("starter")) return "starter";
  if (id.includes("growth")) return "growth";
  if (id.includes("influencer")) return "influencer";
  if (id.includes("ultra")) return "ultra";
  return "starter";
}

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const headersList = await headers();
    const signature = headersList.get("stripe-signature");

    if (!signature || !webhookSecret) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const supabase = createAdminClient();

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const clerkUserId = session.client_reference_id || session.subscription ? 
          (session.subscription as string) : null;

        if (session.customer && session.subscription) {
          const sub = await stripe.subscriptions.retrieve(session.subscription as string);
          const metadata = sub.metadata as { clerk_user_id?: string; supabase_user_id?: string };
          const clerkId = metadata?.clerk_user_id || session.client_reference_id;

          if (clerkId) {
            await supabase.from("users").upsert(
              {
                clerk_user_id: clerkId,
                stripe_customer_id: session.customer as string,
              },
              { onConflict: "clerk_user_id" }
            );
          }
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const metadata = subscription.metadata as { clerk_user_id?: string; supabase_user_id?: string };
        const clerkId = metadata?.clerk_user_id;
        const firstItem = subscription.items.data[0];
        const priceId = firstItem?.price.id;
        const plan = planFromPriceId(priceId || "");
        const credits = CREDITS_BY_PLAN[plan] ?? 40;
        const periodEnd = firstItem?.current_period_end
          ? new Date(firstItem.current_period_end * 1000).toISOString()
          : null;

        if (clerkId) {
          const { data: user } = await supabase
            .from("users")
            .select("id")
            .eq("clerk_user_id", clerkId)
            .single();

          if (user) {
            await supabase.from("subscriptions").upsert(
              {
                user_id: user.id,
                stripe_subscription_id: subscription.id,
                stripe_price_id: priceId,
                status: subscription.status,
                current_period_end: periodEnd,
              },
              { onConflict: "user_id" }
            );

            if (subscription.status === "active") {
              await supabase
                .from("users")
                .update({ plan, credits })
                .eq("id", user.id);
            }
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const metadata = subscription.metadata as { clerk_user_id?: string };
        let clerkId = metadata?.clerk_user_id;

        if (!clerkId && subscription.customer) {
          const { data: u } = await supabase
            .from("users")
            .select("clerk_user_id")
            .eq("stripe_customer_id", subscription.customer)
            .single();
          clerkId = u?.clerk_user_id;
        }

        if (clerkId) {
          const { data: user } = await supabase
            .from("users")
            .select("id")
            .eq("clerk_user_id", clerkId)
            .single();

          if (user) {
            await supabase
              .from("subscriptions")
              .delete()
              .eq("user_id", user.id);

            await supabase
              .from("users")
              .update({ plan: null, credits: 0 })
              .eq("id", user.id);
          }
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
