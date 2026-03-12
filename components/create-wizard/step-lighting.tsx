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
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="text-base font-semibold text-foreground">Pick lighting</h2>
      <div className="flex flex-wrap gap-3 overflow-x-auto pb-2">
        {options.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border-2 px-6 py-4 text-sm font-medium transition-all min-h-[52px] touch-manipulation",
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
