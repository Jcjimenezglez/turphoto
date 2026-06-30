import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createConnectOnboardingLink,
  getOrCreateConnectAccount,
} from "@/lib/stripe-connect";
import { getOrCreateReferralCodeForUser, isUserAffiliateEligible } from "@/lib/referrals";

function formatConnectOnboardError(err: unknown): string {
  if (!err || typeof err !== "object") {
    return "Failed to start Connect onboarding";
  }

  const message = "message" in err && typeof err.message === "string" ? err.message : null;
  const code = "code" in err && typeof err.code === "string" ? err.code : null;

  if (message?.includes("STRIPE_SECRET_KEY is required")) {
    return "Stripe is not configured on the server. Contact support.";
  }

  if (
    code === "invalid_request_error" &&
    message &&
    /platform profile|connect.*registration|responsibilities/i.test(message)
  ) {
    return "Stripe Connect setup is incomplete on the Shoturo platform. Finish Connect registration in the Stripe Dashboard.";
  }

  if (message?.includes("approval for accounts to have requested the `transfers` capability")) {
    return "Stripe must approve payout-only Connect accounts for Shoturo. Contact Stripe Support, or retry after we enable the workaround.";
  }

  return message ?? "Failed to start Connect onboarding";
}

export async function POST() {
  try {
    if (!process.env.STRIPE_SECRET_KEY?.trim()) {
      return NextResponse.json(
        { error: "Stripe is not configured on the server. Contact support." },
        { status: 500 }
      );
    }

    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { data: userRow, error: userError } = await supabase
      .from("users")
      .select("id, email")
      .eq("clerk_user_id", clerkUserId)
      .maybeSingle();

    if (userError || !userRow) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const eligible = await isUserAffiliateEligible(userRow.id);
    if (!eligible) {
      return NextResponse.json(
        { error: "Buy a plan first to unlock the affiliate program." },
        { status: 403 }
      );
    }

    await getOrCreateReferralCodeForUser(userRow.id);

    let email = userRow.email;
    if (!email) {
      const client = await clerkClient();
      const clerkUser = await client.users.getUser(clerkUserId);
      email =
        clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
          ?.emailAddress ??
        clerkUser.emailAddresses[0]?.emailAddress ??
        null;
    }

    const accountId = await getOrCreateConnectAccount({
      userId: userRow.id,
      email,
    });
    const url = await createConnectOnboardingLink(accountId);

    return NextResponse.json({ url });
  } catch (err) {
    console.error("[api/affiliates/connect/onboard] error", err);
    return NextResponse.json({ error: formatConnectOnboardError(err) }, { status: 500 });
  }
}
