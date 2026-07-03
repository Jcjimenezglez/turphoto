"use client";

import { useSearchParams } from "next/navigation";

export function PricingAffiliateBanner() {
  const searchParams = useSearchParams();
  if (searchParams.get("affiliate") !== "1") return null;

  return (
    <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-center text-sm text-foreground">
      <strong className="font-semibold">Affiliate program:</strong> buy any plan below to unlock your
      personal referral link and earn 20% on each friend&apos;s first purchase.
    </div>
  );
}
