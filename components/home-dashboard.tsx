"use client";

import { HomeRecentSessions } from "@/components/home-recent-sessions";

type HomeDashboardProps = {
  exhaustedFreeTrial?: boolean;
};

/** Home is a history hub — upload always starts from + in the sidebar (desktop) or bottom nav (mobile). */
export function HomeDashboard({ exhaustedFreeTrial }: HomeDashboardProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-5 md:px-8 md:py-6">
        {exhaustedFreeTrial ? (
          <p className="mb-4 rounded-xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            You&apos;ve used your free photo. Add credits to keep editing listings.
          </p>
        ) : null}
        <HomeRecentSessions />
      </div>
    </div>
  );
}
