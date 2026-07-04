import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { AFFILIATE_MIN_PAYOUT_CENTS } from "@/lib/affiliates-shared";
import { createAffiliateTransfer } from "@/lib/stripe-connect";

type PayoutResult = {
  approved: number;
  requeuedFailed: number;
  transfersAttempted: number;
  transfersSucceeded: number;
  transfersFailed: number;
};

export async function processAffiliatePayouts(): Promise<PayoutResult> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const result: PayoutResult = {
    approved: 0,
    requeuedFailed: 0,
    transfersAttempted: 0,
    transfersSucceeded: 0,
    transfersFailed: 0,
  };

  // Re-queue previously failed transfers so they are retried instead of stranded.
  // Safe because each commission's Stripe transfer uses a deterministic idempotency
  // key: if the transfer actually went through last time, Stripe replays the same
  // transfer instead of creating a duplicate.
  const { data: requeued, error: requeueError } = await supabase
    .from("affiliate_commissions")
    .update({ status: "approved" })
    .eq("status", "transfer_failed")
    .select("id");

  if (requeueError) {
    console.error("[affiliate-payouts] requeue transfer_failed failed", requeueError);
  } else {
    result.requeuedFailed = requeued?.length ?? 0;
  }

  const { data: matured, error: approveError } = await supabase
    .from("affiliate_commissions")
    .update({ status: "approved" })
    .eq("status", "pending")
    .lte("available_at", now)
    .select("id");

  if (approveError) {
    console.error("[affiliate-payouts] approve matured failed", approveError);
  } else {
    result.approved = matured?.length ?? 0;
  }

  const { data: approvedRows, error: loadError } = await supabase
    .from("affiliate_commissions")
    .select(
      "id, affiliate_user_id, commission_amount_cents, stripe_charge_id, stripe_session_id"
    )
    .eq("status", "approved");

  if (loadError || !approvedRows?.length) {
    return result;
  }

  const byAffiliate = new Map<
    string,
    Array<{
      id: string;
      commission_amount_cents: number;
      stripe_charge_id: string | null;
      stripe_session_id: string;
    }>
  >();

  for (const row of approvedRows) {
    const list = byAffiliate.get(row.affiliate_user_id) ?? [];
    list.push(row);
    byAffiliate.set(row.affiliate_user_id, list);
  }

  for (const [affiliateUserId, commissions] of byAffiliate) {
    const totalCents = commissions.reduce((sum, row) => sum + row.commission_amount_cents, 0);
    if (totalCents < AFFILIATE_MIN_PAYOUT_CENTS) continue;

    const { data: affiliate, error: affiliateError } = await supabase
      .from("users")
      .select("stripe_connect_account_id, connect_onboarding_complete")
      .eq("id", affiliateUserId)
      .maybeSingle();

    if (
      affiliateError ||
      !affiliate?.stripe_connect_account_id ||
      !affiliate.connect_onboarding_complete
    ) {
      continue;
    }

    // One transfer per commission with a deterministic idempotency key. If the
    // transfer succeeds but the DB update below fails, the row stays "approved"
    // and the next run replays the exact same Stripe transfer (no double payout).
    for (const commission of commissions) {
      if (commission.commission_amount_cents <= 0) continue;
      result.transfersAttempted += 1;

      try {
        const transferId = await createAffiliateTransfer({
          amountCents: commission.commission_amount_cents,
          destinationAccountId: affiliate.stripe_connect_account_id,
          chargeId: commission.stripe_charge_id,
          transferGroup: `affiliate_commission_${commission.id}`,
          idempotencyKey: `affiliate_commission_transfer_${commission.id}`,
        });

        const { error: markPaidError } = await supabase
          .from("affiliate_commissions")
          .update({
            status: "paid",
            stripe_transfer_id: transferId,
            paid_at: new Date().toISOString(),
          })
          .eq("id", commission.id);

        if (markPaidError) {
          // Transfer went through; leave the row "approved" so the next run
          // replays it idempotently and marks it paid then.
          console.error("[affiliate-payouts] mark paid failed (will replay idempotently)", {
            commissionId: commission.id,
            transferId,
            error: markPaidError,
          });
          result.transfersFailed += 1;
        } else {
          result.transfersSucceeded += 1;
          console.info("[affiliate-payouts] transfer_completed", {
            affiliateUserId,
            commissionId: commission.id,
            transferId,
            amountCents: commission.commission_amount_cents,
          });
        }
      } catch (error) {
        result.transfersFailed += 1;
        console.error("[affiliate-payouts] transfer failed", {
          affiliateUserId,
          commissionId: commission.id,
          error,
        });
        await supabase
          .from("affiliate_commissions")
          .update({ status: "transfer_failed" })
          .eq("id", commission.id);
      }
    }
  }

  return result;
}
