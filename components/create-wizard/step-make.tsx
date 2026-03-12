"use client";

import { Sparkles, Loader2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepMake({
  photoCount,
  onMakePro,
  onViewResults,
  processing,
  uploading,
  allDone,
  hasAnyEnhanced,
}: {
  photoCount: number;
  onMakePro: () => void;
  onViewResults?: () => void;
  processing: boolean;
  uploading?: boolean;
  allDone: boolean;
  hasAnyEnhanced: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      {!allDone && (
        <button
          type="button"
          onClick={onMakePro}
          disabled={processing || uploading}
          className={cn(
            "inline-flex items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold min-h-[56px] touch-manipulation w-full",
            "bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
          )}
        >
          {processing ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Sparkles className="h-6 w-6" />
          )}
          {processing ? "Improving..." : uploading ? "Uploading..." : "Improve photos"}
        </button>
      )}
      {hasAnyEnhanced && onViewResults && (
        <button
          type="button"
          onClick={onViewResults}
          className="inline-flex items-center justify-center gap-2 rounded-[12px] px-6 py-4 text-sm font-medium min-h-[48px] touch-manipulation border-2 border-border hover:bg-muted"
        >
          View results
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
