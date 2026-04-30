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
    subject: "Earn free photo credits with Shoturo referrals",
    tags: [{ name: "category", value: "referral_program_intro" }],
    text: [
      greeting,
      "",
      "Thanks for joining Shoturo. If you end up loving the tool, you can earn free car photo credits by referring other dealers and sellers.",
      "",
      `How it works: buy any subscription plan to unlock your personal referral link. When someone signs up through your link and buys a plan, you earn the same number of credits they purchased — up to a lifetime maximum of 500 referral credits.`,
      "",
      `Read the full details: ${referralUrl}`,
      `See plans: ${pricingUrl}`,
      "",
      `Questions? Reply to this email or write ${CONTACT_EMAIL}.`,
    ].join("\n"),
    html: `
<p>${greeting}</p>
<p>Thanks for joining Shoturo. If you end up loving the tool, you can earn free car photo credits by referring other dealers and sellers.</p>
<p><strong>How it works:</strong> buy any subscription plan to unlock your personal referral link. When someone signs up through your link and buys a plan, you earn the same number of credits they purchased — up to a lifetime maximum of 500 referral credits.</p>
<p><a href="${referralUrl}">Referral program details</a> · <a href="${pricingUrl}">View plans</a></p>
<p>Questions? Reply to this email or write <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
`.trim(),
  });

  if (error) {
    console.error("[email] referral program intro failed", error.message);
    return { sent: false, skipReason: error.message };
  }

  return { sent: true };
}
