import { ClerkProvider } from "@clerk/nextjs";
import { HeyCatchIdentityLazy } from "@/components/heycatch-identity-lazy";

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <HeyCatchIdentityLazy />
      {children}
    </ClerkProvider>
  );
}
