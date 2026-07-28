import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { getOrCreateUser } from "@/lib/supabase/user";

export async function POST(req: Request) {
  try {
    const evt = await verifyWebhook(req as unknown as NextRequest);

    if (evt.type !== "user.created") {
      return NextResponse.json({ received: true });
    }

    // Bootstrap Supabase user + free trial credit early (idempotent).
    // Affiliate intro email is sent only after a plan purchase — not on signup.
    try {
      await getOrCreateUser(evt.data.id);
    } catch (err) {
      console.error("[webhooks/clerk] getOrCreateUser failed", {
        clerkUserId: evt.data.id,
        err,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[webhooks/clerk] verification or handler error", err);
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }
}
