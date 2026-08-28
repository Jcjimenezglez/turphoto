"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function FolderActionsSheet({
  open,
  currentTitle,
  onClose,
  onRename,
  onDelete,
  deleting,
  renaming,
}: {
  open: boolean;
  currentTitle: string;
  onClose: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
  deleting?: boolean;
  renaming?: boolean;
}) {
  const [mode, setMode] = useState<"actions" | "rename">("actions");
  const [title, setTitle] = useState(currentTitle);

  useEffect(() => {
    if (!open) return;
    setMode("actions");
    setTitle(currentTitle);
  }, [open, currentTitle]);

  if (!open) return null;

  const trimmed = title.trim();
  const canSave = trimmed.length > 0 && trimmed !== currentTitle.trim();

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Folder actions">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Dismiss"
        onClick={onClose}
      />
      <div className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-background pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg">
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-muted-foreground/30" aria-hidden />
        {mode === "rename" ? (
          <form
            className="px-5 pb-2 pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!canSave || renaming) return;
              onRename(trimmed);
            }}
          >
            <h2 className="text-lg font-semibold text-foreground">Rename folder</h2>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              autoFocus
              className="mt-3 h-12 rounded-[12px] px-3 text-base"
              aria-label="Folder name"
            />
            <button
              type="submit"
              disabled={!canSave || renaming}
              className={cn(
                "mt-4 flex min-h-[52px] w-full items-center justify-center rounded-[14px] bg-foreground text-base font-semibold text-background",
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
            >
              {renaming ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center text-base font-medium text-foreground"
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <div className="flex flex-col px-2 pt-3">
              <button
                type="button"
                onClick={() => setMode("rename")}
                className="flex min-h-[52px] items-center gap-3 rounded-[12px] px-4 py-3 text-left text-base text-foreground hover:bg-muted/60"
              >
                <Pencil className="h-5 w-5" strokeWidth={1.75} />
                <span className="font-medium">Rename</span>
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
                className="flex min-h-[48px] w-full items-center justify-center rounded-[12px] text-base font-medium text-foreground hover:bg-muted/60"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
