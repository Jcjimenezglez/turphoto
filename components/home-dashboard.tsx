"use client";

import { HomeExamplesShowcase } from "@/components/home-examples-showcase";
import { HomeSizeTiles } from "@/components/home-size-tiles";
import type { HomeCanvasPresetId } from "@/lib/resize-presets";

/** Home showcases listing-size start tiles, then examples. Recent edits live on /history. */
export function HomeDashboard({
  selectedCanvasId = null,
  onSelectCanvas,
  onClearCanvas,
}: {
  selectedCanvasId?: HomeCanvasPresetId | null;
  onSelectCanvas?: (id: HomeCanvasPresetId) => void;
  onClearCanvas?: () => void;
} = {}) {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8">
        {onSelectCanvas ? (
          <div className="mb-8 md:mb-10">
            <HomeSizeTiles
              selectedId={selectedCanvasId}
              onSelect={onSelectCanvas}
              onClear={onClearCanvas}
            />
          </div>
        ) : null}
        <HomeExamplesShowcase />
      </div>
    </div>
  );
}
