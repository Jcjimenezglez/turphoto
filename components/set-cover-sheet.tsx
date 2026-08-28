"use client";

import { ImageIcon } from "lucide-react";
import { PhotosSheetFrame } from "@/components/photos-sheet-frame";
import { cn } from "@/lib/utils";

export function SetCoverSheet({
  open,
  isCover,
  onClose,
  onSetCover,
  saving,
}: {
  open: boolean;
  isCover: boolean;
  onClose: () => void;
  onSetCover: () => void;
  saving?: boolean;
}) {
  return (
    <PhotosSheetFrame open={open} onClose={onClose} label="Cover photo">
      <div className="flex flex-col px-2 pt-3">
        <button
          type="button"
          onClick={onSetCover}
          disabled={isCover || saving}
          className={cn(
            "flex min-h-[52px] items-center gap-3 rounded-[12px] px-4 py-3 text-left text-base text-foreground hover:bg-muted/60 disabled:opacity-50"
          )}
        >
          <ImageIcon className="h-5 w-5" strokeWidth={1.75} />
          <span className="font-medium">
            {isCover ? "Already the cover" : saving ? "Saving…" : "Set as cover"}
          </span>
        </button>
      </div>
      <div className="mt-1 border-t border-border px-4 py-3">
        <button
          type="button"
          onClick={onClose}
          className="flex min-h-[48px] w-full items-center justify-center rounded-[12px] text-base font-medium text-foreground hover:bg-muted/60"
        >
          Cancel
        </button>
      </div>
    </PhotosSheetFrame>
  );
}
