"use client";

import { useState, useEffect } from "react";
import { Sun, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { StepLighting } from "./step-lighting";
import { useMediaQuery } from "@/lib/use-media-query";
import type { LightingOption } from "@/lib/create-options";

export function LightingPickerTrigger({
  options,
  selected,
  onSelect,
  className,
  disabled = false,
  disabledHint = "Choose background first",
}: {
  options: LightingOption[];
  selected: string | null;
  onSelect: (id: string) => void;
  className?: string;
  disabled?: boolean;
  disabledHint?: string;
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

  const selectedOption = options.find((o) => o.id === selected);
  const label = disabled
    ? disabledHint
    : selectedOption?.label ?? (selected ? "Lighting" : "Choose");

  const handleSelect = (id: string) => {
    onSelect(id);
    if (isDesktop) {
      setOpen(false);
    } else {
      setClosing(true);
    }
  };

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
      setClosing(false);
    }
  }, [disabled, open]);

  useEffect(() => {
    if (open && !isDesktop) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, isDesktop]);

  const pickerContent = (
    <StepLighting
      options={options}
      selected={selected}
      onSelect={handleSelect}
    />
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (disabled) return;
          setOpen(true);
        }}
        disabled={disabled}
        aria-disabled={disabled}
        className={cn(
          "flex items-center gap-3 p-[12px] text-left transition-colors min-h-[48px] touch-manipulation w-full sm:w-auto text-foreground hover:bg-muted/50 rounded-[12px]",
          disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
          className
        )}
      >
        <Sun className="h-6 w-6 shrink-0 text-muted-foreground" />
        <div className="flex-1 min-w-0">
          <span className="block text-sm font-semibold text-foreground">
            Step 2. Lighting
          </span>
          <span className="block text-sm font-normal text-foreground truncate">{label}</span>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </button>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogTitle className="text-base font-semibold">Pick lighting</DialogTitle>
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
              <h2 className="text-base font-semibold">Pick lighting</h2>
            </header>
            <div className="flex-1 min-h-0 overflow-y-auto p-4">
              {pickerContent}
            </div>
          </div>
        )
      )}
    </>
  );
}
