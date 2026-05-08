import { NextResponse } from "next/server";
import { Resend } from "resend";
import { CONTACT_EMAIL, getSiteUrl } from "@/lib/site-url";

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim();
  if (!apiKey || !from) {
    return NextResponse.json(
      { ok: false, message: "Email service is not configured yet." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const email = body?.email?.trim();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ ok: false, message: "Invalid email address." }, { status: 400 });
  }

  const base = getSiteUrl();
  const downloadUrl = `${base}/lead-magnets/turo-listing-photo-checklist.pdf`;
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [email],
    replyTo: CONTACT_EMAIL,
    subject: "Your Turo Listing Photo Checklist",
    tags: [{ name: "category", value: "lead_magnet" }],
    text: [
      "Thanks for requesting the Turo Listing Photo Checklist.",
      "",
      `Download it here: ${downloadUrl}`,
      "",
      `Questions? Reply to this email or contact ${CONTACT_EMAIL}.`,
    ].join("\n"),
    html: `
      <p>Thanks for requesting the Turo Listing Photo Checklist.</p>
      <p><a href="${downloadUrl}">Download your checklist</a></p>
      <p>Questions? Reply to this email or contact <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
    `.trim(),
  });

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
