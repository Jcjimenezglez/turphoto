"use client";

import { Folder, Pencil, Trash2 } from "lucide-react";
import { PhotosSheetFrame } from "@/components/photos-sheet-frame";

export function HistoryPhotoSheet({
  open,
  onClose,
  onMove,
  onEdit,
  onDelete,
  deleting,
}: {
  open: boolean;
  onClose: () => void;
  onMove: () => void;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
}) {
  return (
    <PhotosSheetFrame open={open} onClose={onClose} label="Photo actions">
      <div className="flex flex-col px-2 pt-3">
        <button
          type="button"
          onClick={onMove}
          className="flex min-h-[52px] items-center gap-3 rounded-[12px] px-4 py-3 text-left text-base text-foreground hover:bg-muted/60"
        >
          <Folder className="h-5 w-5" strokeWidth={1.75} />
          <span className="flex-1 font-medium">Move to folder</span>
          <span className="text-muted-foreground" aria-hidden>
            ›
          </span>
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="flex min-h-[52px] items-center gap-3 rounded-[12px] px-4 py-3 text-left text-base text-foreground hover:bg-muted/60"
        >
          <Pencil className="h-5 w-5" strokeWidth={1.75} />
          <span className="font-medium">Edit</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="flex min-h-[52px] items-center gap-3 rounded-[12px] px-4 py-3 text-left text-base text-destructive hover:bg-destructive/5 disabled:opacity-50"
        >
          <Trash2 className="h-5 w-5" strokeWidth={1.75} />
          <span className="font-medium">{deleting ? "Deleting…" : "Delete"}</span>
        </button>
      </div>
      <div className="mt-1 border-t border-border px-4 py-3">
        <button
          type="button"
          onClick={onClose}
          className="relative z-10 flex min-h-[48px] w-full items-center justify-center rounded-[12px] text-base font-medium text-foreground hover:bg-muted/60"
        >
          Cancel
        </button>
      </div>
    </PhotosSheetFrame>
  );
}
