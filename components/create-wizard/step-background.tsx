"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  OFFICIAL_MIAMI_NEIGHBORHOOD_IDS,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";

type PickerTab = "miami" | "neighborhoods" | "spots";

const TABS: { id: PickerTab; label: string }[] = [
  { id: "miami", label: "Miami" },
  { id: "neighborhoods", label: "Neighborhoods" },
  { id: "spots", label: "Spots" },
];

const QUICK_PICK_IDS = new Set(["auto", "none", "studio"]);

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
    selectionSource: option.id === "auto" ? "auto" : "manual",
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
          <div
            className={cn(
              "rounded-full p-2",
              isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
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
        {option.featured ? (
          <Sparkles
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0",
              isSelected ? "text-background" : "text-amber-500"
            )}
          />
        ) : null}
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

function MiamiNeighborhoodRow({
  neighborhood,
  spots,
  selected,
  query,
  expanded,
  onToggle,
  onSelect,
}: {
  neighborhood: LocationPickerOption;
  spots: LocationPickerOption[];
  selected: string;
  query: string;
  expanded: boolean;
  onToggle: () => void;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
}) {
  const Icon = neighborhood.icon;
  const isSelected = selected === neighborhood.id;

  return (
    <div className="rounded-[18px] border border-border bg-muted/20">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={() => onSelect(neighborhood.id, buildSelectionMeta(neighborhood, query, "miami"))}
          className={cn(
            "flex flex-1 items-start gap-3 rounded-l-[18px] px-4 py-4 text-left transition-colors",
            isSelected ? "bg-foreground text-background" : "hover:bg-muted/40"
          )}
        >
          <div
            className={cn(
              "rounded-full p-2",
              isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{neighborhood.label}</p>
                {neighborhood.desc ? (
                  <p
                    className={cn(
                      "mt-1 text-xs leading-relaxed",
                      isSelected ? "text-background/80" : "text-muted-foreground"
                    )}
                  >
                    {neighborhood.desc}
                  </p>
                ) : null}
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-1 text-[11px] font-medium",
                  isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
                )}
              >
                {spots.length} spot{spots.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </button>

        {spots.length > 0 ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={expanded ? `Collapse ${neighborhood.label}` : `Expand ${neighborhood.label}`}
            className={cn(
              "flex w-14 items-center justify-center rounded-r-[18px] border-l border-border transition-colors",
              isSelected ? "bg-foreground text-background" : "hover:bg-muted/40 text-muted-foreground"
            )}
          >
            <ChevronDown className={cn("h-4 w-4 transition-transform", expanded ? "rotate-180" : "")} />
          </button>
        ) : null}
      </div>

      {spots.length > 0 && expanded ? (
        <div className="border-t border-border px-4 py-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {spots.map((spot) => (
              <LocationButton
                key={spot.id}
                option={spot}
                selected={selected}
                query={query}
                activeTab="miami"
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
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
  const [expandedNeighborhoodIds, setExpandedNeighborhoodIds] = useState<string[]>([]);

  const {
    quickPicks,
    featuredNeighborhoods,
    neighborhoodGroups,
    filteredNeighborhoods,
    filteredSpots,
  } = useMemo(() => {
    const q = query.trim().toLowerCase();

    const quick = options.filter((option) => QUICK_PICK_IDS.has(option.id));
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

    const groups = neighborhoods
      .map((neighborhood) => {
        const matchingSpots = spots
          .filter((spot) => spot.neighborhoodSlug === neighborhood.neighborhoodSlug)
          .filter((spot) => !q || getSearchText(spot).includes(q));
        const neighborhoodMatches = !q || getSearchText(neighborhood).includes(q);

        if (!neighborhoodMatches && matchingSpots.length === 0) return null;

        return {
          neighborhood,
          spots: matchingSpots,
          matchedBySpotOnly: !neighborhoodMatches && matchingSpots.length > 0,
        };
      })
      .filter((group): group is NonNullable<typeof group> => group != null);

    return {
      quickPicks: quick,
      featuredNeighborhoods: neighborhoods.filter((option) => option.featured).slice(0, 8),
      neighborhoodGroups: groups,
      filteredNeighborhoods: neighborhoods.filter((option) => !q || getSearchText(option).includes(q)),
      filteredSpots: spots.filter((option) => !q || getSearchText(option).includes(q)),
    };
  }, [options, query]);

  const toggleNeighborhood = (id: string) => {
    setExpandedNeighborhoodIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  };

  const emptyMessage =
    activeTab === "spots"
      ? "No spots match your search."
      : "No neighborhoods match your search.";

  return (
    <div className="flex flex-1 flex-col gap-5 text-left">
      <div className="space-y-2">
        <p className="text-sm text-foreground">
          Start with Miami neighborhoods, or jump straight to a specific spot if you already know the
          backdrop you want.
        </p>
        <p className="text-sm text-muted-foreground">
          Use &quot;Pick for me&quot; if you want Shoturo to choose the location automatically.
        </p>
      </div>

      <section className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Quick picks
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Start fast, keep the same background, or go studio.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {quickPicks.map((option) => (
            <LocationButton
              key={option.id}
              option={option}
              selected={selected}
              query={query}
              activeTab={activeTab}
              onSelect={onSelect}
            />
          ))}
        </div>
      </section>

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
        <div className="space-y-6 overflow-y-auto pb-2">
          {!query ? (
            <section className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Featured neighborhoods
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Strong starting points for the Miami rollout.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {featuredNeighborhoods.map((option) => (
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
            </section>
          ) : null}

          <section className="space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Miami neighborhoods
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Select a neighborhood, or expand one to see its spots.
              </p>
            </div>
            <div className="space-y-3">
              {neighborhoodGroups.map(({ neighborhood, spots, matchedBySpotOnly }) => {
                const isExpanded =
                  expandedNeighborhoodIds.includes(neighborhood.id) ||
                  selected === neighborhood.id ||
                  spots.some((spot) => spot.id === selected) ||
                  matchedBySpotOnly;

                return (
                  <MiamiNeighborhoodRow
                    key={neighborhood.id}
                    neighborhood={neighborhood}
                    spots={spots}
                    selected={selected}
                    query={query}
                    expanded={isExpanded}
                    onToggle={() => toggleNeighborhood(neighborhood.id)}
                    onSelect={onSelect}
                  />
                );
              })}
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === "neighborhoods" ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredNeighborhoods.map((option) => (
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

      {activeTab === "spots" ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredSpots.map((option) => (
            <LocationButton
              key={option.id}
              option={option}
              selected={selected}
              query={query}
              activeTab="spots"
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : null}

      {activeTab === "miami" && neighborhoodGroups.length === 0 ? (
        <p className="text-sm text-foreground">{emptyMessage}</p>
      ) : null}
      {activeTab === "neighborhoods" && filteredNeighborhoods.length === 0 ? (
        <p className="text-sm text-foreground">{emptyMessage}</p>
      ) : null}
      {activeTab === "spots" && filteredSpots.length === 0 ? (
        <p className="text-sm text-foreground">{emptyMessage}</p>
      ) : null}
    </div>
  );
}
