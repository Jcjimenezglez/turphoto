import { auth } from "@clerk/nextjs/server";
import Script from "next/script";
import { claimCheckoutPurchase } from "@/lib/checkout-fulfillment";
import { CheckoutSuccessClient } from "@/components/checkout-success-client";

type Props = {
  searchParams: Promise<{
    session_id?: string;
  }>;
};

const GOOGLE_ADS_CONVERSION_ID = "AW-17981379200/L35eCIHssYkcEIClmP5C";

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const sessionId = params.session_id?.trim() ?? "";
  const { userId } = await auth();

  if (sessionId && userId) {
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

  return (
    <>
      {sessionId ? (
        <Script
          id="google-ads-conversion"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
(function(){
  if(window.__shoturo_conversion_sent)return;
  var sid=${JSON.stringify(sessionId)};
  var attempts=0;
  function f(){
    if(typeof gtag==='function'){
      window.__shoturo_conversion_sent=true;
      gtag('event','conversion',{
        send_to:${JSON.stringify(GOOGLE_ADS_CONVERSION_ID)},
        value:29.99,
        currency:'USD',
        transaction_id:sid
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
      <CheckoutSuccessClient sessionId={sessionId} />
    </>
  );
}
