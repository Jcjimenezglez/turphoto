"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAffiliateModal } from "@/contexts/affiliate-modal-context";

const DISMISS_KEY = "shoturo-affiliate-banner-dismissed";

export function AffiliateProgramBanner() {
  const affiliateModal = useAffiliateModal();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(DISMISS_KEY) === "1") return;

    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/affiliates/me", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { eligible?: boolean };
        if (!cancelled && data.eligible) setVisible(true);
      } catch {
        // ignore
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="shrink-0 border-b border-primary/20 bg-primary/5 px-4 py-2.5 md:px-6">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="text-sm text-foreground">
          <span className="font-medium">Refer hosts or sellers</span>
          <span className="text-muted-foreground"> — earn 20% on their first plan.</span>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="default"
            className="h-8"
            onClick={() => affiliateModal?.openAffiliateModal()}
          >
            Get your link
          </Button>
          <button
            type="button"
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Dismiss affiliate banner"
            onClick={() => {
              window.localStorage.setItem(DISMISS_KEY, "1");
              setVisible(false);
            }}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
