"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

export function CheckoutSuccessClient({ sessionId }: { sessionId: string }) {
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
          Your package is ready. Start improving your photos in Shoturo.
        </p>
        <div className="mt-8 space-y-4">
          <p className="text-sm text-muted-foreground">
            Your payment was successful and your account is ready. Tap below to start editing your photos.
          </p>
          <Link href="/home" className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-8`}>
            Go to Home
          </Link>
          {sessionId ? (
            <p className="text-xs text-muted-foreground">
              Purchase reference: <span className="font-mono">{sessionId}</span>
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
