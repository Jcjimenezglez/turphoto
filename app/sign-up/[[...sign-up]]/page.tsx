import { SignUp } from "@clerk/nextjs";

type Props = {
  searchParams: Promise<{
    checkout_session_id?: string;
    checkout_price_id?: string;
    checkout_custom_credits?: string;
  }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  const params = await searchParams;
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
            Create your account and we&apos;ll continue from the same checkout flow automatically.
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            Create your account to improve 1 car listing photo free — no card required.
          </div>
        )}
        <SignUp forceRedirectUrl={redirectUrl} fallbackRedirectUrl={redirectUrl} />
      </div>
    </main>
  );
}
