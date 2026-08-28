"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fetchToolMe, hydrateToolMe, type ToolMeUser } from "@/lib/tool-me-client";

const BuyMorePhotosDialog = dynamic(
  () =>
    import("@/components/buy-more-photos-dialog").then((mod) => ({
      default: mod.BuyMorePhotosDialog,
    })),
  { ssr: false }
);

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
      {modalOpen ? <BuyMorePhotosDialog open={modalOpen} onOpenChange={setModalOpen} /> : null}
    </>
  );
}
