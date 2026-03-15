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
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { CREDIT_TOP_UP_PLANS } from "@/lib/credit-packs";

type CreditPackWithPriceId = { key: string; credits: number; price: number; priceId: string };

type CreditsBadgeProps = {
  className?: string;
};

export function CreditsBadge({ className }: CreditsBadgeProps) {
  const { isLoaded, isSignedIn } = useUser();
  const [credits, setCredits] = useState<number | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [packsWithPriceIds, setPacksWithPriceIds] = useState<CreditPackWithPriceId[]>([]);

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

  useEffect(() => {
    if (!modalOpen) return;
    fetch("/api/pricing-config")
      .then((r) => r.json())
      .then((data: { creditPacks?: CreditPackWithPriceId[] }) => {
        setPacksWithPriceIds(data.creditPacks ?? []);
      })
      .catch(() => setPacksWithPriceIds([]));
  }, [modalOpen]);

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
        aria-label={`${credits} photos left. Add more.`}
      >
        {credits} photo{credits !== 1 ? "s" : ""} left
      </Button>
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add more photos</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 grid-cols-2 mt-4 items-stretch">
            {(packsWithPriceIds.length ? packsWithPriceIds : CREDIT_TOP_UP_PLANS.map((p) => ({ ...p, priceId: p.publicPriceId }))).map((pack) => (
              <div key={pack.key}>
                <Card className="flex h-full">
                  <CardHeader className="pb-2 flex-1">
                    <CardTitle className="text-base">{pack.credits} more photos</CardTitle>
                    <CardDescription className="border-b border-border pb-2 space-y-0">
                      <span className="block text-xl font-bold text-foreground">
                        ${pack.price}
                      </span>
                      <span className="block text-sm text-muted-foreground">one-time</span>
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="pt-2 mt-auto">
                    <Button
                      className="w-full"
                      variant="outline"
                      size="sm"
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
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
            <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="text-sm text-muted-foreground">One-time purchase, no subscription</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
