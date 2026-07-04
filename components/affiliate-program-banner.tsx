"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAffiliateModal } from "@/contexts/affiliate-modal-context";

export function AffiliateProgramBanner() {
  const affiliateModal = useAffiliateModal();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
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
    <div className="shrink-0 w-full border-b border-primary/20 bg-primary/5 px-4 py-2.5 md:px-6">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="text-sm text-foreground">
          <span className="font-medium">Refer hosts or sellers</span>
          <span className="text-muted-foreground"> — earn 20% on their first plan.</span>
        </p>
        <Button
          type="button"
          size="sm"
          variant="default"
          className="h-8 shrink-0"
          onClick={() => affiliateModal?.openAffiliateModal()}
        >
          Get your link
        </Button>
      </div>
    </div>
  );
}
