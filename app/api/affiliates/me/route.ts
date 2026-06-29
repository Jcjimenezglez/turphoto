import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/site-url";
import {
  AFFILIATE_COMMISSION_RATE,
  AFFILIATE_HOLD_DAYS,
  AFFILIATE_MIN_PAYOUT_CENTS,
  formatAffiliateCents,
} from "@/lib/affiliates-shared";
import {
  buildReferralLink,
  getAffiliateConnectStatus,
  getAffiliateStatsForUser,
  getOrCreateReferralCodeForUser,
} from "@/lib/referrals";

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { data: userRow, error: userError } = await supabase
      .from("users")
      .select("id")
      .eq("clerk_user_id", clerkUserId)
      .maybeSingle();

    const emptyStats = {
      invited: 0,
      converted: 0,
      earningsTotalCents: 0,
      earningsPendingCents: 0,
      earningsPaidCents: 0,
      earningsPayableCents: 0,
    };

    if (userError) {
      console.error("[api/affiliates/me] user lookup failed", userError);
      return NextResponse.json({ error: "Failed to load user" }, { status: 500 });
    }

    if (!userRow) {
      return NextResponse.json({
        eligible: false,
        code: null,
        link: null,
        commissionRate: AFFILIATE_COMMISSION_RATE,
        holdDays: AFFILIATE_HOLD_DAYS,
        minPayoutCents: AFFILIATE_MIN_PAYOUT_CENTS,
        minPayoutLabel: formatAffiliateCents(AFFILIATE_MIN_PAYOUT_CENTS),
        connect: { hasConnectAccount: false, onboardingComplete: false },
        stats: emptyStats,
      });
    }

    const code = await getOrCreateReferralCodeForUser(userRow.id);
    if (!code) {
      return NextResponse.json({
        eligible: false,
        code: null,
        link: null,
        commissionRate: AFFILIATE_COMMISSION_RATE,
        holdDays: AFFILIATE_HOLD_DAYS,
        minPayoutCents: AFFILIATE_MIN_PAYOUT_CENTS,
        minPayoutLabel: formatAffiliateCents(AFFILIATE_MIN_PAYOUT_CENTS),
        connect: { hasConnectAccount: false, onboardingComplete: false },
        stats: emptyStats,
      });
    }

    const [stats, connect] = await Promise.all([
      getAffiliateStatsForUser(userRow.id),
      getAffiliateConnectStatus(userRow.id),
    ]);
    const link = buildReferralLink(getSiteUrl(), code);

    return NextResponse.json({
      eligible: true,
      code,
      link,
      commissionRate: AFFILIATE_COMMISSION_RATE,
      holdDays: AFFILIATE_HOLD_DAYS,
      minPayoutCents: AFFILIATE_MIN_PAYOUT_CENTS,
      minPayoutLabel: formatAffiliateCents(AFFILIATE_MIN_PAYOUT_CENTS),
      connect,
      stats,
    });
  } catch (err) {
    console.error("[api/affiliates/me] error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
