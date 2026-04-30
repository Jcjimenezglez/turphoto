import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { sendReferralProgramIntroEmail } from "@/lib/email/referral-program-intro";

function primaryEmailFromUserPayload(data: {
  primary_email_address_id: string | null;
  email_addresses: Array<{ id: string; email_address: string }> | null | undefined;
}): string | null {
  const addresses = data.email_addresses;
  if (!addresses?.length) return null;
  const primaryId = data.primary_email_address_id;
  const primary = primaryId ? addresses.find((a) => a.id === primaryId) : undefined;
  return (primary ?? addresses[0])?.email_address?.trim() || null;
}

function firstNameFromUserPayload(data: {
  first_name: string | null;
  username: string | null;
}): string | null {
  const first = data.first_name?.trim();
  if (first) return first;
  const u = data.username?.trim();
  if (u && !u.includes("_") && !/^user_/i.test(u)) return u;
  return null;
}

export async function POST(req: Request) {
  try {
    const evt = await verifyWebhook(req as unknown as NextRequest);

    if (evt.type !== "user.created") {
      return NextResponse.json({ received: true });
    }

    const email = primaryEmailFromUserPayload(evt.data);
    if (!email) {
      console.warn("[webhooks/clerk] user.created without email", { clerkUserId: evt.data.id });
      return NextResponse.json({ received: true });
    }

    const result = await sendReferralProgramIntroEmail({
      to: email,
      clerkUserId: evt.data.id,
      firstName: firstNameFromUserPayload(evt.data),
    });

    if (!result.sent && result.skipReason) {
      console.warn("[webhooks/clerk] referral intro email not sent", {
        clerkUserId: evt.data.id,
        skipReason: result.skipReason,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[webhooks/clerk] verification or handler error", err);
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }
}
