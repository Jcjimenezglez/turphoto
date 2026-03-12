"use client";

import { Upload, Image as ImageIcon, Loader2 } from "lucide-react";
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
        "flex flex-1 flex-col items-center justify-center gap-6 p-6 min-h-[280px]",
        "rounded-2xl border-2 border-dashed border-muted-foreground/30 transition-colors",
        uploading && "opacity-60 pointer-events-none"
      )}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(e.dataTransfer.files);
      }}
      onDragOver={(e) => e.preventDefault()}
    >
      {uploading ? (
        <Loader2 className="h-14 w-14 animate-spin text-muted-foreground" aria-hidden />
      ) : (
        <Upload className="h-14 w-14 text-muted-foreground" aria-hidden />
      )}
      <p className="text-base font-medium text-foreground">
        {uploading ? "Adding..." : "Drop photos or tap below"}
      </p>
      <p className="text-sm text-muted-foreground">Horizontal · 1–17 photos</p>
      <button
        type="button"
        onClick={onPickClick}
        disabled={uploading}
        className="inline-flex items-center gap-3 rounded-2xl border-2 border-border bg-background px-8 py-5 text-base font-medium hover:bg-muted transition-colors min-h-[52px] touch-manipulation"
      >
        <ImageIcon className="h-6 w-6" />
        Pick photos
      </button>
    </div>
  );
}
