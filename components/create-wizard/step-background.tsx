"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  OFFICIAL_MIAMI_NEIGHBORHOOD_IDS,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";

type PickerTab = "miami" | "neighborhoods";

const TABS: { id: PickerTab; label: string }[] = [
  { id: "miami", label: "Miami" },
  { id: "neighborhoods", label: "Neighborhoods" },
];

function getSearchText(option: LocationPickerOption) {
  return [
    option.label,
    option.desc,
    option.neighborhoodName,
    option.spotName,
    option.groupName,
    option.searchTerms?.join(" "),
    option.breadcrumbLabel,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function buildSelectionMeta(
  option: LocationPickerOption,
  query: string,
  activeTab: PickerTab
): LocationSelectionMeta {
  return {
    countrySlug: option.countrySlug ?? null,
    citySlug: option.citySlug ?? null,
    groupSlug: option.groupSlug ?? null,
    tagSlugs: option.tags ?? [],
    query: query.trim() || null,
    sort: activeTab,
    usedSearch: Boolean(query.trim()),
    usedFilters: activeTab !== "miami",
    usedSort: false,
    selectionSource: "manual",
  };
}

function sortNeighborhoods(a: LocationPickerOption, b: LocationPickerOption) {
  return Number(b.featured) - Number(a.featured) || a.label.localeCompare(b.label);
}

function sortSpots(a: LocationPickerOption, b: LocationPickerOption) {
  return (
    (a.neighborhoodName ?? "").localeCompare(b.neighborhoodName ?? "") ||
    Number(b.iconic) - Number(a.iconic) ||
    Number(b.featured) - Number(a.featured) ||
    a.label.localeCompare(b.label)
  );
}

function LocationButton({
  option,
  selected,
  query,
  activeTab,
  onSelect,
}: {
  option: LocationPickerOption;
  selected: string;
  query: string;
  activeTab: PickerTab;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
}) {
  const Icon = option.icon;
  const isSelected = selected === option.id;
  const isSpot = option.kind === "spot";
  const previewImage = option.previewImage;

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query, activeTab))}
      className={cn(
        "flex min-h-[78px] flex-col items-start gap-2 rounded-[16px] border px-4 py-3 text-left transition-all",
        isSelected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted"
      )}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          {previewImage ? (
            <div
              className={cn(
                "relative h-12 w-16 shrink-0 overflow-hidden rounded-[10px]",
                isSelected ? "ring-2 ring-background/30" : ""
              )}
            >
              <Image
                src={previewImage}
                alt=""
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>
          ) : (
            <div
              className={cn(
                "rounded-full p-2",
                isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight">{option.label}</p>
            {option.desc ? (
              <p
                className={cn(
                  "mt-1 text-xs leading-relaxed",
                  isSelected ? "text-background/80" : "text-muted-foreground"
                )}
              >
                {option.desc}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span
          className={cn(
            "rounded-full px-2 py-1 text-[11px] font-medium",
            isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
          )}
        >
          {isSpot ? (option.iconic ? "Iconic spot" : "Spot") : "Neighborhood"}
        </span>
        {isSpot && option.neighborhoodName ? (
          <span
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-medium",
              isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
            )}
          >
            {option.neighborhoodName}
          </span>
        ) : null}
      </div>
    </button>
  );
}

export function StepBackground({
  options,
  selected,
  onSelect,
}: {
  options: LocationPickerOption[];
  selected: string;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<PickerTab>("miami");

  const { filteredNeighborhoods, filteredSpots } = useMemo(() => {
    const q = query.trim().toLowerCase();

    const spots = options
      .filter((option) => option.kind === "spot" && option.seoEnabled !== false)
      .sort(sortSpots);
    const neighborhoods = options
      .filter(
        (option) =>
          option.kind === "neighborhood" &&
          OFFICIAL_MIAMI_NEIGHBORHOOD_IDS.has(option.id)
      )
      .sort(sortNeighborhoods);

    return {
      filteredNeighborhoods: neighborhoods.filter((option) => !q || getSearchText(option).includes(q)),
      filteredSpots: spots.filter((option) => !q || getSearchText(option).includes(q)),
    };
  }, [options, query]);

  const emptyMessage =
    activeTab === "neighborhoods"
      ? "No spots match your search."
      : "No neighborhoods match your search.";

  return (
    <div className="flex flex-1 flex-col gap-5 text-left">
      <div className="space-y-2">
        <p className="text-sm text-foreground">
          Start with Miami neighborhoods, or jump straight to a specific spot if you already know the
          backdrop you want.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search Miami neighborhoods or spots..."
          aria-label="Search locations"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-[12px] border border-border bg-muted/30 py-2.5 pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
              activeTab === tab.id
                ? "bg-foreground text-background"
                : "bg-muted/50 text-foreground hover:bg-muted"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "miami" ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 overflow-y-auto pb-2">
          {filteredNeighborhoods.map((option) => (
            <LocationButton
              key={option.id}
              option={option}
              selected={selected}
              query={query}
              activeTab="miami"
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : null}

      {activeTab === "neighborhoods" ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredSpots.map((option) => (
            <LocationButton
              key={option.id}
              option={option}
              selected={selected}
              query={query}
              activeTab="neighborhoods"
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : null}

      {activeTab === "miami" && filteredNeighborhoods.length === 0 ? (
        <p className="text-sm text-foreground">{emptyMessage}</p>
      ) : null}
      {activeTab === "neighborhoods" && filteredSpots.length === 0 ? (
        <p className="text-sm text-foreground">{emptyMessage}</p>
      ) : null}
    </div>
  );
}
