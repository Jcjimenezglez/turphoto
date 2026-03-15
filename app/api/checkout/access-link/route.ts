import { NextResponse } from "next/server";
import { createCheckoutAccessLink } from "@/lib/checkout-fulfillment";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("session_id")?.trim();

    if (!sessionId) {
      return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
    }

    const access = await createCheckoutAccessLink(sessionId);
    return NextResponse.json(access);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to create access link";
    console.error("Checkout access-link error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
