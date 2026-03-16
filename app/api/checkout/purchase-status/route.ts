import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { CheckoutAccessError, getCheckoutPurchaseStatus } from "@/lib/checkout-fulfillment";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("session_id")?.trim();

    if (!sessionId) {
      return NextResponse.json(
        {
          error: "Missing session_id",
          code: "missing_session_id",
          retryable: false,
        },
        { status: 400 }
      );
    }

    const { userId } = await auth();
    const status = await getCheckoutPurchaseStatus(sessionId, userId ?? null);
    return NextResponse.json({
      ...status,
      checkoutEmail: userId ? status.checkoutEmail : null,
    });
  } catch (error) {
    if (error instanceof CheckoutAccessError) {
      console.error("Checkout purchase-status error:", {
        code: error.code,
        stage: error.stage,
        retryable: error.retryable,
        message: error.message,
        cause: error.cause,
      });

      return NextResponse.json(
        {
          error: error.publicMessage,
          code: error.code,
          retryable: error.retryable,
          retryAfterMs: error.retryAfterMs,
        },
        { status: error.statusCode }
      );
    }

    console.error("Checkout purchase-status error:", error);
    return NextResponse.json(
      {
        error: "We couldn't load your purchase status.",
        code: "unknown_purchase_status_error",
        retryable: false,
      },
      { status: 500 }
    );
  }
}
