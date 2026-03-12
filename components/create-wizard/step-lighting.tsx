"use client";

import { cn } from "@/lib/utils";
import type { LightingOption } from "@/lib/create-options";

export function StepLighting({
  options,
  selected,
  onSelect,
}: {
  options: LightingOption[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4 text-left">
      <p className="text-left text-sm text-muted-foreground">
        Use “Pick for me” and we’ll pick the best light for your car, or pick the one you think fits best.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {options.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              className={cn(
                "flex items-center justify-start gap-2.5 rounded-[12px] border-2 px-6 py-4 text-sm font-medium text-left transition-all min-h-[52px] touch-manipulation",
                selected === p.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-muted/50 hover:bg-muted"
              )}
            >
              <Icon className="h-5 w-5" />
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
