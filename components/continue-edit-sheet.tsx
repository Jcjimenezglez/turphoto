"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import {
  buildContinueEditInputs,
  defaultContinueEditSelection,
  type ContinueEditInput,
  type ContinueEditSourcePhoto,
} from "@/lib/continue-edit";
import { cn } from "@/lib/utils";

export function ContinueEditSheet({
  open,
  onOpenChange,
  photos,
  defaultPhotoIndex = 0,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: ContinueEditSourcePhoto[];
  defaultPhotoIndex?: number;
  onConfirm: (inputs: ContinueEditInput[]) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open ? (
        <ContinueEditSheetForm
          photos={photos}
          defaultPhotoIndex={defaultPhotoIndex}
          onConfirm={onConfirm}
          onOpenChange={onOpenChange}
        />
      ) : null}
    </Sheet>
  );
}

function ContinueEditSheetForm({
  photos,
  defaultPhotoIndex,
  onConfirm,
  onOpenChange,
}: {
  photos: ContinueEditSourcePhoto[];
  defaultPhotoIndex: number;
  onConfirm: (inputs: ContinueEditInput[]) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const defaults = defaultContinueEditSelection();
  const [photoIndex, setPhotoIndex] = useState(() =>
    Math.max(0, Math.min(defaultPhotoIndex, Math.max(0, photos.length - 1)))
  );
  const [includeEnhanced, setIncludeEnhanced] = useState(defaults.includeEnhanced);
  const [includeOriginal, setIncludeOriginal] = useState(defaults.includeOriginal);

  const selected = photos[photoIndex] ?? photos[0] ?? null;
  const inputs = buildContinueEditInputs(selected, { includeOriginal, includeEnhanced });
  const creditCount = inputs.length;

  return (
    <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-[20px] p-0">
      <SheetHeader className="border-b border-border px-4 py-4">
        <SheetTitle>Keep editing</SheetTitle>
        <SheetDescription>
          Use this result or the original as the next input. Generating still uses 1 credit per
          finished photo.
        </SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {photos.length > 1 ? (
          <div className="mb-4">
            <p className="mb-2 text-sm font-medium text-foreground">Which photo?</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {photos.map((photo, index) => {
                const selectedPhoto = index === photoIndex;
                return (
                  <button
                    key={`${photo.enhancedUrl}-${index}`}
                    type="button"
                    onClick={() => setPhotoIndex(index)}
                    className={cn(
                      "relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border-2",
                      selectedPhoto ? "border-foreground" : "border-transparent"
                    )}
                    aria-label={`Photo ${index + 1}`}
                    aria-pressed={selectedPhoto}
                  >
                    <img
                      src={getHistoryListThumbnailUrl(photo.enhancedUrl)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {index + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <p className="mb-2 text-sm font-medium text-foreground">Continue from</p>
        <div className="grid grid-cols-2 gap-2">
          <SourceChoice
            label="After"
            hint="Generated"
            selected={includeEnhanced}
            src={selected?.enhancedUrl}
            onClick={() => setIncludeEnhanced((value) => !value)}
          />
          <SourceChoice
            label="Before"
            hint="Original"
            selected={includeOriginal}
            src={selected?.originalUrl}
            onClick={() => setIncludeOriginal((value) => !value)}
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          After is selected by default. Tap both if you want a new edit of each.
        </p>
      </div>

      <SheetFooter className="border-t border-border">
        <button
          type="button"
          disabled={inputs.length === 0}
          onClick={() => {
            if (!inputs.length) return;
            onConfirm(inputs);
            onOpenChange(false);
          }}
          className={cn(
            "inline-flex min-h-[64px] w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold",
            "bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          <Pencil className="h-5 w-5" />
          {creditCount <= 1
            ? "Continue with this photo"
            : `Continue with ${creditCount} photos`}
        </button>
      </SheetFooter>
    </SheetContent>
  );
}

function SourceChoice({
  label,
  hint,
  selected,
  src,
  onClick,
}: {
  label: string;
  hint: string;
  selected: boolean;
  src?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "overflow-hidden rounded-[12px] border-2 text-left",
        selected ? "border-foreground" : "border-border"
      )}
    >
      <div className="aspect-[4/3] bg-muted">
        {src ? (
          <img src={getHistoryListThumbnailUrl(src)} alt="" className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <span
          className={cn(
            "h-5 w-5 rounded-full border",
            selected ? "border-foreground bg-foreground" : "border-border bg-background"
          )}
          aria-hidden
        />
      </div>
    </button>
  );
}
