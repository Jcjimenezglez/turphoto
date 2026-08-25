import { ClerkProvider } from "@clerk/nextjs";
import { HeyCatchIdentity } from "@/components/heycatch-identity";

export default function SignUpLayout({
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
