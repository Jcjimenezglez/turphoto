"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  FREE_TRIAL_CREDITS,
  PRICING_PAGE_BENEFITS,
  PRICING_PLAN_COLUMNS,
} from "@/lib/pricing-page-content";
import { buttonVariants } from "@/lib/button-variants";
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
  /** @deprecated Kept for callers; all pages use the same marketing design. */
  variant?: "default" | "home" | "marketing";
  /** Show the free-trial card before paid plans (pricing page). */
  showFreeTier?: boolean;
};

export function PricingCards({
  variant = "default",
  showFreeTier = false,
}: PricingCardsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanFromApi[]>([]);
  const isMarketing = variant === "marketing" || showFreeTier;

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

  const paidColumns = PRICING_PLAN_COLUMNS.filter((column) => !column.isFree);

  return (
    <div
      className={cn(
        "grid w-full items-stretch gap-5",
        isMarketing
          ? "md:grid-cols-2 xl:grid-cols-5"
          : "md:grid-cols-2 lg:grid-cols-4 lg:gap-5"
      )}
    >
      {isMarketing ? (
        <div className="relative">
          <Card className="flex h-full rounded-2xl border border-black/[0.1] bg-background px-5 shadow-none ring-0">
            <CardHeader className="flex-1 px-0 pb-4 pt-6">
              <CardTitle className="text-lg font-medium">Free trial</CardTitle>
              <CardDescription className="space-y-0 border-b border-black/[0.06] pb-4">
                <span className="block text-3xl font-semibold tracking-tight text-foreground">
                  $0
                </span>
                <span className="mt-2 block text-sm text-muted-foreground">
                  Try the editor on a real car upload—no card required.
                </span>
              </CardDescription>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-foreground" aria-hidden />
                  {FREE_TRIAL_CREDITS} free photo on signup
                </li>
                {PRICING_PAGE_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-foreground" aria-hidden />
                    {benefit}
                  </li>
                ))}
              </ul>
            </CardHeader>
            <CardFooter className="mt-auto px-0 pb-6">
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full min-h-[44px] rounded-full"
                )}
              >
                Get started
              </Link>
            </CardFooter>
          </Card>
        </div>
      ) : null}

      {plans.map((plan) => {
        const column = paidColumns.find((entry) => entry.key === plan.key);
        return (
          <div key={plan.key} className="relative">
            {plan.featured ? (
              <span className="absolute left-1/2 z-10 -top-3 -translate-x-1/2 rounded-full border border-black/15 bg-background px-3 py-1 text-xs font-medium text-foreground shadow-sm">
                Most popular
              </span>
            ) : null}
            <Card
              className={cn(
                "flex h-full rounded-2xl border bg-background px-5 shadow-none ring-0",
                plan.featured
                  ? "border-foreground/35 ring-1 ring-foreground/20"
                  : "border-black/[0.1]",
                isMarketing &&
                  plan.key === "largeFleet" &&
                  "border-foreground bg-foreground text-background"
              )}
            >
              <CardHeader className="flex-1 px-0 pb-4 pt-6">
                <CardTitle
                  className={cn(
                    "text-lg font-medium",
                    isMarketing && plan.key === "largeFleet" && "text-background"
                  )}
                >
                  {plan.name}
                </CardTitle>
                <CardDescription
                  className={cn(
                    "space-y-0 border-b pb-4",
                    isMarketing && plan.key === "largeFleet"
                      ? "border-white/15"
                      : "border-black/[0.06]"
                  )}
                >
                  <span
                    className={cn(
                      "block text-3xl font-semibold tracking-tight",
                      isMarketing && plan.key === "largeFleet"
                        ? "text-background"
                        : "text-foreground"
                    )}
                  >
                    ${plan.price}
                  </span>
                  <span
                    className={cn(
                      "mt-2 block text-sm",
                      isMarketing && plan.key === "largeFleet"
                        ? "text-background/75"
                        : "text-muted-foreground"
                    )}
                  >
                    {isMarketing && column?.perEditLabel
                      ? `${column.perEditLabel} per finished edit`
                      : plan.description}
                  </span>
                </CardDescription>
                <ul
                  className={cn(
                    "mt-4 space-y-2.5 text-sm",
                    isMarketing && plan.key === "largeFleet"
                      ? "text-background/80"
                      : "text-muted-foreground"
                  )}
                >
                  <li className="flex items-center gap-2">
                    <Check
                      className={cn(
                        "size-4 shrink-0",
                        isMarketing && plan.key === "largeFleet"
                          ? "text-background"
                          : "text-foreground"
                      )}
                      aria-hidden
                    />
                    {plan.credits} edited photos
                  </li>
                  {PRICING_PAGE_BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-center gap-2">
                      <Check
                        className={cn(
                          "size-4 shrink-0",
                          isMarketing && plan.key === "largeFleet"
                            ? "text-background"
                            : "text-foreground"
                        )}
                        aria-hidden
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardHeader>
              <CardFooter className="mt-auto px-0 pb-6">
                <Button
                  className={cn(
                    "w-full min-h-[44px] rounded-full",
                    isMarketing &&
                      plan.key === "largeFleet" &&
                      "bg-lime-300 text-foreground hover:bg-lime-200"
                  )}
                  variant={
                    plan.featured
                      ? "default"
                      : isMarketing && plan.key === "largeFleet"
                        ? "default"
                        : "outline"
                  }
                  disabled={!!loading || !plan.priceId?.trim()}
                  onClick={() => {
                    if (plan.priceId?.trim()) {
                      void handlePurchase(plan.priceId);
                    }
                  }}
                >
                  {loading === plan.priceId ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : plan.featured ? (
                    "Get started"
                  ) : (
                    `Buy ${plan.name} package`
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        );
      })}
    </div>
  );
}
