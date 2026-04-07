"use client";

import { Sparkles, Loader2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepMake({
  photoCount,
  onMakePro,
  onViewResults,
  processing,
  uploading,
  disabledReason,
  disabledReasonDisplay,
  allDone,
  hasAnyEnhanced,
  fullWidth,
  primaryActionLabel,
}: {
  photoCount: number;
  onMakePro: () => void;
  onViewResults?: () => void;
  processing: boolean;
  uploading?: boolean;
  disabledReason?: string | null;
  disabledReasonDisplay?: string | null;
  allDone: boolean;
  hasAnyEnhanced: boolean;
  fullWidth?: boolean;
  primaryActionLabel?: string;
}) {
  const isDisabled = processing || uploading || Boolean(disabledReason);
  const showReason = disabledReasonDisplay ?? disabledReason;
  const buttonLabel = processing ? "Improving..." : uploading ? "Uploading..." : primaryActionLabel ?? "Improve photos";

  return (
    <div className="flex flex-1 flex-col gap-4">
      {!allDone && (
        <div className="flex flex-col items-center gap-2">
          {showReason ? (
            <p className="text-xs text-left text-foreground w-full sm:w-auto">
              {showReason}
            </p>
          ) : null}
          <button
            type="button"
            onClick={onMakePro}
            disabled={isDisabled}
            className={cn(
              "inline-flex items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold min-h-[56px] touch-manipulation",
              fullWidth ? "w-full" : "w-full sm:w-auto sm:min-w-[200px] sm:max-w-[320px]",
              "bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
            )}
          >
            {processing ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Sparkles className="h-6 w-6" />
            )}
            {buttonLabel}
          </button>
        </div>
      )}
      {hasAnyEnhanced && onViewResults && (
        <button
          type="button"
          onClick={onViewResults}
          className="inline-flex items-center justify-center gap-2 rounded-[12px] px-6 py-4 text-sm font-medium min-h-[48px] touch-manipulation border-2 border-border hover:bg-muted text-foreground"
        >
          View results
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
