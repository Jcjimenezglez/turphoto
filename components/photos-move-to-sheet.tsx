"use client";

import { Check } from "lucide-react";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { cn } from "@/lib/utils";

export type MoveToFolderItem = {
  id: string;
  title: string;
  photoCount: number;
  coverUrl: string | null;
};

export function PhotosMoveToSheet({
  open,
  folders,
  selectedId,
  onSelect,
  onMove,
  onClose,
  moving,
  emptyHint,
}: {
  open: boolean;
  folders: MoveToFolderItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: () => void;
  onClose: () => void;
  moving?: boolean;
  emptyHint?: string | null;
}) {
  if (!open) return null;

  const canMove = folders.length === 0 || Boolean(selectedId);

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="move-to-title">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Dismiss"
        onClick={onClose}
      />
      <div className="absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-[20px] bg-background pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg">
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-muted-foreground/30" aria-hidden />
        <h2 id="move-to-title" className="px-5 pb-2 pt-4 text-lg font-semibold text-foreground">
          Move to
        </h2>
        {folders.length === 0 ? (
          <p className="px-5 pb-4 text-sm text-muted-foreground">
            {emptyHint || "Moving this photo will create a folder named after the car."}
          </p>
        ) : (
          <ul className="px-2 pb-2">
            {folders.map((folder) => {
              const selected = folder.id === selectedId;
              const thumb = folder.coverUrl ? getHistoryListThumbnailUrl(folder.coverUrl) : null;
              const photoLabel = folder.photoCount === 1 ? "photo" : "photos";
              return (
                <li key={folder.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(folder.id)}
                    className="flex min-h-[64px] w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left hover:bg-muted/50"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {thumb ? (
                        <img src={thumb} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-foreground">{folder.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {folder.photoCount} {photoLabel}
                      </p>
                    </div>
                    {selected ? <Check className="h-5 w-5 shrink-0 text-foreground" strokeWidth={2.5} /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="px-5 pt-2">
          <button
            type="button"
            onClick={onMove}
            disabled={!canMove || moving}
            className={cn(
              "flex min-h-[52px] w-full items-center justify-center rounded-[14px] bg-foreground text-base font-semibold text-background",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {moving ? "Moving…" : "Move"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center text-base font-medium text-foreground"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
