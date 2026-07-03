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

export function PricingCards() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanFromApi[]>([]);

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
              "flex h-full px-4"
            )}
          >
            <CardHeader className="pt-6 pb-4 px-0 flex-1">
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription className="border-b border-border pb-2 space-y-0">
                <span className="block text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="block text-sm text-muted-foreground mt-1">{plan.description}</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  {plan.credits} edited photos
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Background replacement
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Lighting enhancement
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  4K images
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Real-photo workflow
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
                  Listing-ready export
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
