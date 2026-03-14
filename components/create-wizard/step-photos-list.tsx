"use client";

import { ChevronLeft, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_PHOTOS = 15;

export function StepPhotosList({
  photos,
  onAddMore,
  onBack,
  canAddMore,
  uploading,
}: {
  photos: { url: string }[];
  onAddMore: () => void;
  onBack?: () => void;
  canAddMore: boolean;
  uploading?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="md:hidden min-w-[36px] min-h-[36px] flex items-center justify-center -ml-2 rounded-lg hover:bg-muted touch-manipulation"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <h2 className="text-base font-semibold text-foreground">
          Your photos ({photos.length}/{MAX_PHOTOS})
        </h2>
        <div className={onBack ? "w-9 md:w-0" : ""} />
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {photos.map((photo, i) => (
          <div
            key={i}
            className="rounded-[12px] border border-border overflow-hidden bg-muted/30 aspect-[3/2]"
          >
            <img
              src={photo.url}
              alt={`Photo ${i + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
        {canAddMore && (
          <button
            type="button"
            onClick={onAddMore}
            disabled={uploading}
            className={cn(
              "rounded-[12px] border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center gap-2 aspect-[3/2] bg-muted/20 hover:bg-muted/40 hover:border-muted-foreground/50 transition-colors touch-manipulation min-h-[80px]",
              uploading && "opacity-60 pointer-events-none"
            )}
            aria-label="Add more photos"
          >
            <ImageIcon className="h-8 w-8 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Add more</span>
          </button>
        )}
      </div>
    </div>
  );
}
