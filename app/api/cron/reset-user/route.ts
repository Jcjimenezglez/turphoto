import { createClerkClient } from "@clerk/backend";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One-shot admin reset: wipe a user across Supabase + Clerk + Stripe
 * so they can re-signup as a brand-new free-trial account.
 *
 * POST /api/cron/reset-user
 * Authorization: Bearer $CRON_SECRET
 * Body: { "email": "user@example.com" }
 */
function authorizeCron(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function POST(req: Request) {
  if (!authorizeCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let email = "";
  try {
    const body = (await req.json()) as { email?: string };
    email = body.email?.trim().toLowerCase() ?? "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "email required" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const stripe = getStripe();
  const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id, clerk_user_id, email, stripe_customer_id, stripe_connect_account_id")
    .ilike("email", email)
    .maybeSingle();

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }

  const result: Record<string, unknown> = {
    email,
    supabaseUserId: user?.id ?? null,
    clerkUserId: user?.clerk_user_id ?? null,
    stripeCustomerId: user?.stripe_customer_id ?? null,
  };

  // Also find Clerk users by email even if Supabase row is missing.
  let clerkIds = new Set<string>();
  if (user?.clerk_user_id) clerkIds.add(user.clerk_user_id);
  try {
    const listed = await clerk.users.getUserList({ emailAddress: [email], limit: 20 });
    for (const u of listed.data) clerkIds.add(u.id);
  } catch (err) {
    result.clerkListError = err instanceof Error ? err.message : String(err);
  }

  if (user) {
    const userId = user.id;
    const clerkUserId = user.clerk_user_id;

    // Clear reverse referrals pointing at this user
    await supabase.from("users").update({ referred_by_user_id: null }).eq("referred_by_user_id", userId);

    const tablesByUserId = [
      "affiliate_commissions",
      "referral_rewards",
      "checkout_fulfillments",
      "credit_adjustments",
      "enhance_charges",
      "photo_jobs",
      "photo_sets",
      "subscriptions",
      "user_connections",
      "videos",
    ] as const;

    for (const table of tablesByUserId) {
      if (table === "affiliate_commissions") {
        await supabase.from(table).delete().eq("affiliate_user_id", userId);
        await supabase.from(table).delete().eq("referred_user_id", userId);
        continue;
      }
      if (table === "referral_rewards") {
        await supabase.from(table).delete().eq("referrer_user_id", userId);
        await supabase.from(table).delete().eq("referred_user_id", userId);
        continue;
      }
      await supabase.from(table).delete().eq("user_id", userId);
    }

    await supabase.from("checkout_purchase_claims").delete().eq("claimed_user_id", userId);
    await supabase
      .from("checkout_purchase_claims")
      .delete()
      .eq("initiated_clerk_user_id", clerkUserId);
    await supabase.from("checkout_purchase_claims").delete().ilike("checkout_email", email);

    const { error: deleteUserError } = await supabase.from("users").delete().eq("id", userId);
    result.supabaseDeleted = !deleteUserError;
    if (deleteUserError) result.supabaseDeleteError = deleteUserError.message;
  } else {
    result.supabaseDeleted = false;
    result.supabaseNote = "No Supabase user row found for email";
  }

  // Stripe customer delete (best-effort)
  const stripeIds = new Set<string>();
  if (user?.stripe_customer_id) stripeIds.add(user.stripe_customer_id);
  try {
    const found = await stripe.customers.search({
      query: `email:"${email}"`,
      limit: 10,
    });
    for (const c of found.data) stripeIds.add(c.id);
  } catch (err) {
    result.stripeSearchError = err instanceof Error ? err.message : String(err);
  }

  const stripeDeleted: string[] = [];
  const stripeErrors: string[] = [];
  for (const customerId of stripeIds) {
    try {
      await stripe.customers.del(customerId);
      stripeDeleted.push(customerId);
    } catch (err) {
      stripeErrors.push(
        `${customerId}: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }
  result.stripeDeleted = stripeDeleted;
  if (stripeErrors.length) result.stripeErrors = stripeErrors;

  // Clerk delete
  const clerkDeleted: string[] = [];
  const clerkErrors: string[] = [];
  for (const id of clerkIds) {
    try {
      await clerk.users.deleteUser(id);
      clerkDeleted.push(id);
    } catch (err) {
      clerkErrors.push(`${id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  result.clerkDeleted = clerkDeleted;
  if (clerkErrors.length) result.clerkErrors = clerkErrors;

  return NextResponse.json({ ok: true, ...result });
}
