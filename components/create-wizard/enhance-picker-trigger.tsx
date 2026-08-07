"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useMediaQuery } from "@/lib/use-media-query";
import {
  ENHANCE_MODES,
  getEnhanceMode,
  type EnhanceModeId,
} from "@/lib/enhance-modes";

export function EnhancePickerTrigger({
  selected,
  onSelect,
  className,
  enabledModeIds,
  disabled = false,
  disabledHint = "Available with Keep same",
}: {
  selected: EnhanceModeId | null;
  onSelect: (id: EnhanceModeId) => void;
  className?: string;
  enabledModeIds?: EnhanceModeId[];
  disabled?: boolean;
  disabledHint?: string;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const modes = ENHANCE_MODES.filter((mode) =>
    enabledModeIds ? enabledModeIds.includes(mode.id) : mode.enabled
  );
  const selectedMode = getEnhanceMode(selected);
  const label = disabled ? disabledHint : selectedMode?.label ?? "Optional";

  const handleBack = () => {
    if (isDesktop) setOpen(false);
    else setClosing(true);
  };

  const handleAnimationEnd = () => {
    if (closing) {
      setOpen(false);
      setClosing(false);
    }
  };

  const handleSelect = (id: EnhanceModeId) => {
    onSelect(id);
    if (isDesktop) setOpen(false);
    else setClosing(true);
  };

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
      setClosing(false);
    }
  }, [disabled, open]);

  useEffect(() => {
    if (open && !isDesktop) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, isDesktop]);

  const pickerContent = (
    <div className="flex flex-1 flex-col gap-4 text-left">
      <p className="text-sm text-muted-foreground">
        Optional polish on top of Keep same. Does not change your Lighting choice.
      </p>
      <div className="grid grid-cols-1 gap-3">
        {modes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => handleSelect(mode.id)}
            className={cn(
              "rounded-[16px] border-2 p-4 text-left transition-all min-h-[88px] touch-manipulation",
              selected === mode.id
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-muted/30 text-foreground hover:bg-muted"
            )}
          >
            <p className="text-sm font-semibold">{mode.label}</p>
            <p
              className={cn(
                "mt-1 text-xs",
                selected === mode.id ? "text-background/80" : "text-muted-foreground"
              )}
            >
              {mode.description}
            </p>
          </button>
        ))}
      </div>
    </div>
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
        <Sparkles className="h-6 w-6 shrink-0 text-muted-foreground" />
        <div className="flex-1 min-w-0">
          <span className="block text-sm font-semibold text-foreground">Step 3. Enhance</span>
          <span className="block text-sm font-normal text-foreground truncate">{label}</span>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </button>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogTitle className="text-base font-semibold">Pick enhance mode</DialogTitle>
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
              <h2 className="text-base font-semibold">Pick enhance mode</h2>
            </header>
            <div className="flex-1 min-h-0 overflow-y-auto p-4">{pickerContent}</div>
          </div>
        )
      )}
    </>
  );
}
