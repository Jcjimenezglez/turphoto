import { SignUp } from "@clerk/nextjs";

type Props = {
  searchParams: Promise<{
    checkout_session_id?: string;
    checkout_price_id?: string;
    checkout_custom_credits?: string;
    preset?: string;
    tool?: string;
    redirect_url?: string;
  }>;
};

function resolveSignUpRedirectUrl(params: {
  checkout_session_id?: string;
  checkout_price_id?: string;
  checkout_custom_credits?: string;
  preset?: string;
  tool?: string;
  redirect_url?: string;
}): string {
  const sessionId = params.checkout_session_id?.trim();
  const checkoutPriceId = params.checkout_price_id?.trim();
  const checkoutCustomCredits = params.checkout_custom_credits?.trim();
  const redirectUrlParam = params.redirect_url?.trim();
  const preset = params.preset?.trim();
  const tool = params.tool?.trim();

  if (sessionId) {
    return `/checkout/success?session_id=${encodeURIComponent(sessionId)}`;
  }
  if (checkoutPriceId) {
    return `/checkout/start?price_id=${encodeURIComponent(checkoutPriceId)}`;
  }
  if (checkoutCustomCredits) {
    return `/checkout/start?custom_credits=${encodeURIComponent(checkoutCustomCredits)}`;
  }
  if (redirectUrlParam?.startsWith("/")) {
    return redirectUrlParam;
  }
  if (tool) {
    return `/home?tool=${encodeURIComponent(tool)}`;
  }
  if (preset) {
    return `/home?preset=${encodeURIComponent(preset)}`;
  }
  return "/home";
}

export default async function SignUpPage({ searchParams }: Props) {
  const params = await searchParams;
  const redirectUrl = resolveSignUpRedirectUrl(params);

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4" id="main-content">
      <div className="flex w-full max-w-md flex-col gap-4">
        <SignUp forceRedirectUrl={redirectUrl} fallbackRedirectUrl={redirectUrl} />
      </div>
    </main>
  );
}
