"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { trackPurchase } from "@/lib/datadog-product";

export function CheckoutSuccessClient({
  sessionId,
  affiliateOpen = false,
}: {
  sessionId: string;
  affiliateOpen?: boolean;
}) {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    trackPurchase({ sessionId });
  }, [sessionId]);

  return (
    <main className="min-h-[calc(100vh-4rem)] px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm md:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Congratulations
        </h1>
        <p className="mt-4 text-base text-muted-foreground md:text-lg">
          {affiliateOpen
            ? "Your payment was successful. Your affiliate link is ready — grab it and start sharing."
            : "Your payment was successful and your account is ready. Tap below to start editing your photos."}
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          {affiliateOpen ? (
            <Link
              href="/home?affiliate=open"
              className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-8`}
            >
              Get your affiliate link
            </Link>
          ) : (
            <Link href="/home" className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-8`}>
              Start Shoturo
            </Link>
          )}
          {!affiliateOpen ? null : (
            <Link
              href="/home"
              className={`${buttonVariants({ size: "lg", variant: "outline" })} min-h-[52px] px-8`}
            >
              Start editing photos
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
