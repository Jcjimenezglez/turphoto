import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getToolAccessForClerkUser } from "@/lib/tool-access";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ user: null, subscription: null });
    }

    const access = await getToolAccessForClerkUser(userId);

    return NextResponse.json({
      user: {
        id: access.userId,
        credits: access.credits,
        plan: access.plan,
        canGenerate: access.canGenerate,
        hasAccess: access.hasAccess,
      },
      subscription: access.subscriptionStatus
        ? {
            status: access.subscriptionStatus,
            currentPeriodEnd: access.currentPeriodEnd,
          }
        : null,
    });
  } catch (err) {
    console.error("Me API error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
