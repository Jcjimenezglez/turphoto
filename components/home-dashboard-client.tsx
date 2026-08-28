"use client";

import { HomeExamplesShowcase } from "@/components/home-examples-showcase";

/** Editor-only client copy. Idle `/home` renders server `HomeDashboard` as `idleSlot`. */
export function HomeDashboardClient() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8">
        <HomeExamplesShowcase />
      </div>
    </div>
  );
}
