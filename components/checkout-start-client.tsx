"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { trackBeginCheckout } from "@/lib/datadog-product";

type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

export function CheckoutStartClient({
  priceId,
  customCredits,
  affiliateIntent = false,
}: {
  priceId: string;
  customCredits?: number;
  affiliateIntent?: boolean;
}) {
  const router = useRouter();
  const startedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const startCheckout = async () => {
      try {
        const analyticsWindow = window as AnalyticsWindow;
        trackBeginCheckout({ priceId });
        analyticsWindow.gtag?.("event", "begin_checkout", {
          currency: "USD",
          items: [
            {
              item_name: priceId ? "Shoturo photo credit package" : "Shoturo custom photo credits",
              item_category: "photo_credits",
              quantity: 1,
            },
          ],
        });
        const res = await fetch("/api/stripe/create-checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(priceId ? { priceId } : {}),
            ...(typeof customCredits === "number" ? { customCredits } : {}),
            ...(affiliateIntent ? { affiliateIntent: true } : {}),
          }),
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.error || "We couldn't start checkout.");
        }
        window.location.href = data.url;
      } catch (checkoutError) {
        setError(
          checkoutError instanceof Error
            ? checkoutError.message
            : "We couldn't start checkout."
        );
      }
    };

    void startCheckout();
  }, [affiliateIntent, customCredits, priceId]);

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-foreground">Opening secure checkout</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We&apos;re preparing your package with your Shoturo account already attached.
        </p>
        {error ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => router.push("/pricing")}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Back to pricing
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
