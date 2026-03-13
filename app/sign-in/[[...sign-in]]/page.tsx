import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4">
      <SignIn forceRedirectUrl="/pricing" fallbackRedirectUrl="/pricing" />
    </div>
  );
}
