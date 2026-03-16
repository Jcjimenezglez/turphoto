import { SignIn } from "@clerk/nextjs";

type Props = {
  searchParams: Promise<{
    reason?: string;
    checkout_session_id?: string;
    checkout_price_id?: string;
    checkout_custom_credits?: string;
  }>;
};

function getHelperMessage(reason?: string) {
  if (reason === "rate-limit") {
    return "Too many sign-in attempts were made in a short time. Wait a few seconds, then try again with the same email used at checkout.";
  }

  if (reason === "access-link") {
    return "If you just purchased, your account may already be ready. Sign in with the same email used at checkout to continue to your dashboard.";
  }

  return null;
}

export default async function SignInPage({ searchParams }: Props) {
  const params = await searchParams;
  const helperMessage = getHelperMessage(params.reason?.trim());
  const sessionId = params.checkout_session_id?.trim();
  const checkoutPriceId = params.checkout_price_id?.trim();
  const checkoutCustomCredits = params.checkout_custom_credits?.trim();
  const redirectUrl = sessionId
    ? `/checkout/success?session_id=${encodeURIComponent(sessionId)}`
    : checkoutPriceId
      ? `/checkout/start?price_id=${encodeURIComponent(checkoutPriceId)}`
      : checkoutCustomCredits
        ? `/checkout/start?custom_credits=${encodeURIComponent(checkoutCustomCredits)}`
        : "/home";

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4" id="main-content">
      <div className="flex w-full max-w-md flex-col gap-4">
        {sessionId || checkoutPriceId || checkoutCustomCredits ? (
          <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            Sign in with the account you want to use for this purchase, then we&apos;ll continue from the same checkout flow automatically.
          </div>
        ) : null}
        {helperMessage ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {helperMessage}
          </div>
        ) : null}
        <SignIn forceRedirectUrl={redirectUrl} fallbackRedirectUrl={redirectUrl} />
      </div>
    </main>
  );
}
