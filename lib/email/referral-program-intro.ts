import { Resend } from "resend";
import { CONTACT_EMAIL, getSiteUrl } from "@/lib/site-url";

function getResendFrom(): string | null {
  const from = process.env.RESEND_FROM?.trim();
  return from && from.length > 0 ? from : null;
}

/**
 * Welcome email after signup: explains the referral program and links to the public page.
 * Requires RESEND_API_KEY and RESEND_FROM (e.g. "Shoturo <noreply@yourdomain.com>").
 */
export async function sendReferralProgramIntroEmail(params: {
  to: string;
  clerkUserId: string;
  firstName: string | null;
}): Promise<{ sent: boolean; skipReason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = getResendFrom();

  if (!apiKey) {
    return { sent: false, skipReason: "RESEND_API_KEY missing" };
  }
  if (!from) {
    return { sent: false, skipReason: "RESEND_FROM missing" };
  }

  const site = getSiteUrl();
  const referralUrl = `${site}/referral-program`;
  const pricingUrl = `${site}/pricing`;
  const greeting = params.firstName ? `Hi ${params.firstName},` : "Hi,";

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [params.to],
    replyTo: CONTACT_EMAIL,
    subject: "Earn 20% cash with the Shoturo affiliate program",
    tags: [{ name: "category", value: "affiliate_program_intro" }],
    text: [
      greeting,
      "",
      "Thanks for joining Shoturo. If you love the tool, you can earn cash by referring other hosts and sellers.",
      "",
      `How it works: buy any plan to unlock your personal affiliate link. When someone signs up through your link and buys their first plan, you earn 20% of their purchase — paid to your bank via Stripe Connect after a 30-day hold.`,
      "",
      `Read the full details: ${referralUrl}`,
      `See plans: ${pricingUrl}`,
      "",
      `Questions? Reply to this email or write ${CONTACT_EMAIL}.`,
    ].join("\n"),
    html: `
<p>${greeting}</p>
<p>Thanks for joining Shoturo. If you love the tool, you can earn cash by referring other hosts and sellers.</p>
<p><strong>How it works:</strong> buy any plan to unlock your personal affiliate link. When someone signs up through your link and buys their first plan, you earn <strong>20%</strong> of their purchase — paid to your bank via Stripe Connect after a 30-day hold.</p>
<p><a href="${referralUrl}">Affiliate program details</a> · <a href="${pricingUrl}">View plans</a></p>
<p>Questions? Reply to this email or write <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
`.trim(),
  });

  if (error) {
    console.error("[email] referral program intro failed", error.message);
    return { sent: false, skipReason: error.message };
  }

  return { sent: true };
}
