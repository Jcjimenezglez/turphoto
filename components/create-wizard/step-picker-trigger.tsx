"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepPickerTrigger({
  stepNumber,
  title,
  value,
  icon: Icon,
  onClick,
  className,
  disabled = false,
}: {
  stepNumber: number;
  title: string;
  value: string;
  icon: LucideIcon;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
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
        <span className="block text-xs font-medium text-muted-foreground">Step {stepNumber}</span>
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
