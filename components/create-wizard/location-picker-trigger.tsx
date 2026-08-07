"use client";

import { useState, useEffect } from "react";
import { Images, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { StepBackground } from "./step-background";
import { useMediaQuery } from "@/lib/use-media-query";
import type { LocationPickerOption } from "@/lib/create-options";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import {
  isColorBackgroundId,
  isTransparentBackgroundId,
  parseColorBackgroundHex,
  STUDIO_BLACK_LOCATION_ID,
  STUDIO_LOCATION_ID,
} from "@/lib/background-modes";
import { getLocationDisplayPath, type LocationSelectionMeta } from "@/lib/location-catalog";

function getBackgroundSummaryLabel(selected: string | null, options: LocationPickerOption[]): string {
  if (!selected) return "Choose";
  if (selected === KEEP_BACKGROUND_ID) return "Keep same";
  if (selected === STUDIO_LOCATION_ID) return "White studio";
  if (selected === STUDIO_BLACK_LOCATION_ID) return "Black studio";
  if (isTransparentBackgroundId(selected)) return "Transparent PNG";
  if (isColorBackgroundId(selected)) {
    return parseColorBackgroundHex(selected) ?? "Custom color";
  }
  const selectedOption = options.find((o) => o.id === selected);
  if (selectedOption) {
    return selectedOption.kind === "spot" && selectedOption.neighborhoodName
      ? `${selectedOption.neighborhoodName} / ${selectedOption.label}`
      : selectedOption.label;
  }
  return getLocationDisplayPath(selected, { includeCountry: false });
}

export function LocationPickerTrigger({
  options,
  selected,
  onSelect,
  className,
  enableBlackStudio = false,
  enableColorBackground = false,
  enableTransparentBackground = false,
}: {
  options: LocationPickerOption[];
  selected: string | null;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
  className?: string;
  enableBlackStudio?: boolean;
  enableColorBackground?: boolean;
  enableTransparentBackground?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const handleBack = () => {
    if (isDesktop) {
      setOpen(false);
    } else {
      setClosing(true);
    }
  };

  const handleAnimationEnd = () => {
    if (closing) {
      setOpen(false);
      setClosing(false);
    }
  };

  const label = getBackgroundSummaryLabel(selected, options);

  const handleSelect = (id: string, meta?: LocationSelectionMeta) => {
    onSelect(id, meta);
    if (isDesktop) {
      setOpen(false);
    } else {
      setClosing(true);
    }
  };

  useEffect(() => {
    if (open && !isDesktop) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, isDesktop]);

  const pickerContent = (
    <StepBackground
      options={options}
      selected={selected}
      onSelect={handleSelect}
      enableBlackStudio={enableBlackStudio}
      enableColorBackground={enableColorBackground}
      enableTransparentBackground={enableTransparentBackground}
    />
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "flex items-center gap-3 p-[12px] text-left transition-colors min-h-[48px] touch-manipulation w-full sm:w-auto text-foreground hover:bg-muted/50 rounded-[12px]",
          className
        )}
      >
        <Images className="h-6 w-6 shrink-0 text-muted-foreground" />
        <div className="flex-1 min-w-0">
          <span className="block text-sm font-semibold text-foreground">Step 1. Background</span>
          <span className="block text-sm font-normal text-foreground truncate">{label}</span>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </button>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-[570px] max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-x-hidden overflow-y-auto p-4">
            <DialogTitle className="text-base font-semibold">Pick background</DialogTitle>
            {pickerContent}
          </DialogContent>
        </Dialog>
      ) : (
        open && (
          <div
            className={cn(
              "fixed inset-0 z-50 flex flex-col bg-background",
              closing ? "picker-slide-out-right" : "picker-slide-in-right"
            )}
            onAnimationEnd={handleAnimationEnd}
          >
            <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3">
              <button
                type="button"
                onClick={handleBack}
                className="-ml-1 flex min-w-[36px] min-h-[36px] items-center justify-center rounded-[12px] hover:bg-muted touch-manipulation"
                aria-label="Back"
              >
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
              </button>
              <h2 className="text-base font-semibold">Pick background</h2>
            </header>
            <div className="flex-1 min-h-0 overflow-y-auto p-4">{pickerContent}</div>
          </div>
        )
      )}
    </>
  );
}
