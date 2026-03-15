import { ClerkProvider } from "@clerk/nextjs";

export default function SignUpLayout({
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
