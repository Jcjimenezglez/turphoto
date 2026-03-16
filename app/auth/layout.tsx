import { ClerkProvider } from "@clerk/nextjs";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider signInForceRedirectUrl="/home" signUpForceRedirectUrl="/pricing">
      {children}
    </ClerkProvider>
  );
}
