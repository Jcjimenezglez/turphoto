"use client";

import { useEffect, useRef, useState } from "react";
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
} from "@/components/ui/card";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { BuyMorePhotosForm } from "@/components/buy-more-photos-form";
import { fetchToolMe, hydrateToolMe, type ToolMeUser } from "@/lib/tool-me-client";

type CreditsBadgeProps = {
  className?: string;
  initialUser?: ToolMeUser | null;
};

export function CreditsBadge({ className, initialUser }: CreditsBadgeProps) {
  const { isLoaded, isSignedIn } = useUser();
  const [credits, setCredits] = useState<number | null>(
    typeof initialUser?.credits === "number" ? initialUser.credits : null
  );
  const [hasAccess, setHasAccess] = useState(Boolean(initialUser?.hasAccess));
  const [modalOpen, setModalOpen] = useState(false);
  const hasLoadedMeRef = useRef(typeof initialUser?.credits === "number");
  const skipInitialFetchRef = useRef(typeof initialUser?.credits === "number");

  useEffect(() => {
    if (typeof initialUser?.credits !== "number") return;
    hydrateToolMe({
      user: {
        credits: initialUser.credits,
        hasAccess: initialUser.hasAccess,
        hasPaidEntitlement: initialUser.hasPaidEntitlement,
      },
    });
  }, [initialUser]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    if (modalOpen) return;
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      hasLoadedMeRef.current = true;
      return;
    }
    let cancelled = false;
    fetchToolMe({ force: hasLoadedMeRef.current })
      .then((data) => {
        if (cancelled) return;
        hasLoadedMeRef.current = true;
        setCredits(data.user?.credits ?? null);
        setHasAccess(Boolean(data.user?.hasAccess));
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
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Buy more photos</DialogTitle>
          </DialogHeader>
          <Card className="mt-4">
            <CardContent className="pt-6">
              <BuyMorePhotosForm
                title="Buy more photos"
                description="Same packages as pricing — $29.99 gets 35 photos, just like Casual host."
                compact
              />
            </CardContent>
          </Card>
          <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
            <Shield className="h-4 w-4 shrink-0 text-emerald-500" />
            <span className="text-sm text-muted-foreground">Credits apply to finished edits</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
