"use client";

import { cn } from "@/lib/utils";
import type { BackgroundOption } from "@/lib/create-options";

export function StepBackground({
  options,
  selected,
  onSelect,
}: {
  options: BackgroundOption[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="text-base font-semibold text-foreground">Pick background</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {options.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.id)}
            className={cn(
              "rounded-xl border-2 overflow-hidden transition-all text-left min-h-[76px] touch-manipulation",
              "flex flex-col justify-end p-3 bg-gradient-to-br",
              p.gradient,
              selected === p.id
                ? "border-foreground ring-2 ring-foreground/30"
                : "border-border hover:border-muted-foreground/50",
              p.id === "none" || p.id === "studio" || p.id === "studio_white" || p.id === "studio_grey"
                ? "text-foreground"
                : "text-white [&_span:last-child]:text-white/90"
            )}
          >
            <span className="text-xl mb-0.5">{p.icon}</span>
            <span className="block font-semibold text-sm">{p.label}</span>
            <span className="text-[11px]">{p.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
