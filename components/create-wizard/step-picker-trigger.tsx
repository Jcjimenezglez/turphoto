"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepPickerTrigger({
  stepNumber,
  eyebrow,
  title,
  value,
  icon: Icon,
  onClick,
  className,
  disabled = false,
  variant = "row",
  emphasizeValue = false,
}: {
  stepNumber?: number;
  /** Replaces "Step N" when set (e.g. Optional). */
  eyebrow?: string;
  title: string;
  value: string;
  icon: LucideIcon;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  variant?: "row" | "toolbar";
  /** Toolbar: show the selected value as the label so long place names stay readable. */
  emphasizeValue?: boolean;
}) {
  const topLabel = eyebrow ?? (stepNumber != null ? `Step ${stepNumber}` : null);

  if (variant === "toolbar") {
    return (
      <button
        type="button"
        onClick={() => {
          if (disabled) return;
          onClick?.();
        }}
        disabled={disabled}
        aria-disabled={disabled}
        className={cn(
          "inline-flex h-9 max-w-[280px] items-center gap-1.5 rounded-full border border-border bg-background px-3 text-left text-[13px] text-foreground shadow-sm transition-colors hover:bg-muted/60",
          disabled && "cursor-not-allowed opacity-50 hover:bg-background",
          className
        )}
      >
        <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 truncate font-medium">{emphasizeValue ? value : title}</span>
        {emphasizeValue ? null : (
          <span className="min-w-0 truncate text-muted-foreground">{value}</span>
        )}
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (disabled) return;
        onClick?.();
      }}
      disabled={disabled}
      aria-disabled={disabled}
      className={cn(
        "flex items-center gap-3 p-[12px] text-left transition-colors min-h-[48px] touch-manipulation w-full sm:w-auto text-foreground hover:bg-muted/50 rounded-[12px]",
        disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
        className
      )}
    >
      <Icon className="h-6 w-6 shrink-0 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        {topLabel ? (
          <span className="block text-xs font-medium text-muted-foreground">{topLabel}</span>
        ) : null}
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span
          className={cn(
            "block text-sm truncate",
            disabled ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {value}
        </span>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </button>
  );
}
