"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

type PlanFromApi = {
  key: string;
  name: string;
  description: string;
  price: number;
  credits: number;
  featured: boolean;
  priceId: string;
};

type PricingCardsProps = {
  /** Homepage styling only — default keeps /pricing unchanged. */
  variant?: "default" | "home";
};

const HOME_PLAN_BENEFITS = [
  "edited photos",
  "Background + lighting",
  "4K export, no watermark",
  "Listing-ready download",
] as const;

export function PricingCards({ variant = "default" }: PricingCardsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanFromApi[]>([]);
  const isHome = variant === "home";

  useEffect(() => {
    fetch("/api/pricing-config")
      .then((r) => r.json())
      .then((data: { plans?: PlanFromApi[] }) => {
        setPlans(data.plans ?? []);
      })
      .catch(() => {
        setPlans([]);
      });
  }, []);

  async function handlePurchase(priceId: string) {
    if (!priceId?.trim()) return;
    setLoading(priceId);
    try {
      const params = new URLSearchParams({ price_id: priceId });
      const affiliateFlow =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("affiliate") === "1";
      if (affiliateFlow) params.set("affiliate", "1");
      router.push(`/checkout/start?${params.toString()}`);
    } catch {
      setLoading(null);
    }
  }

  const plansAvailable = plans.length > 0;

  if (!plansAvailable) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Loading packages...</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid w-full items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4",
        isHome ? "lg:gap-5" : "lg:gap-8"
      )}
    >
      {plans.map((plan) => (
        <div key={plan.key} className="relative">
          {plan.featured && (
            <span
              className={cn(
                "absolute left-1/2 z-10 -translate-x-1/2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground",
                isHome
                  ? "-top-3 border-black/10 shadow-sm"
                  : "-top-3 border-foreground"
              )}
            >
              Most popular
            </span>
          )}
          <Card
            className={cn(
              "flex h-full px-4",
              isHome
                ? cn(
                    "rounded-2xl border-black/[0.08] shadow-none ring-0",
                    plan.featured && "border-foreground/25 bg-[#F6F5F2]/20"
                  )
                : plan.featured
                  ? "border-foreground ring-1 ring-foreground/15"
                  : ""
            )}
          >
            <CardHeader className="flex-1 px-0 pb-4 pt-6">
              <CardTitle className={cn(isHome && "text-lg font-medium")}>{plan.name}</CardTitle>
              <CardDescription className="space-y-0 border-b border-black/[0.06] pb-2">
                <span className="block text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{plan.description}</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                {isHome ? (
                  <>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-foreground" />
                      {plan.credits} {HOME_PLAN_BENEFITS[0]}
                    </li>
                    {HOME_PLAN_BENEFITS.slice(1).map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-foreground" />
                        {benefit}
                      </li>
                    ))}
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      {plan.credits} edited photos
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      Background replacement
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      Lighting enhancement
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      4K images
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      Real-photo workflow
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      No watermark
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      Email support
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      Listing-ready export
                    </li>
                  </>
                )}
              </ul>
            </CardHeader>
            <CardFooter className="mt-auto px-0 pb-6">
              <Button
                className={cn("w-full min-h-[44px]", isHome && "rounded-full")}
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
                  `Buy ${plan.name} package`
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      ))}
    </div>
  );
}
