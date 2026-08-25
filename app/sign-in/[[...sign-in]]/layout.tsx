import { ClerkProvider } from "@clerk/nextjs";
import { HeyCatchIdentity } from "@/components/heycatch-identity";

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <HeyCatchIdentity />
      {children}
    </ClerkProvider>
  );
}
