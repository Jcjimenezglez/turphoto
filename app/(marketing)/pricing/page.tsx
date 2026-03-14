"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, Loader2, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { BILLING_PLANS } from "@/lib/billing";

export default function PricingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [loading, setLoading] = useState<string | null>(null);
  const [hasToolAccess, setHasToolAccess] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setHasToolAccess(false);
      return;
    }

    let cancelled = false;
    const loadAccess = async () => {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        const data = (await res.json()) as { user?: { hasAccess?: boolean } | null };
        if (!cancelled) {
          setHasToolAccess(Boolean(data.user?.hasAccess));
        }
      } catch {
        if (!cancelled) setHasToolAccess(false);
      }
    };

    void loadAccess();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true" && hasToolAccess) {
      router.replace("/home?success=true");
    }
  }, [hasToolAccess, router]);

  async function handlePurchase(priceId: string) {
    setLoading(priceId);
    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Something went wrong");
      }
    } catch {
      setLoading(null);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col justify-center px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl">
          Simple pricing. No surprises.
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg lg:text-xl">
          Photographers charge $150–300/session. Get pro-quality photos from $29.99.
        </p>
        <div className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-5 py-3 text-sm md:text-base">
          <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>30-day money-back guarantee · One-time purchase. No recurring charges.</span>
        </div>
      </div>

      <div className="mx-auto mt-14 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8 items-stretch">
        {BILLING_PLANS.map((plan) => (
          <div key={plan.name} className="relative">
            {plan.featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 text-xs font-medium text-primary bg-background px-3 py-1 rounded-full border border-primary ring-1 ring-primary/20">
                Most popular
              </span>
            )}
            <Card
              className={cn(
                plan.featured ? "border-primary ring-2 ring-primary/20" : "",
                "lg:p-1 flex h-full"
              )}
            >
            <CardHeader className="lg:pt-8 lg:px-8 flex-1">
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>
                <span className="text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="text-muted-foreground"> one-time</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  {plan.credits} image credits
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  33 location backgrounds
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  4 climates
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  4K images
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Vehicle preservation
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  No watermark
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Email support
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Turo-ready export
                </li>
              </ul>
            </CardHeader>
            <CardFooter className="lg:px-8 lg:pb-8 mt-auto">
              <Button
                className="w-full min-h-[44px]"
                variant={plan.featured ? "default" : "outline"}
                disabled={!!loading || (isSignedIn && !plan.publicPriceId)}
                onClick={() => {
                  if (!isSignedIn) {
                    router.push("/sign-up");
                    return;
                  }
                  if (hasToolAccess) {
                    router.push("/");
                    return;
                  }
                  void handlePurchase(plan.publicPriceId);
                }}
              >
                {!isSignedIn ? (
                  "Get started"
                ) : hasToolAccess ? (
                  "Go to homepage"
                ) : loading === plan.publicPriceId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  `Get ${plan.credits} credits`
                )}
              </Button>
            </CardFooter>
          </Card>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        One extra booking per year pays for your package. Better photos drive more rentals and higher daily rates.
      </p>
    </div>
  );
}
