"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LocationPickerOption, LocationFilter } from "@/lib/create-options";
import { LOCATION_FILTER_LABELS } from "@/lib/create-options";

const FILTERS: LocationFilter[] = ["ocean", "urban", "nature", "bridge", "marina", "studio"];

export function StepBackground({
  options,
  selected,
  onSelect,
}: {
  options: LocationPickerOption[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<LocationFilter | null>(null);

  const filtered = useMemo(() => {
    let list = options;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.label.toLowerCase().includes(q) ||
          (p.desc?.toLowerCase().includes(q) ?? false)
      );
    }
    if (activeFilter) {
      list = list.filter((p) => p.tags?.includes(activeFilter));
    }
    return list;
  }, [options, query, activeFilter]);

  return (
    <div className="flex flex-1 flex-col gap-4 text-left">
      <p className="text-sm text-foreground">
        Use “Pick for me” and we&apos;ll pick the best location for your car, or pick the one you think fits best.
      </p>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search locations…"
          aria-label="Search locations"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-[12px] border border-border bg-muted/30 pl-9 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 ">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActiveFilter(activeFilter === f ? null : f)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
              activeFilter === f
                ? "bg-foreground text-background"
                : "bg-muted/50 text-foreground hover:bg-muted"
            )}
          >
            {LOCATION_FILTER_LABELS[f]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto pb-2">
        {filtered.map((p) => {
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
                  : "border-border bg-muted/50 hover:bg-muted text-foreground"
              )}
            >
              <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
              {p.label}
            </button>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <p className="text-sm text-foreground">No locations match your search.</p>
      )}
    </div>
  );
}
