import { NextResponse } from "next/server";
import { CheckoutAccessError, createCheckoutAccessLink } from "@/lib/checkout-fulfillment";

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

    const access = await createCheckoutAccessLink(sessionId);
    return NextResponse.json(access);
  } catch (err) {
    if (err instanceof CheckoutAccessError) {
      console.error("Checkout access-link error:", {
        code: err.code,
        stage: err.stage,
        retryable: err.retryable,
        message: err.message,
        cause: err.cause,
      });

      return NextResponse.json(
        {
          error: err.publicMessage,
          code: err.code,
          retryable: err.retryable,
          retryAfterMs: err.retryAfterMs,
        },
        { status: err.statusCode }
      );
    }

    console.error("Checkout access-link error:", err);
    return NextResponse.json(
      {
        error: "We couldn't finish setting up your access automatically. Please log in or contact support.",
        code: "unknown_access_link_error",
        retryable: false,
      },
      { status: 500 }
    );
  }
}
