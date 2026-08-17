"use client";

import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function EnhanceCleanupToggle({
  enabled,
  onChange,
  className,
  disabled = false,
}: {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        onChange(!enabled);
      }}
      className={cn(
        "flex w-full items-center gap-3 p-[12px] text-left transition-colors min-h-[48px] touch-manipulation sm:w-auto text-foreground hover:bg-muted/50 rounded-[12px]",
        disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
        className
      )}
    >
      <Sparkles className="h-6 w-6 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">Enhance</span>
        <span className="block truncate whitespace-nowrap text-sm text-muted-foreground">
          {enabled ? "Cleans dirt & people" : "Off"}
        </span>
      </div>
      <span
        aria-hidden
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
          enabled ? "bg-primary" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform",
            enabled ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}
