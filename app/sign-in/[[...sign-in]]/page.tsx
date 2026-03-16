import { SignIn } from "@clerk/nextjs";

type Props = {
  searchParams: Promise<{
    reason?: string;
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

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4" id="main-content">
      <div className="flex w-full max-w-md flex-col gap-4">
        {helperMessage ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {helperMessage}
          </div>
        ) : null}
        <SignIn forceRedirectUrl="/home" fallbackRedirectUrl="/home" />
      </div>
    </main>
  );
}
