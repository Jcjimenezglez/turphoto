import { Resend } from "resend";
import { CONTACT_EMAIL, getSiteUrl } from "@/lib/site-url";

function getResendFrom(): string | null {
  const from = process.env.RESEND_FROM?.trim();
  return from && from.length > 0 ? from : null;
}

/**
 * Sent after a qualifying plan purchase unlocks the affiliate program.
 * Requires RESEND_API_KEY and RESEND_FROM.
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
  const homeUrl = `${site}/home?affiliate=open`;
  const affiliatesUrl = `${site}/affiliates`;
  const greeting = params.firstName ? `Hi ${params.firstName},` : "Hi,";

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [params.to],
    replyTo: CONTACT_EMAIL,
    subject: "Your Shoturo affiliate link is unlocked",
    tags: [{ name: "category", value: "affiliate_program_intro" }],
    text: [
      greeting,
      "",
      "Thanks for buying a Shoturo plan.",
      "",
      "Your affiliate link is now unlocked. Share it with hosts or car sellers and earn 20% when they buy their first plan.",
      "",
      `Open your link: ${homeUrl}`,
      `Program details: ${affiliatesUrl}`,
      "",
      `Questions? Reply to this email or write ${CONTACT_EMAIL}.`,
    ].join("\n"),
    html: `
<p>${greeting}</p>
<p>Thanks for buying a Shoturo plan.</p>
<p>Your affiliate link is now unlocked. Share it with hosts or car sellers and earn <strong>20%</strong> when they buy their first plan.</p>
<p><a href="${homeUrl}">Get your affiliate link</a> · <a href="${affiliatesUrl}">Program details</a></p>
<p>Questions? Reply to this email or write <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
`.trim(),
  });

  if (error) {
    console.error("[email] referral program intro failed", error.message);
    return { sent: false, skipReason: error.message };
  }

  return { sent: true };
}
