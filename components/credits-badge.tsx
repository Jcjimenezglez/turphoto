"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { fetchToolMe, seedToolMeFromUser, type ToolMeUser } from "@/lib/tool-me-client";

const BuyMorePhotosDialog = dynamic(
  () =>
    import("@/components/buy-more-photos-dialog").then((mod) => ({
      default: mod.BuyMorePhotosDialog,
    })),
  { ssr: false }
);

type CreditsBadgeProps = {
  className?: string;
  compact?: boolean;
  initialUser?: ToolMeUser | null;
};

export function CreditsBadge({ className, compact = false, initialUser }: CreditsBadgeProps) {
  const { isLoaded, isSignedIn } = useUser();
  const [credits, setCredits] = useState<number | null>(
    typeof initialUser?.credits === "number" ? initialUser.credits : null
  );
  const [hasAccess, setHasAccess] = useState(Boolean(initialUser?.hasAccess));
  const [modalOpen, setModalOpen] = useState(false);
  const hasLoadedMeRef = useRef(typeof initialUser?.credits === "number");
  const skipInitialFetchRef = useRef(typeof initialUser?.credits === "number");

  seedToolMeFromUser(initialUser);

  useEffect(() => {
    seedToolMeFromUser(initialUser);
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

  if (credits === null || !hasAccess) return null;
  if (isLoaded && !isSignedIn) return null;

  return (
    <>
      <Tooltip label="Buy more photos">
      <Button
        variant="outline"
        size="sm"
        data-compact={compact ? "true" : undefined}
        className={cn(
          "h-6 shrink-0 rounded-md border-border bg-background px-1.5 text-xs font-medium tabular-nums text-foreground shadow-none hover:bg-muted",
          className
        )}
        onClick={() => setModalOpen(true)}
        aria-label={`${credits} photos left. Add more.`}
      >
        {credits}
      </Button>
      </Tooltip>
      {modalOpen ? <BuyMorePhotosDialog open={modalOpen} onOpenChange={setModalOpen} /> : null}
    </>
  );
}
