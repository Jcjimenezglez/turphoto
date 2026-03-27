import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MarketingAnalytics } from "@/components/marketing-analytics";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <MarketingAnalytics />
      <Header />
      <main id="main-content" className="min-h-[calc(100vh-3.5rem)] pt-16" role="main">
        {children}
      </main>
      <Footer />
    </>
  );
}
