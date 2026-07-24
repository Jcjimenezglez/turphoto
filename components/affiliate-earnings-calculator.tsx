"use client";

import { useMemo, useState } from "react";
import { AFFILIATE_CALCULATOR_PLANS } from "@/lib/affiliate-program-content";
import type { BillingPlanKey } from "@/lib/billing";

export function AffiliateEarningsCalculator() {
  const defaultPlan =
    AFFILIATE_CALCULATOR_PLANS.find((plan) => plan.key === "semiPro") ??
    AFFILIATE_CALCULATOR_PLANS[0];
  const [planKey, setPlanKey] = useState<BillingPlanKey>(defaultPlan.key);
  const [referrals, setReferrals] = useState(25);

  const selectedPlan =
    AFFILIATE_CALCULATOR_PLANS.find((plan) => plan.key === planKey) ?? defaultPlan;

  const totalEarnings = useMemo(
    () => selectedPlan.commission * referrals,
    [referrals, selectedPlan.commission]
  );

  const formattedTotal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(totalEarnings);

  const formattedCommission = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(selectedPlan.commission);

  return (
    <div className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-10">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <div>
            <label
              htmlFor="affiliate-plan"
              className="text-sm font-medium text-muted-foreground"
            >
              Referred plan purchase
            </label>
            <select
              id="affiliate-plan"
              value={planKey}
              onChange={(event) => setPlanKey(event.target.value as BillingPlanKey)}
              className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {AFFILIATE_CALCULATOR_PLANS.map((plan) => (
                <option key={plan.key} value={plan.key}>
                  {plan.name} — ${plan.price.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl bg-muted/40 p-4 text-sm">
            <div>
              <p className="text-muted-foreground">Your commission rate</p>
              <p className="mt-1 text-lg font-semibold text-foreground">20%</p>
            </div>
            <div>
              <p className="text-muted-foreground">Per referral</p>
              <p className="mt-1 text-lg font-semibold text-foreground">{formattedCommission}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="affiliate-referrals" className="text-sm font-medium text-foreground">
                Number of referrals
              </label>
              <span className="text-sm font-semibold tabular-nums text-foreground">{referrals}</span>
            </div>
            <input
              id="affiliate-referrals"
              type="range"
              min={1}
              max={100}
              value={referrals}
              onChange={(event) => setReferrals(Number(event.target.value))}
              className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
            />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>1</span>
              <span>100</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-[#F6F5F2] p-8 text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            Estimated earnings
          </p>
          <p className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            {formattedTotal}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {referrals} referral{referrals === 1 ? "" : "s"} × {formattedCommission} commission
            <br />
            (first plan purchase each)
          </p>
        </div>
      </div>
    </div>
  );
}
