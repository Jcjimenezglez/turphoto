import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { AFFILIATE_MIN_PAYOUT_CENTS } from "@/lib/affiliates-shared";
import { createAffiliateTransfer } from "@/lib/stripe-connect";

type PayoutResult = {
  approved: number;
  transfersAttempted: number;
  transfersSucceeded: number;
  transfersFailed: number;
};

export async function processAffiliatePayouts(): Promise<PayoutResult> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const result: PayoutResult = {
    approved: 0,
    transfersAttempted: 0,
    transfersSucceeded: 0,
    transfersFailed: 0,
  };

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

    result.transfersAttempted += 1;
    const commissionIds = commissions.map((c) => c.id);
    const transferGroup = `affiliate_${affiliateUserId}_${Date.now()}`;
    const sourceChargeId = commissions.find((c) => c.stripe_charge_id)?.stripe_charge_id ?? null;

    try {
      const transferId = await createAffiliateTransfer({
        amountCents: totalCents,
        destinationAccountId: affiliate.stripe_connect_account_id,
        chargeId: sourceChargeId,
        transferGroup,
      });

      const paidAt = new Date().toISOString();
      const { error: markPaidError } = await supabase
        .from("affiliate_commissions")
        .update({
          status: "paid",
          stripe_transfer_id: transferId,
          paid_at: paidAt,
        })
        .in("id", commissionIds);

      if (markPaidError) {
        console.error("[affiliate-payouts] mark paid failed", markPaidError);
        result.transfersFailed += 1;
      } else {
        result.transfersSucceeded += 1;
        console.info("[affiliate-payouts] transfer_completed", {
          affiliateUserId,
          transferId,
          totalCents,
          commissionCount: commissionIds.length,
        });
      }
    } catch (error) {
      result.transfersFailed += 1;
      console.error("[affiliate-payouts] transfer failed", { affiliateUserId, error });
      await supabase
        .from("affiliate_commissions")
        .update({ status: "transfer_failed" })
        .in("id", commissionIds);
    }
  }

  return result;
}
