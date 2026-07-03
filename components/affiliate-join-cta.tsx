"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/lib/button-variants";
import { useAffiliateModal } from "@/contexts/affiliate-modal-context";

type Props = {
  size?: "default" | "lg";
  className?: string;
};

export function AffiliateJoinCta({ size = "lg", className }: Props) {
  const router = useRouter();
  const affiliateModal = useAffiliateModal();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/affiliates/me", { cache: "no-store" });

      if (res.status === 401) {
        const redirectUrl = encodeURIComponent("/affiliates");
        window.location.href = `/sign-in?redirect_url=${redirectUrl}`;
        return;
      }

      if (!res.ok) {
        throw new Error("Could not load affiliate status");
      }

      const data = (await res.json()) as { eligible?: boolean };
      if (data.eligible) {
        affiliateModal?.openAffiliateModal();
        return;
      }

      router.push("/pricing?affiliate=1");
    } catch {
      router.push("/pricing?affiliate=1");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={loading}
        className={cn(buttonVariants({ size }), "inline-flex items-center gap-2", loading && "opacity-80")}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            <span>Loading…</span>
          </>
        ) : (
          "Join the affiliate program"
        )}
      </button>
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Buy any plan to unlock your link. Already a customer? Click to open your affiliate dashboard.
      </p>
    </div>
  );
}
