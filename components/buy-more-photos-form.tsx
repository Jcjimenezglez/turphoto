"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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

type BuyMorePhotosFormProps = {
  title?: string;
  description?: string;
  buttonLabel?: string;
  compact?: boolean;
};

/**
 * Top-ups use the same price/credit tiers as marketing plans
 * (e.g. $29.99 → 35 photos). No cheaper custom per-photo rate.
 */
export function BuyMorePhotosForm({
  title = "Buy more photos",
  description = "Same packages as pricing — pick a plan to add photos to your account.",
  compact = false,
}: BuyMorePhotosFormProps) {
  const router = useRouter();
  const [plans, setPlans] = useState<PlanFromApi[]>([]);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/pricing-config")
      .then((r) => r.json())
      .then((data: { plans?: PlanFromApi[] }) => {
        if (!cancelled) setPlans(data.plans ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          setPlans([]);
          setError("Could not load packages. Please try again.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handlePurchase(priceId: string) {
    if (!priceId?.trim()) return;
    setError(null);
    setLoading(priceId);
    router.push(`/checkout/start?price_id=${encodeURIComponent(priceId)}`);
  }

  if (plans.length === 0 && !error) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading packages…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3
          className={
            compact
              ? "text-lg font-semibold text-foreground"
              : "text-xl font-semibold text-foreground"
          }
        >
          {title}
        </h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <ul className="space-y-2">
        {plans.map((plan) => (
          <li key={plan.key}>
            <button
              type="button"
              disabled={!!loading || !plan.priceId?.trim()}
              onClick={() => handlePurchase(plan.priceId)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 text-left transition-colors",
                plan.featured
                  ? "border-foreground/30 bg-muted/40"
                  : "border-border hover:bg-muted/30",
                loading && loading !== plan.priceId && "opacity-60"
              )}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {plan.name}
                  {plan.featured ? (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">Popular</span>
                  ) : null}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {plan.credits} edited photos
                </p>
              </div>
              <div className="shrink-0 text-right">
                {loading === plan.priceId ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <span className="text-sm font-semibold text-foreground">${plan.price}</span>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
