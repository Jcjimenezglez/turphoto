import { ClerkProvider } from "@clerk/nextjs";
import { HeyCatchIdentity } from "@/components/heycatch-identity";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <ClerkProvider>
      <HeyCatchIdentity />
      <Header />
      <main id="main-content" className="min-h-[calc(100vh-3.5rem)] pt-16" role="main">
        <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center md:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">404</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Page not found
          </h1>
          <p className="mt-4 text-muted-foreground md:text-lg">
            That link doesn&apos;t match anything on Shoturo. Try the home page or our FAQs.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
              Back to home
            </Link>
            <Link href="/faq" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              FAQs
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </ClerkProvider>
  );
}
