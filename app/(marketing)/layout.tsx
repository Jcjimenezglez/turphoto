import { ClerkProvider } from "@clerk/nextjs";
import { Header } from "@/components/header";
import { LaunchBadges } from "@/components/launch-badges";
import { Footer } from "@/components/footer";
import { HeyCatchIdentityLazy } from "@/components/heycatch-identity-lazy";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <HeyCatchIdentityLazy />
      <Header />
      <main id="main-content" className="min-h-[calc(100vh-3.5rem)] pt-14 md:pt-16" role="main">
        {children}
      </main>
      <LaunchBadges />
      <Footer />
    </ClerkProvider>
  );
}
