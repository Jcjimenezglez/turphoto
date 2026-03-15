"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/lib/button-variants";

type PlanFromApi = {
  key: string;
  name: string;
  description: string;
  price: number;
  credits: number;
  featured: boolean;
  priceId: string;
};

type CreditPackFromApi = {
  key: string;
  credits: number;
  price: number;
  priceId: string;
};

export function PricingCards() {
  const { isLoaded, isSignedIn } = useUser();
  const [loading, setLoading] = useState<string | null>(null);
  const [hasToolAccess, setHasToolAccess] = useState(false);
  const [plans, setPlans] = useState<PlanFromApi[]>([]);
  const [creditPacks, setCreditPacks] = useState<CreditPackFromApi[]>([]);

  useEffect(() => {
    fetch("/api/pricing-config")
      .then((r) => r.json())
      .then((data: { plans?: PlanFromApi[]; creditPacks?: CreditPackFromApi[] }) => {
        setPlans(data.plans ?? []);
        setCreditPacks(data.creditPacks ?? []);
      })
      .catch(() => {
        setPlans([]);
        setCreditPacks([]);
      });
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setHasToolAccess(false);
      return;
    }
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { user?: { hasAccess?: boolean } | null }) => {
        if (!cancelled) setHasToolAccess(Boolean(data.user?.hasAccess));
      })
      .catch(() => {
        if (!cancelled) setHasToolAccess(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  async function handlePurchase(priceId: string) {
    if (!priceId?.trim()) return;
    setLoading(priceId);
    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else throw new Error(data.error || "Something went wrong");
    } catch {
      setLoading(null);
    }
  }

  const plansAvailable = plans.length > 0;
  const creditPacksAvailable = creditPacks.length > 0;

  // Users with access: show credit packs + Go to Home
  if (isLoaded && isSignedIn && hasToolAccess) {
    return (
      <div className="space-y-12">
        <div className="flex flex-col items-center gap-6">
          <h2 className="text-xl font-semibold text-foreground">Add more photos</h2>
          <p className="text-sm text-muted-foreground">
            Keep your account and history. Buy more photos anytime when you need a new batch of edits.
          </p>
          <Link
            href="/home"
            className={cn(buttonVariants({ size: "lg" }), "min-h-[44px] px-8")}
          >
            Go to Home
          </Link>
        </div>
        {creditPacksAvailable && (
          <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {creditPacks.map((pack) => (
              <Card key={pack.key} className="flex h-full px-2">
                <CardHeader className="pt-6 pb-4 px-0 flex-1">
                  <CardTitle>{pack.credits} more photos</CardTitle>
                  <CardDescription className="border-b border-border pb-2 space-y-0">
                    <span className="block text-2xl font-bold text-foreground">${pack.price}</span>
                    <span className="block text-sm text-muted-foreground">one-time</span>
                    <span className="block text-sm text-muted-foreground mt-1">
                      Add more edits without creating a new account.
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardFooter className="px-0 pb-6 mt-auto">
                  <Button
                    className="w-full min-h-[44px]"
                    variant="outline"
                    disabled={!!loading || !pack.priceId?.trim()}
                    onClick={() => void handlePurchase(pack.priceId)}
                  >
                    {loading === pack.priceId ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      `Add ${pack.credits} photos`
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
        {!creditPacksAvailable && (
          <p className="text-center text-sm text-muted-foreground">
            Add-on photo packages can be purchased from the app.
          </p>
        )}
      </div>
    );
  }

  // Users without access: show plans
  if (!plansAvailable) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Loading photo packages...</p>
      </div>
    );
  }

  return (
    <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8 items-stretch">
      {plans.map((plan) => (
        <div key={plan.key} className="relative">
          {plan.featured && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 text-xs font-medium text-primary bg-background px-3 py-1 rounded-full border border-primary ring-1 ring-primary/20">
              Most popular
            </span>
          )}
          <Card
            className={cn(
              plan.featured ? "border-primary ring-2 ring-primary/20" : "",
              "flex h-full px-2"
            )}
          >
            <CardHeader className="pt-6 pb-4 px-0 flex-1">
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription className="border-b border-border pb-2 space-y-0">
                <span className="block text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="block text-sm text-muted-foreground">one-time</span>
                <span className="block text-sm text-muted-foreground mt-1">{plan.description}</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  {plan.credits} edited photos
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
            <CardFooter className="px-0 pb-6 mt-auto">
              <Button
                className="w-full min-h-[44px]"
                variant={plan.featured ? "default" : "outline"}
                disabled={!!loading || !plan.priceId?.trim()}
                onClick={() => {
                  if (plan.priceId?.trim()) {
                    void handlePurchase(plan.priceId);
                  }
                }}
              >
                {loading === plan.priceId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  `Choose ${plan.name}`
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      ))}
    </div>
  );
}
