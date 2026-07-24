import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main id="main-content" className="min-h-[calc(100vh-3.5rem)] pt-14 md:pt-16" role="main">
        {children}
      </main>
      <Footer />
    </>
  );
}
