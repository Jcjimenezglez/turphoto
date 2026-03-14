import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizePlanFromPriceId, getCreditsByPriceId } from "@/lib/billing-server";
import { getCreditsByPlanKey } from "@/lib/billing";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const CREDITS_BY_PLAN_LEGACY: Record<string, number> = {
  starter: 50,
  growth: 150,
  influencer: 400,
};
const LEGACY_PRICE_IDS: Record<string, string | undefined> = {
  starter: process.env.STRIPE_STARTER_PRICE_ID,
  growth: process.env.STRIPE_GROWTH_PRICE_ID,
  influencer: process.env.STRIPE_INFLUENCER_PRICE_ID,
};

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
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
        const clerkId = (session.metadata as { clerk_user_id?: string })?.clerk_user_id || session.client_reference_id;

        if (session.customer && clerkId) {
          await supabase.from("users").upsert(
            {
              clerk_user_id: clerkId,
              stripe_customer_id: session.customer as string,
            },
            { onConflict: "clerk_user_id" }
          );
        }

        // One-time payment: add credits
        if (session.payment_status === "paid" && session.mode === "payment") {
          const priceId = session.line_items?.data?.[0]?.price?.id;
          let creditsToAdd = priceId ? getCreditsByPriceId(priceId) : 0;

          if (creditsToAdd === 0) {
            const planKey = (session.metadata as { plan_key?: string })?.plan_key;
            creditsToAdd = planKey ? getCreditsByPlanKey(planKey as Parameters<typeof getCreditsByPlanKey>[0]) : 0;
            if (creditsToAdd === 0 && priceId) {
              const derivedPlan = normalizePlanFromPriceId(priceId);
              creditsToAdd = getCreditsByPlanKey(derivedPlan as Parameters<typeof getCreditsByPlanKey>[0]);
            }
          }

          if (creditsToAdd > 0 && clerkId) {
            const { data: user } = await supabase
              .from("users")
              .select("id, credits")
              .eq("clerk_user_id", clerkId)
              .single();

            if (user) {
              const newCredits = (user.credits ?? 0) + creditsToAdd;
              const planKeyForUpdate =
                (session.metadata as { plan_key?: string })?.plan_key ||
                (priceId ? normalizePlanFromPriceId(priceId) : null);
              await supabase
                .from("users")
                .update({
                  credits: newCredits,
                  ...(planKeyForUpdate && { plan: planKeyForUpdate }),
                })
                .eq("id", user.id);
            }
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
        const priceId = firstItem?.price.id ?? "";
        let plan: string;
        let credits: number;
        const legacyMatch = Object.entries(LEGACY_PRICE_IDS).find(([, id]) => id && id === priceId);
        if (legacyMatch) {
          plan = legacyMatch[0];
          credits = CREDITS_BY_PLAN_LEGACY[plan] ?? 50;
        } else {
          plan = normalizePlanFromPriceId(priceId);
          credits = getCreditsByPlanKey(plan as Parameters<typeof getCreditsByPlanKey>[0]);
        }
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
            } else {
              await supabase
                .from("users")
                .update({ plan })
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
