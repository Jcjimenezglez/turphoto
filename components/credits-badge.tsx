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
} from "@/components/ui/card";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { BuyMorePhotosForm } from "@/components/buy-more-photos-form";

type CreditsBadgeProps = {
  className?: string;
};

export function CreditsBadge({ className }: CreditsBadgeProps) {
  const { isLoaded, isSignedIn } = useUser();
  const [credits, setCredits] = useState<number | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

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
                description="Keep your account and history. Choose exactly how many additional edited photos you want."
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
