"use client";

import { Loader2, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepUpload({
  onDrop,
  onPickClick,
  uploading,
  fileInputRef,
}: {
  onDrop: (files: FileList | null) => void;
  onPickClick: () => void;
  uploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center min-h-[200px]",
        uploading && "opacity-60 pointer-events-none"
      )}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(e.dataTransfer.files);
      }}
      onDragOver={(e) => e.preventDefault()}
    >
      {uploading ? (
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden />
      ) : (
        <>
          <p className="hidden md:block text-sm text-muted-foreground">
            Drag photos or tap below
          </p>
          <button
            type="button"
            onClick={onPickClick}
            disabled={uploading}
            className="hidden md:inline-flex items-center gap-2 rounded-[12px] bg-primary text-primary-foreground px-5 py-3 text-sm font-medium hover:opacity-90 mt-4 min-h-[48px] touch-manipulation"
            aria-label="Pick photos"
          >
            <ImageIcon className="h-5 w-5" />
            Pick photos
          </button>
        </>
      )}
    </div>
  );
}
