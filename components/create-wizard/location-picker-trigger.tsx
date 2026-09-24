"use client";

import { useState, useEffect } from "react";
import { Images, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { StepBackground } from "./step-background";
import { StepPickerTrigger } from "./step-picker-trigger";
import { useMediaQuery } from "@/lib/use-media-query";
import type { LocationPickerOption } from "@/lib/create-options";
import { getBackgroundSummaryLabel } from "@/lib/background-summary";
import type { LocationSelectionMeta } from "@/lib/location-catalog";

export function LocationPickerTrigger({
  options,
  selected,
  onSelect,
  className,
  enableBlackStudio = false,
  enableColorBackground = false,
  enableTransparentBackground = false,
  variant = "row",
}: {
  options: LocationPickerOption[];
  selected: string | null;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
  className?: string;
  enableBlackStudio?: boolean;
  enableColorBackground?: boolean;
  enableTransparentBackground?: boolean;
  variant?: "row" | "toolbar";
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

  const value = getBackgroundSummaryLabel(selected, options);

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
      <StepPickerTrigger
        title="Background"
        value={value}
        icon={Images}
        onClick={() => setOpen(true)}
        className={className}
        variant={variant}
        emphasizeValue={variant === "toolbar"}
      />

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
