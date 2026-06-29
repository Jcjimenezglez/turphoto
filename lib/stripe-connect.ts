import "server-only";

import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/site-url";

const DEFAULT_CONNECT_COUNTRY = "US";

export async function getOrCreateConnectAccount(params: {
  userId: string;
  email: string | null;
}): Promise<string> {
  const supabase = createAdminClient();
  const { data: user, error } = await supabase
    .from("users")
    .select("stripe_connect_account_id")
    .eq("id", params.userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load user");
  }

  if (user?.stripe_connect_account_id) {
    return user.stripe_connect_account_id;
  }

  const stripe = getStripe();
  const account = await stripe.accounts.create({
    type: "express",
    country: DEFAULT_CONNECT_COUNTRY,
    email: params.email ?? undefined,
    capabilities: {
      transfers: { requested: true },
    },
    metadata: {
      shoturo_user_id: params.userId,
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
}): Promise<string> {
  const stripe = getStripe();

  const transfer = await stripe.transfers.create({
    amount: params.amountCents,
    currency: "usd",
    destination: params.destinationAccountId,
    transfer_group: params.transferGroup,
    ...(params.chargeId ? { source_transaction: params.chargeId } : {}),
  });

  return transfer.id;
}
