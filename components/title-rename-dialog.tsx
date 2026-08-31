"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function TitleRenameDialog({
  open,
  title,
  onOpenChange,
  onSave,
  saving = false,
}: {
  open: boolean;
  title: string;
  onOpenChange: (open: boolean) => void;
  onSave: (nextTitle: string) => Promise<void> | void;
  saving?: boolean;
}) {
  const [draft, setDraft] = useState(title);

  useEffect(() => {
    if (open) setDraft(title);
  }, [open, title]);

  const trimmed = draft.trim();
  const canSave = trimmed.length > 0 && trimmed !== title.trim() && !saving;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[480px] max-w-[calc(100vw-2rem)]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSave) return;
            void onSave(trimmed);
          }}
        >
          <DialogHeader>
            <DialogTitle>Rename</DialogTitle>
            <DialogDescription>Update the name shown for this car.</DialogDescription>
          </DialogHeader>
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={120}
            autoFocus
            aria-label="Car name"
            className="mt-4"
          />
          <DialogFooter className="mt-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSave}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
