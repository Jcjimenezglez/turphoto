"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MAX_CUSTOM_CREDITS,
  MIN_CUSTOM_CREDITS,
  CUSTOM_CREDIT_PRICE_PER_PHOTO_CENTS,
  getCustomCreditsAmount,
  isValidCustomCredits,
} from "@/lib/credit-packs";

type BuyMorePhotosFormProps = {
  title?: string;
  description?: string;
  buttonLabel?: string;
  compact?: boolean;
};

export function BuyMorePhotosForm({
  title = "Buy more photos",
  description = "Choose exactly how many additional edited photos you want to buy.",
  buttonLabel = "Buy more photos",
  compact = false,
}: BuyMorePhotosFormProps) {
  const [quantity, setQuantity] = useState("25");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedQuantity = useMemo(() => {
    const value = Number.parseInt(quantity, 10);
    return Number.isNaN(value) ? null : value;
  }, [quantity]);

  const totalPrice = parsedQuantity !== null ? getCustomCreditsAmount(parsedQuantity) : 0;

  async function handleCheckout() {
    if (parsedQuantity === null || !isValidCustomCredits(parsedQuantity)) {
      setError(`Enter a number between ${MIN_CUSTOM_CREDITS} and ${MAX_CUSTOM_CREDITS} photos.`);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customCredits: parsedQuantity }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      throw new Error(data.error || "Something went wrong");
    } catch (checkoutError) {
      setLoading(false);
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "We couldn't start checkout. Please try again."
      );
    }
  }

  const isValid = parsedQuantity !== null && isValidCustomCredits(parsedQuantity);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className={compact ? "text-lg font-semibold text-foreground" : "text-xl font-semibold text-foreground"}>
          {title}
        </h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex-1 min-w-0">
            <label htmlFor="custom-photo-quantity" className="text-sm font-medium text-foreground">
              Number of photos
            </label>
            <Input
              id="custom-photo-quantity"
              type="number"
              min={MIN_CUSTOM_CREDITS}
              max={MAX_CUSTOM_CREDITS}
              step={1}
              inputMode="numeric"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder={`${MIN_CUSTOM_CREDITS}`}
              className="mt-1.5 h-11"
              aria-invalid={error ? "true" : "false"}
            />
          </div>
          {isValid && (
            <div className="text-lg font-semibold text-foreground sm:self-end sm:pb-1">
              ${totalPrice.toFixed(2)}
            </div>
          )}
        </div>

        <Button
          className="w-full min-h-[44px]"
          onClick={() => void handleCheckout()}
          disabled={loading}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : buttonLabel}
        </Button>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
