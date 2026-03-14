"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type CreditsBadgeProps = {
  className?: string;
};

export function CreditsBadge({ className }: CreditsBadgeProps) {
  const { isLoaded, isSignedIn } = useUser();
  const [credits, setCredits] = useState<number | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { user?: { credits?: number; hasAccess?: boolean } | null }) => {
        if (!cancelled) {
          setCredits(data.user?.credits ?? null);
          setHasAccess(Boolean(data.user?.hasAccess));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCredits(null);
          setHasAccess(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, modalOpen]);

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

  if (!isLoaded || !isSignedIn || credits === null) return null;
  if (!hasAccess) return null;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={cn("shrink-0 font-medium", className)}
        onClick={() => setModalOpen(true)}
        aria-label={`${credits} images remaining. Buy more.`}
      >
        {credits} image{credits !== 1 ? "s" : ""}
      </Button>
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Buy more image credits</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-4 items-stretch">
            {BILLING_PLANS.map((plan) => (
              <div key={plan.key} className="relative">
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 text-xs font-medium text-primary bg-background px-3 py-1 rounded-full border border-primary ring-1 ring-primary/20">
                    Most popular
                  </span>
                )}
                <Card
                  className={cn(
                    plan.featured ? "border-primary ring-2 ring-primary/20" : "",
                    "flex h-full"
                  )}
                >
                <CardHeader className="pb-2 flex-1">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  <CardDescription>
                    <span className="text-xl font-bold text-foreground">
                      ${plan.price}
                    </span>
                    <span className="text-muted-foreground"> one-time</span>
                  </CardDescription>
                  <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      {plan.credits} image credits
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      33 location backgrounds
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      4 climates
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      4K images
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      Vehicle preservation
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      No watermark
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      Email support
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      Turo-ready export
                    </li>
                  </ul>
                </CardHeader>
                <CardFooter className="pt-2 mt-auto">
                  <Button
                    className="w-full"
                    variant={plan.featured ? "default" : "outline"}
                    size="sm"
                    disabled={!!loading || !plan.publicPriceId}
                    onClick={() => void handlePurchase(plan.publicPriceId)}
                  >
                    {loading === plan.publicPriceId ? (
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
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
            <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="text-sm text-muted-foreground">
              30-day money-back guarantee · One-time purchase
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
