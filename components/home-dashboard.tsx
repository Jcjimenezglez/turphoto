"use client";

import { HomeExamplesShowcase } from "@/components/home-examples-showcase";

type HomeDashboardProps = {
  exhaustedFreeTrial?: boolean;
};

/** Home showcases examples only — recent edits live on /history. */
export function HomeDashboard({ exhaustedFreeTrial }: HomeDashboardProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8">
        {exhaustedFreeTrial ? (
          <p className="mb-5 rounded-xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            You&apos;ve used your free photo. Add credits to keep editing listings.
          </p>
        ) : null}
        <HomeExamplesShowcase />
      </div>
    </div>
  );
}
