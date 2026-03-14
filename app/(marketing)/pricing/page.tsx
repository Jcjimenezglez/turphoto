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
import { BILLING_PLANS } from "@/lib/billing";

export default function PricingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [loading, setLoading] = useState<string | null>(null);
  const [hasToolAccess, setHasToolAccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      router.replace("/create?success=true");
    }
  }, [hasToolAccess, router]);

  async function handleSubscribe(priceId: string) {
    setLoading(priceId);
    setError(null);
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
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
      setLoading(null);
    }
  }

  return (
    <div className="container px-4 py-12 md:py-16 md:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Simple pricing. No surprises.
        </h1>
        <p className="mt-2 text-muted-foreground">
          Photographers charge $150–300/session. Get pro-quality photos from $39/mo.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2 text-sm">
          <Shield className="h-4 w-4 text-emerald-500" />
          <span>30-day money-back guarantee · Cancel anytime</span>
        </div>
      </div>

      {error && (
        <div className="mx-auto mt-6 max-w-2xl rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-3">
        {BILLING_PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={plan.featured ? "border-primary ring-2 ring-primary/20" : ""}
          >
            <CardHeader>
              {plan.featured && (
                <span className="text-xs font-medium text-primary">Most popular</span>
              )}
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>
                <span className="text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="text-muted-foreground">/mo</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  {plan.photos} images / month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  7 professional backgrounds
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Turo-ready export
                </li>
              </ul>
            </CardHeader>
            <CardFooter>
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
                    router.push("/create");
                    return;
                  }
                  void handleSubscribe(plan.publicPriceId);
                }}
              >
                {!isSignedIn ? (
                  "Get started"
                ) : hasToolAccess ? (
                  "Go to tool"
                ) : loading === plan.publicPriceId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Subscribe"
                )}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        One extra booking per year pays for your subscription. Better photos drive more rentals and higher daily rates.
      </p>
    </div>
  );
}
