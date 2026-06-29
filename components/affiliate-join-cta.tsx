"use client";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/lib/button-variants";

const COMING_SOON_MESSAGE =
  "Affiliate signup opens once Stripe Connect is approved. Check back soon.";

type Props = {
  size?: "default" | "lg";
  className?: string;
};

export function AffiliateJoinCta({ size = "lg", className }: Props) {
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <button
        type="button"
        disabled
        title={COMING_SOON_MESSAGE}
        aria-disabled="true"
        className={cn(
          buttonVariants({ size }),
          "cursor-not-allowed opacity-60"
        )}
      >
        Join the affiliate program
      </button>
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Payout setup is temporarily paused while Stripe reviews our Connect application.
      </p>
    </div>
  );
}
