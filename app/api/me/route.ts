import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getToolAccessForClerkUser } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";

export async function GET() {
  const requestId = createToolRequestId("api_me");
  try {
    const { userId } = await auth();
    if (!userId) {
      logToolEvent("api/me", "anonymous_user", { requestId });
      return NextResponse.json({ user: null, subscription: null, requestId });
    }

    const access = await getToolAccessForClerkUser(userId);
    logToolEvent("api/me", "access_loaded", {
      requestId,
      clerkUserId: userId,
      appUserId: access.userId,
      credits: access.credits,
      hasAccess: access.hasAccess,
      canGenerate: access.canGenerate,
    });

    return NextResponse.json({
      user: {
        id: access.userId,
        credits: access.credits,
        plan: access.plan,
        canGenerate: access.canGenerate,
        hasAccess: access.hasAccess,
        hasPaidEntitlement: access.hasPaidEntitlement,
      },
      subscription: access.subscriptionStatus
        ? {
            status: access.subscriptionStatus,
            currentPeriodEnd: access.currentPeriodEnd,
          }
        : null,
      requestId,
    });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/me",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}
