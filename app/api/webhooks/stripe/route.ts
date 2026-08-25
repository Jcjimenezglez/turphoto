import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { reconcileCheckoutPurchase, recordCheckoutPurchaseFromWebhook } from "@/lib/checkout-fulfillment";
import { voidAffiliateCommissionForCharge } from "@/lib/affiliate-commissions";
import { syncConnectAccountStatus } from "@/lib/stripe-connect";
import { analytics } from "@/lib/heycatch-server";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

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
        if ((session.payment_status === "paid" || session.payment_status === "no_payment_required") && session.mode === "payment") {
          const record = await recordCheckoutPurchaseFromWebhook(session);
          const reconcileResult = await reconcileCheckoutPurchase(session.id, record.initiatedClerkUserId);
          const clerkUserId =
            reconcileResult.claimedClerkUserId ?? record.claimedClerkUserId ?? record.initiatedClerkUserId;
          if (clerkUserId) {
            const email = record.claimedEmail ?? record.checkoutEmail ?? session.customer_details?.email ?? undefined;
            const name = session.customer_details?.name ?? undefined;
            const plan = record.planKey ?? undefined;
            await analytics.setIdentity(clerkUserId, { email, name, plan });
            await analytics.trackEvent(
              "credit_pack_purchased",
              {
                purchase_type: record.purchaseType,
                pack: record.planKey,
                price_id: record.priceId,
                credits: record.creditsGranted,
                amount_total: session.amount_total,
                currency: session.currency,
                stripe_session_id: session.id,
              },
              { userId: clerkUserId }
            );
          }

          if (reconcileResult.status !== "claimed" && reconcileResult.status !== "already_claimed") {
            console.warn("Checkout purchase still pending after webhook reconciliation:", {
              sessionId: session.id,
              initiatedClerkUserId: record.initiatedClerkUserId,
              purchaseType: record.purchaseType,
              claimStatus: reconcileResult.claimStatus,
              status: reconcileResult.status,
              code: reconcileResult.code,
              reason: reconcileResult.reason,
              retryable: reconcileResult.retryable,
            });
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
          }
        }
        break;
      }

      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        if (account.id) {
          await syncConnectAccountStatus(account.id);
        }
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        if (charge.id) {
          await voidAffiliateCommissionForCharge(charge.id);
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
