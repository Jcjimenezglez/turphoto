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
  const referralUrl = `${site}/affiliates`;
  const pricingUrl = `${site}/pricing`;
  const greeting = params.firstName ? `Hi ${params.firstName},` : "Hi,";

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [params.to],
    replyTo: CONTACT_EMAIL,
    subject: "Your Shoturo referral link",
    tags: [{ name: "category", value: "affiliate_program_intro" }],
    text: [
      greeting,
      "",
      "Thanks for joining Shoturo.",
      "",
      "If you know other hosts or car sellers, you can refer them and earn 20% when they buy their first plan. Your link unlocks after you purchase any plan.",
      "",
      `Details: ${referralUrl}`,
      "",
      `Read the full details: ${referralUrl}`,
      `See plans: ${pricingUrl}`,
      "",
      `Questions? Reply to this email or write ${CONTACT_EMAIL}.`,
    ].join("\n"),
    html: `
<p>${greeting}</p>
<p>Thanks for joining Shoturo.</p>
<p>If you know other hosts or car sellers, you can refer them and earn <strong>20%</strong> when they buy their first plan. Your link unlocks after you purchase any plan.</p>
<p><a href="${referralUrl}">Affiliate program</a> · <a href="${pricingUrl}">View plans</a></p>
<p>Questions? Reply to this email or write <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
`.trim(),
  });

  if (error) {
    console.error("[email] referral program intro failed", error.message);
    return { sent: false, skipReason: error.message };
  }

  return { sent: true };
}
