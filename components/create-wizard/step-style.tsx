"use client";

import { cn } from "@/lib/utils";
import type { StyleOption } from "@/lib/create-options";

export function StepStyle({
  options,
  selected,
  onSelect,
}: {
  options: StyleOption[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="text-base font-semibold text-foreground">Pick style</h2>
      <div className="grid grid-cols-2 gap-3">
        {options.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.id)}
            className={cn(
              "rounded-xl border-2 p-4 text-left transition-all min-h-[72px] touch-manipulation",
              selected === p.id
                ? "border-foreground bg-foreground/5 ring-2 ring-foreground/30"
                : "border-border hover:border-muted-foreground/50 hover:bg-muted/50"
            )}
          >
            <span className="block font-semibold text-sm text-foreground">{p.label}</span>
            <span className="text-xs text-muted-foreground">{p.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
