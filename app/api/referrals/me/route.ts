import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/site-url";
import {
  REFERRAL_CREDITS_CAP,
  buildReferralLink,
  getOrCreateReferralCodeForUser,
  getReferralStatsForUser,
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

    if (userError) {
      console.error("[api/referrals/me] user lookup failed", userError);
      return NextResponse.json({ error: "Failed to load user" }, { status: 500 });
    }

    if (!userRow) {
      return NextResponse.json({
        eligible: false,
        code: null,
        link: null,
        cap: REFERRAL_CREDITS_CAP,
        stats: {
          invited: 0,
          converted: 0,
          creditsEarned: 0,
          creditsRemainingCap: REFERRAL_CREDITS_CAP,
        },
      });
    }

    const code = await getOrCreateReferralCodeForUser(userRow.id);
    if (!code) {
      return NextResponse.json({
        eligible: false,
        code: null,
        link: null,
        cap: REFERRAL_CREDITS_CAP,
        stats: {
          invited: 0,
          converted: 0,
          creditsEarned: 0,
          creditsRemainingCap: REFERRAL_CREDITS_CAP,
        },
      });
    }

    const stats = await getReferralStatsForUser(userRow.id);
    const link = buildReferralLink(getSiteUrl(), code);

    return NextResponse.json({
      eligible: true,
      code,
      link,
      cap: REFERRAL_CREDITS_CAP,
      stats,
    });
  } catch (err) {
    console.error("[api/referrals/me] error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
