"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

export function CheckoutPendingClient({ sessionId }: { sessionId: string }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.location.reload();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [sessionId]);

  return (
    <main className="min-h-[calc(100vh-4rem)] px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm md:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Finalizing your purchase
        </h1>
        <p className="mt-4 text-base text-muted-foreground md:text-lg">
          Stripe is still confirming payment. This page will refresh automatically in a few seconds.
        </p>
        <div className="mt-8">
          <Link href="/pricing" className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[52px] px-8`}>
            Back to pricing
          </Link>
        </div>
      </div>
    </main>
  );
}
