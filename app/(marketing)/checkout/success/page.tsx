import { auth } from "@clerk/nextjs/server";
import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import Script from "next/script";
import { claimCheckoutPurchase, getCheckoutSuccessAccess } from "@/lib/checkout-fulfillment";
import { CheckoutPendingClient } from "@/components/checkout-pending-client";
import { CheckoutSuccessClient } from "@/components/checkout-success-client";
import { getStripe } from "@/lib/stripe";

type Props = {
  searchParams: Promise<{
    session_id?: string;
    affiliate?: string;
  }>;
};

const GOOGLE_ADS_CONVERSION_ID = "AW-17981379200/L35eCIHssYkcEIClmP5C";

type GoogleAdsConversionPayload = {
  sendTo: string;
  transactionId: string;
  value?: number;
  currency?: string;
  userData?: {
    sha256_email_address: string;
  };
};

function normalizeEmailForEnhancedConversions(email: string) {
  const normalized = email.trim().toLowerCase();
  const [localPart, domain] = normalized.split("@");

  if (!localPart || !domain) {
    return "";
  }

  if (domain === "gmail.com" || domain === "googlemail.com") {
    return `${localPart.split("+")[0].replaceAll(".", "")}@${domain}`;
  }

  return normalized;
}

function hashEnhancedConversionEmail(email: string | null | undefined) {
  if (!email) {
    return null;
  }

  const normalizedEmail = normalizeEmailForEnhancedConversions(email);
  if (!normalizedEmail) {
    return null;
  }

  return createHash("sha256").update(normalizedEmail).digest("hex");
}

async function getGoogleAdsConversionPayload(
  sessionId: string
): Promise<GoogleAdsConversionPayload | null> {
  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const isSettledPayment =
      session.payment_status === "paid" || session.payment_status === "no_payment_required";

    if (!isSettledPayment) {
      return null;
    }

    const hashedEmail = hashEnhancedConversionEmail(
      session.customer_details?.email ?? session.customer_email
    );
    const amountTotal =
      typeof session.amount_total === "number" ? Number((session.amount_total / 100).toFixed(2)) : undefined;
    const currency = session.currency?.toUpperCase();

    return {
      sendTo: GOOGLE_ADS_CONVERSION_ID,
      transactionId: session.id,
      ...(typeof amountTotal === "number" ? { value: amountTotal } : {}),
      ...(currency ? { currency } : {}),
      ...(hashedEmail ? { userData: { sha256_email_address: hashedEmail } } : {}),
    };
  } catch (error) {
    console.error("Google Ads conversion payload lookup failed:", {
      sessionId,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const sessionId = params.session_id?.trim() ?? "";
  const affiliateOpen = params.affiliate === "open";

  if (!sessionId) {
    redirect("/pricing");
  }

  const access = await getCheckoutSuccessAccess(sessionId);
  if (access.status === "denied") {
    redirect("/pricing");
  }
  if (access.status === "pending") {
    return <CheckoutPendingClient sessionId={access.sessionId} />;
  }

  const { userId } = await auth();
  if (userId) {
    try {
      await claimCheckoutPurchase(sessionId, userId);
    } catch (error) {
      console.error("Checkout success finalize failed:", {
        sessionId,
        clerkUserId: userId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const googleAdsConversionPayload = await getGoogleAdsConversionPayload(sessionId);

  return (
    <>
      {googleAdsConversionPayload ? (
        <Script
          id="google-ads-conversion"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
(function(){
  if(window.__shoturo_conversion_sent)return;
  var conversion=${JSON.stringify(googleAdsConversionPayload)};
  var attempts=0;
  function f(){
    if(typeof gtag==='function'){
      window.__shoturo_conversion_sent=true;
      if(conversion.userData){
        gtag('set','user_data',conversion.userData);
      }
      var eventData={
        send_to:conversion.sendTo,
        transaction_id:conversion.transactionId
      };
      if(typeof conversion.value==='number') eventData.value=conversion.value;
      if(conversion.currency) eventData.currency=conversion.currency;
      gtag('event','conversion',eventData);
      gtag('event','purchase',{
        transaction_id:conversion.transactionId,
        value:conversion.value || 0,
        currency:conversion.currency || 'USD',
        items:[{
          item_name:'Shoturo photo credits',
          item_category:'photo_credits',
          quantity:1
        }]
      });
      return;
    }
    attempts+=1;
    if(attempts<50) setTimeout(f,200);
  }
  f();
})();
            `.trim(),
          }}
        />
      ) : null}
      <CheckoutSuccessClient sessionId={sessionId} affiliateOpen={affiliateOpen} />
    </>
  );
}
