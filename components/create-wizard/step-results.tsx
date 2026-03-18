"use client";

import { Download, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepResults({
  readyCount,
  onDownload,
  onSave,
  onHistory,
  downloading,
  saving,
}: {
  readyCount: number;
  onDownload: () => void;
  onSave: () => void;
  onHistory: () => void;
  downloading: boolean;
  saving: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="text-base font-semibold text-foreground">Results</h2>
      <p className="text-sm text-muted-foreground">{readyCount} photos ready to download</p>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading || readyCount === 0}
          className={cn(
            "inline-flex items-center justify-center gap-3 rounded-[12px] border-2 border-border px-8 py-5 text-base font-medium min-h-[56px] touch-manipulation",
            "hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {downloading ? (
            <span className="animate-pulse">Preparing...</span>
          ) : (
            <>
              <Download className="h-5 w-5" />
              Download 5000×3354
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-[12px] px-6 py-4 text-sm font-medium min-h-[48px] touch-manipulation",
            "bg-foreground text-background hover:opacity-90 disabled:opacity-60"
          )}
        >
          {saving ? "Saving..." : "Save session"}
        </button>
        <button
          type="button"
          onClick={onHistory}
          className="inline-flex items-center justify-center gap-2 rounded-[12px] px-6 py-4 text-sm font-medium min-h-[48px] touch-manipulation text-muted-foreground hover:text-foreground"
        >
          History
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
