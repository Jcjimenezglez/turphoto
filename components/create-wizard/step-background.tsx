"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  OFFICIAL_MIAMI_DADE_NEIGHBORHOOD_IDS,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";
import { MIAMI_DADE_CITIES } from "@/lib/miami-dade-locations";

type LocationFilterTab = "all" | "neighborhoods" | "iconic_spots" | "spots";

/** Search matches only when the location label (name) STARTS with the query */
function matchesSearch(option: LocationPickerOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return option.label.toLowerCase().startsWith(q);
}

function buildSelectionMeta(
  option: LocationPickerOption,
  query: string
): LocationSelectionMeta {
  return {
    countrySlug: option.countrySlug ?? null,
    citySlug: option.citySlug ?? null,
    groupSlug: option.groupSlug ?? null,
    tagSlugs: option.tags ?? [],
    query: query.trim() || null,
    sort: null,
    usedSearch: Boolean(query.trim()),
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

function sortLocations(a: LocationPickerOption, b: LocationPickerOption) {
  return (
    Number(b.featured) - Number(a.featured) ||
    Number(b.iconic) - Number(a.iconic) ||
    (a.neighborhoodName ?? "").localeCompare(b.neighborhoodName ?? "") ||
    a.label.localeCompare(b.label)
  );
}

function LocationButton({
  option,
  selected,
  query,
  onSelect,
}: {
  option: LocationPickerOption;
  selected: string;
  query: string;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
}) {
  const Icon = option.icon;
  const isSelected = selected === option.id;
  const isSpot = option.kind === "spot";
  const previewImage = option.previewImage;

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query))}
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
          {option.id === KEEP_BACKGROUND_ID
            ? "Keep same"
            : isSpot
              ? option.iconic
                ? "Iconic spot"
                : "Spot"
              : "Neighborhood"}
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

function getFilterTabs(
  total: number,
  nNeighborhoods: number,
  nIconic: number,
  nSpots: number
): { id: LocationFilterTab; label: string }[] {
  return [
    { id: "all", label: `All (${total})` },
    { id: "neighborhoods", label: `Neighborhoods (${nNeighborhoods})` },
    { id: "iconic_spots", label: `Iconic spots (${nIconic})` },
    { id: "spots", label: `Spots (${nSpots})` },
  ];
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
  const [filterTab, setFilterTab] = useState<LocationFilterTab>("all");

  const { keepSame, byCity, neighborhoods, iconicSpots, spots } = useMemo(() => {
    const neighborhoodsRaw = options
      .filter(
        (o) =>
          o.kind === "neighborhood" &&
          OFFICIAL_MIAMI_DADE_NEIGHBORHOOD_IDS.has(o.id)
      )
      .sort(sortLocations);

    const keepSame = options.find((o) => o.id === KEEP_BACKGROUND_ID);

    const allSpotsRaw = options
      .filter((o) => o.kind === "spot" && o.seoEnabled !== false)
      .sort(sortLocations);

    const iconic = allSpotsRaw.filter((o) => o.iconic);
    const regular = allSpotsRaw.filter((o) => !o.iconic);

    const byCity: Record<string, { neighborhoods: LocationPickerOption[]; iconicSpots: LocationPickerOption[]; spots: LocationPickerOption[] }> = {};
    const addToCity = (o: LocationPickerOption, key: "neighborhoods" | "iconicSpots" | "spots") => {
      const slug = o.citySlug ?? "miami";
      if (!byCity[slug]) byCity[slug] = { neighborhoods: [], iconicSpots: [], spots: [] };
      byCity[slug][key].push(o);
    };
    neighborhoodsRaw.forEach((o) => addToCity(o, "neighborhoods"));
    iconic.forEach((o) => addToCity(o, "iconicSpots"));
    regular.forEach((o) => addToCity(o, "spots"));

    return { keepSame, byCity, neighborhoods: neighborhoodsRaw, iconicSpots: iconic, spots: regular };
  }, [options]);

  const filterBySearch = (list: LocationPickerOption[]) =>
    list.filter((o) => matchesSearch(o, query));

  const filteredNeighborhoods = useMemo(
    () => filterBySearch(neighborhoods),
    [neighborhoods, query]
  );
  const filteredIconicSpots = useMemo(
    () => filterBySearch(iconicSpots),
    [iconicSpots, query]
  );
  const filteredSpots = useMemo(
    () => filterBySearch(spots),
    [spots, query]
  );

  const showAll = filterTab === "all";

  const citiesWithContent = MIAMI_DADE_CITIES.filter(
    (c) =>
      (byCity[c.slug]?.neighborhoods?.length ?? 0) > 0 ||
      (byCity[c.slug]?.iconicSpots?.length ?? 0) > 0 ||
      (byCity[c.slug]?.spots?.length ?? 0) > 0
  );

  const hasResults =
    Boolean(keepSame) ||
    filteredNeighborhoods.length > 0 ||
    filteredIconicSpots.length > 0 ||
    filteredSpots.length > 0;

  const totalCards = (keepSame ? 1 : 0) + neighborhoods.length + iconicSpots.length + spots.length;

  const filterTabs = getFilterTabs(
    totalCards,
    neighborhoods.length,
    iconicSpots.length,
    spots.length
  );

  return (
    <div className="flex flex-1 flex-col gap-5 text-left">
      <div className="space-y-2">
        <p className="text-sm text-foreground">
          Choose a Miami-Dade location for your car photos.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search by location name (e.g. M for Museum Garage, MacArthur…)"
          aria-label="Search locations by name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-[12px] border border-border bg-muted/30 py-2.5 pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Category</p>
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                filterTab === tab.id
                  ? "bg-foreground text-background"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto pb-2">
        {keepSame && (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              Quick pick
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              <LocationButton
                key={keepSame.id}
                option={keepSame}
                selected={selected}
                query={query}
                onSelect={onSelect}
              />
            </div>
          </section>
        )}

        {showAll &&
          citiesWithContent.map((city) => {
            const cityData = byCity[city.slug];
            if (!cityData) return null;
            const cityNeighborhoods = filterBySearch(cityData.neighborhoods);
            const cityIconic = filterBySearch(cityData.iconicSpots);
            const citySpots = filterBySearch(cityData.spots);
            const cityCards = [...cityNeighborhoods, ...cityIconic, ...citySpots];
            if (cityCards.length === 0) return null;
            return (
              <section key={city.slug}>
                <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
                  {city.name}
                  <span className="ml-2 font-normal text-muted-foreground/80">
                    ({cityCards.length})
                  </span>
                </h3>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {cityCards.map((option) => (
                    <LocationButton
                      key={option.id}
                      option={option}
                      selected={selected}
                      query={query}
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </section>
            );
          })}

        {filterTab === "neighborhoods" && filteredNeighborhoods.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              Neighborhoods
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {filteredNeighborhoods.map((option) => (
                <LocationButton
                  key={option.id}
                  option={option}
                  selected={selected}
                  query={query}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </section>
        )}

        {filterTab === "iconic_spots" && filteredIconicSpots.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              Iconic Spots
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {filteredIconicSpots.map((option) => (
                <LocationButton
                  key={option.id}
                  option={option}
                  selected={selected}
                  query={query}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </section>
        )}

        {filterTab === "spots" && filteredSpots.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              Spots
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {filteredSpots.map((option) => (
                <LocationButton
                  key={option.id}
                  option={option}
                  selected={selected}
                  query={query}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {!hasResults ? (
        <p className="text-sm text-muted-foreground">
          No locations match your search.
        </p>
      ) : null}
    </div>
  );
}
