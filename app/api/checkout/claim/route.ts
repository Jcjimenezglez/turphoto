import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { CheckoutAccessError, claimCheckoutPurchase } from "@/lib/checkout-fulfillment";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          code: "unauthorized",
        },
        { status: 401 }
      );
    }

    const body = (await req.json()) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();

    if (!sessionId) {
      return NextResponse.json(
        {
          error: "Missing sessionId",
          code: "missing_session_id",
        },
        { status: 400 }
      );
    }

    const result = await claimCheckoutPurchase(sessionId, userId);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof CheckoutAccessError) {
      console.error("Checkout claim error:", {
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

    console.error("Checkout claim error:", error);
    return NextResponse.json(
      {
        error: "We couldn't claim your purchase automatically.",
        code: "unknown_claim_error",
      },
      { status: 500 }
    );
  }
}
