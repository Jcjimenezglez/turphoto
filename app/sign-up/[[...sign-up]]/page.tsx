import { SignUp } from "@clerk/nextjs";

type Props = {
  searchParams: Promise<{
    checkout_session_id?: string;
  }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  const params = await searchParams;
  const sessionId = params.checkout_session_id?.trim();
  const redirectUrl = sessionId ? `/checkout/success?session_id=${encodeURIComponent(sessionId)}` : "/pricing";

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4" id="main-content">
      <div className="flex w-full max-w-md flex-col gap-4">
        {sessionId ? (
          <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            Create your account, then we&apos;ll link this purchase and send you straight to the dashboard.
          </div>
        ) : null}
        <SignUp forceRedirectUrl={redirectUrl} fallbackRedirectUrl={redirectUrl} />
      </div>
    </main>
  );
}
