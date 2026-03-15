import Script from "next/script";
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
  window.__shoturo_conversion_sent=true;
  var sid=${JSON.stringify(sessionId)};
  function f(){
    if(typeof gtag==='function'){
      gtag('event','conversion',{
        send_to:${JSON.stringify(GOOGLE_ADS_CONVERSION_ID)},
        value:29.99,
        currency:'USD',
        transaction_id:sid
      });
    }
  }
  if(typeof gtag==='function')f();else setTimeout(f,100);
})();
            `.trim(),
          }}
        />
      ) : null}
      <CheckoutSuccessClient sessionId={sessionId} />
    </>
  );
}
