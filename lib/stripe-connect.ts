import "server-only";

import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/site-url";

const DEFAULT_CONNECT_COUNTRY = "US";

function isMissingConnectAccountError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err && typeof err.code === "string" ? err.code : null;
  return code === "resource_missing" || code === "account_invalid";
}

export async function getOrCreateConnectAccount(params: {
  userId: string;
  email: string | null;
}): Promise<string> {
  const supabase = createAdminClient();
  const stripe = getStripe();
  const { data: user, error } = await supabase
    .from("users")
    .select("stripe_connect_account_id")
    .eq("id", params.userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load user");
  }

  if (user?.stripe_connect_account_id) {
    try {
      await stripe.accounts.retrieve(user.stripe_connect_account_id);
      return user.stripe_connect_account_id;
    } catch (err) {
      if (!isMissingConnectAccountError(err)) throw err;
      await supabase
        .from("users")
        .update({
          stripe_connect_account_id: null,
          connect_onboarding_complete: false,
        })
        .eq("id", params.userId);
    }
  }

  // Stripe requires platform approval for transfers-only Express accounts.
  // Request card_payments too so affiliates can onboard; Shoturo only uses transfers for payouts.
  const account = await stripe.accounts.create({
    type: "express",
    country: DEFAULT_CONNECT_COUNTRY,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
    metadata: {
      shoturo_user_id: params.userId,
      ...(params.email ? { shoturo_email: params.email } : {}),
    },
  });

  const { error: updateError } = await supabase
    .from("users")
    .update({ stripe_connect_account_id: account.id })
    .eq("id", params.userId);

  if (updateError) {
    throw new Error(updateError.message || "Failed to save Connect account");
  }

  return account.id;
}

export async function createConnectOnboardingLink(accountId: string): Promise<string> {
  const stripe = getStripe();
  const siteUrl = getSiteUrl().replace(/\/$/, "");

  const link = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${siteUrl}/affiliate/connect/refresh`,
    return_url: `${siteUrl}/affiliate/connect/return`,
    type: "account_onboarding",
  });

  return link.url;
}

export async function syncConnectAccountStatus(accountId: string): Promise<boolean> {
  const stripe = getStripe();
  const account = await stripe.accounts.retrieve(accountId);

  const transfersActive = account.capabilities?.transfers === "active";
  const complete = Boolean(account.details_submitted && transfersActive);

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("users")
    .update({ connect_onboarding_complete: complete })
    .eq("stripe_connect_account_id", accountId);

  if (error) {
    console.error("[stripe-connect] sync status failed", error);
  }

  return complete;
}

export async function createAffiliateTransfer(params: {
  amountCents: number;
  destinationAccountId: string;
  chargeId: string | null;
  transferGroup: string;
  /**
   * Deterministic key (e.g. derived from the commission row id). If the transfer succeeds but
   * marking the commission as paid fails, the next retry replays the SAME Stripe transfer
   * instead of creating a duplicate payout.
   */
  idempotencyKey: string;
}): Promise<string> {
  const stripe = getStripe();

  const transfer = await stripe.transfers.create(
    {
      amount: params.amountCents,
      currency: "usd",
      destination: params.destinationAccountId,
      transfer_group: params.transferGroup,
      ...(params.chargeId ? { source_transaction: params.chargeId } : {}),
    },
    { idempotencyKey: params.idempotencyKey }
  );

  return transfer.id;
}
