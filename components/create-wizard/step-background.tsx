"use client";

import { type ReactNode, useMemo, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, MapPin, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  buildCustomLocationId,
  getFeaturedSpotPriority,
  getLocationCityPriority,
  parseCustomLocationId,
  POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type LocationFilterTab = "all" | "neighborhoods" | "iconic_spots" | "spots";
type ResultsView = "recommended" | "all";

type CountryOption = {
  slug: string;
  name: string;
};

type CityOption = {
  slug: string;
  name: string;
  countrySlug: string;
  countryName: string;
};

type LocationSection = {
  key: string;
  title: string;
  countrySlug: string;
  countryName: string;
  citySlug: string;
  cityName: string;
  items: LocationPickerOption[];
};

const COUNTRY_ORDER = ["usa", "canada"];

function matchesSearch(option: LocationPickerOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    option.label,
    option.desc,
    option.countryName,
    option.stateName,
    option.cityName,
    option.groupName,
    option.neighborhoodName,
    option.spotName,
    ...(option.searchTerms ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

function buildSelectionMeta(
  option: LocationPickerOption,
  query: string,
  usedFilters: boolean
): LocationSelectionMeta {
  return {
    countrySlug: option.countrySlug ?? null,
    citySlug: option.citySlug ?? null,
    groupSlug: option.groupSlug ?? null,
    tagSlugs: option.tags ?? [],
    query: query.trim() || null,
    sort: null,
    usedSearch: Boolean(query.trim()),
    usedFilters,
    usedSort: false,
    selectionSource: "manual",
  };
}

function sortLocations(a: LocationPickerOption, b: LocationPickerOption) {
  const cityPriority =
    getLocationCityPriority(a.countrySlug, a.citySlug) - getLocationCityPriority(b.countrySlug, b.citySlug);
  return (
    cityPriority ||
    Number(b.featured) - Number(a.featured) ||
    Number(b.iconic) - Number(a.iconic) ||
    (a.countryName ?? "").localeCompare(b.countryName ?? "") ||
    (a.cityName ?? "").localeCompare(b.cityName ?? "") ||
    (a.neighborhoodName ?? "").localeCompare(b.neighborhoodName ?? "") ||
    a.label.localeCompare(b.label)
  );
}

function sortCountries(a: CountryOption, b: CountryOption) {
  const aIndex = COUNTRY_ORDER.indexOf(a.slug);
  const bIndex = COUNTRY_ORDER.indexOf(b.slug);
  if (aIndex !== -1 || bIndex !== -1) {
    return (aIndex === -1 ? Number.POSITIVE_INFINITY : aIndex) - (bIndex === -1 ? Number.POSITIVE_INFINITY : bIndex);
  }
  return a.name.localeCompare(b.name);
}

function sortCities(a: CityOption, b: CityOption) {
  const countryOrder = sortCountries(
    { slug: a.countrySlug, name: a.countryName },
    { slug: b.countrySlug, name: b.countryName }
  );
  const cityPriority =
    getLocationCityPriority(a.countrySlug, a.slug) - getLocationCityPriority(b.countrySlug, b.slug);
  return countryOrder || cityPriority || a.name.localeCompare(b.name);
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

function getLocationKindLabel(option: LocationPickerOption) {
  if (option.id === KEEP_BACKGROUND_ID) return "Keep same";
  if (option.kind === "spot") return option.iconic ? "Iconic spot" : "Spot";
  return "Neighborhood";
}

function getLocationContext(option: LocationPickerOption) {
  if (option.kind === "spot") {
    return [option.neighborhoodName, option.cityName, option.countryName].filter(Boolean).join(" / ");
  }

  return [option.cityName, option.countryName].filter(Boolean).join(" / ");
}

function LocationButton({
  option,
  selected,
  query,
  usedFilters,
  onSelect,
}: {
  option: LocationPickerOption;
  selected: string;
  query: string;
  usedFilters: boolean;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
}) {
  const Icon = option.icon;
  const isSelected = selected === option.id;
  const isSpot = option.kind === "spot";
  const previewImage = option.previewImage;
  const kindLabel = getLocationKindLabel(option);
  const contextLabel = getLocationContext(option);

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query, usedFilters))}
      className={cn(
        "flex min-h-[108px] flex-col items-start gap-3 rounded-[16px] border px-4 py-3 text-left transition-all",
        isSelected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted"
      )}
    >
      <div className="flex w-full items-start gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {previewImage ? (
            <div
              className={cn(
                "relative h-14 w-16 shrink-0 overflow-hidden rounded-[12px]",
                isSelected ? "ring-2 ring-background/30" : ""
              )}
            >
              <Image src={previewImage} alt="" fill className="object-cover" sizes="64px" />
            </div>
          ) : (
            <div
              className={cn(
                "rounded-full p-2.5",
                isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide",
                  isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
                )}
              >
                {kindLabel}
              </span>
              {option.featured ? (
                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide",
                    isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
                  )}
                >
                  Featured
                </span>
              ) : null}
            </div>
            <p className="mt-2 line-clamp-2 text-sm font-semibold leading-tight">{option.label}</p>
            {contextLabel ? (
              <p
                className={cn(
                  "mt-1 text-xs font-medium leading-relaxed",
                  isSelected ? "text-background/80" : "text-muted-foreground"
                )}
              >
                {contextLabel}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      {option.desc && option.id !== KEEP_BACKGROUND_ID ? (
        <p
          className={cn(
            "line-clamp-2 text-xs leading-relaxed",
            isSelected ? "text-background/80" : "text-muted-foreground"
          )}
        >
          {option.desc}
        </p>
      ) : null}
      {isSpot && option.neighborhoodName ? (
        <div className="flex flex-wrap gap-1.5">
          <span
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-medium",
              isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
            )}
          >
            In {option.neighborhoodName}
          </span>
        </div>
      ) : null}
    </button>
  );
}

function FilterSelect({
  label,
  value,
  onValueChange,
  children,
}: {
  label: string;
  value: string;
  onValueChange: (value: string | null) => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="h-11 w-full rounded-[14px] bg-background px-3 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start" sideOffset={6} className="max-h-80 rounded-[14px]">
          {children}
        </SelectContent>
      </Select>
    </div>
  );
}

function CityPicker({
  value,
  selectedCity,
  totalCities,
  popularCities,
  secondaryCities,
  onClear,
  onSelectCity,
}: {
  value: string;
  selectedCity: CityOption | null;
  totalCities: number;
  popularCities: CityOption[];
  secondaryCities: CityOption[];
  onClear: () => void;
  onSelectCity: (city: CityOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filterCities = (cities: CityOption[]) =>
    cities.filter((city) =>
      [city.name, city.countryName, city.slug]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery)
    );

  const filteredPopularCities = normalizedQuery ? filterCities(popularCities) : popularCities;
  const filteredSecondaryCities = normalizedQuery ? filterCities(secondaryCities) : secondaryCities;
  const selectedLabel = selectedCity ? selectedCity.name : "All cities";
  const selectedHint = selectedCity ? selectedCity.countryName : `${totalCities} available`;
  const hasMatches = filteredPopularCities.length > 0 || filteredSecondaryCities.length > 0;

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">City</p>
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className={cn(
            "flex h-11 w-full items-center justify-between rounded-[14px] border border-input bg-background px-3 text-left text-sm transition-colors",
            open ? "border-ring ring-3 ring-ring/20" : "hover:bg-muted/40"
          )}
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{selectedLabel}</p>
            <p className="truncate text-xs text-muted-foreground">{selectedHint}</p>
          </div>
          <ChevronDown
            className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open ? "rotate-180" : "")}
          />
        </button>

        {open ? (
          <div className="rounded-[16px] border border-border bg-background p-2 shadow-sm">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search city"
                className="h-10 rounded-[12px] pl-9"
              />
            </div>

            <div className="mt-2 max-h-72 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setSearchQuery("");
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-sm transition-colors",
                  value === "all" ? "bg-muted text-foreground" : "hover:bg-muted/60"
                )}
              >
                <span>
                  <span className="block font-medium">All cities</span>
                  <span className="block text-xs text-muted-foreground">Browse curated locations across the selected country</span>
                </span>
                {value === "all" ? <Check className="h-4 w-4 text-foreground" /> : null}
              </button>

              {filteredPopularCities.length > 0 ? (
                <div className="mt-3">
                  <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Popular cities
                  </p>
                  <div className="space-y-1">
                    {filteredPopularCities.map((city) => {
                      const isSelected = selectedCity?.slug === city.slug && selectedCity.countrySlug === city.countrySlug;
                      return (
                        <button
                          key={`city-popular-${city.countrySlug}:${city.slug}`}
                          type="button"
                          onClick={() => {
                            onSelectCity(city);
                            setSearchQuery("");
                            setOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-sm transition-colors",
                            isSelected ? "bg-muted text-foreground" : "hover:bg-muted/60"
                          )}
                        >
                          <span>
                            <span className="block font-medium">{city.name}</span>
                            <span className="block text-xs text-muted-foreground">{city.countryName}</span>
                          </span>
                          {isSelected ? <Check className="h-4 w-4 text-foreground" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {filteredSecondaryCities.length > 0 ? (
                <div className="mt-3">
                  <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    More cities
                  </p>
                  <div className="space-y-1">
                    {filteredSecondaryCities.map((city) => {
                      const isSelected = selectedCity?.slug === city.slug && selectedCity.countrySlug === city.countrySlug;
                      return (
                        <button
                          key={`city-${city.countrySlug}:${city.slug}`}
                          type="button"
                          onClick={() => {
                            onSelectCity(city);
                            setSearchQuery("");
                            setOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-sm transition-colors",
                            isSelected ? "bg-muted text-foreground" : "hover:bg-muted/60"
                          )}
                        >
                          <span>
                            <span className="block font-medium">{city.name}</span>
                            <span className="block text-xs text-muted-foreground">{city.countryName}</span>
                          </span>
                          {isSelected ? <Check className="h-4 w-4 text-foreground" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {!hasMatches ? (
                <p className="px-3 py-4 text-sm text-muted-foreground">
                  No cities match that search.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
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
  const [filterTab, setFilterTab] = useState<LocationFilterTab>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [customCountry, setCustomCountry] = useState<string>("usa");
  const [customCity, setCustomCity] = useState("");
  const [customCityOpen, setCustomCityOpen] = useState(false);
  const [resultsView, setResultsView] = useState<ResultsView>("recommended");

  const keepSame = useMemo(() => options.find((option) => option.id === KEEP_BACKGROUND_ID), [options]);

  const locationOptions = useMemo(
    () =>
      options
        .filter((option) => option.id !== KEEP_BACKGROUND_ID)
        .filter((option) => option.id !== "studio")
        .sort(sortLocations),
    [options]
  );

  const countries = useMemo(() => {
    const map = new Map<string, CountryOption>();
    for (const option of locationOptions) {
      if (!option.countrySlug || !option.countryName) continue;
      map.set(option.countrySlug, { slug: option.countrySlug, name: option.countryName });
    }
    return [...map.values()].sort(sortCountries);
  }, [locationOptions]);

  const cities = useMemo(() => {
    const map = new Map<string, CityOption>();
    for (const option of locationOptions) {
      if (!option.citySlug || !option.cityName || !option.countrySlug || !option.countryName) continue;
      map.set(`${option.countrySlug}:${option.citySlug}`, {
        slug: option.citySlug,
        name: option.cityName,
        countrySlug: option.countrySlug,
        countryName: option.countryName,
      });
    }
    return [...map.values()].sort(sortCities);
  }, [locationOptions]);

  const citiesForCountry = useMemo(
    () => cities.filter((city) => countryFilter === "all" || city.countrySlug === countryFilter),
    [cities, countryFilter]
  );
  const popularCitiesForCountry = useMemo(() => {
    return citiesForCountry.filter((city) => {
      const popular = POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[city.countrySlug] ?? [];
      return popular.includes(city.slug);
    });
  }, [citiesForCountry]);
  const secondaryCitiesForCountry = useMemo(() => {
    const popularSlugs = new Set(popularCitiesForCountry.map((city) => `${city.countrySlug}:${city.slug}`));
    return citiesForCountry.filter((city) => !popularSlugs.has(`${city.countrySlug}:${city.slug}`));
  }, [citiesForCountry, popularCitiesForCountry]);
  const effectiveCustomCountry = customCountry;
  const effectiveCityFilter =
    cityFilter !== "all" && !citiesForCountry.some((city) => city.slug === cityFilter) ? "all" : cityFilter;
  const selectedCityOption = useMemo(() => {
    if (effectiveCityFilter === "all") return null;
    return (
      citiesForCountry.find((city) => city.slug === effectiveCityFilter) ??
      cities.find((city) => city.slug === effectiveCityFilter) ??
      null
    );
  }, [cities, citiesForCountry, effectiveCityFilter]);
  const hasSearch = Boolean(query.trim());
  const hasExplicitCityFilter = effectiveCityFilter !== "all";

  const filteredBaseOptions = useMemo(
    () =>
      locationOptions.filter((option) => {
        if (countryFilter !== "all" && option.countrySlug !== countryFilter) return false;
        if (effectiveCityFilter !== "all" && option.citySlug !== effectiveCityFilter) return false;
        return matchesSearch(option, query);
      }),
    [locationOptions, countryFilter, effectiveCityFilter, query]
  );

  const neighborhoods = useMemo(
    () => filteredBaseOptions.filter((option) => option.kind === "neighborhood"),
    [filteredBaseOptions]
  );
  const iconicSpots = useMemo(
    () => filteredBaseOptions.filter((option) => option.kind === "spot" && option.iconic),
    [filteredBaseOptions]
  );
  const spots = useMemo(
    () => filteredBaseOptions.filter((option) => option.kind === "spot" && !option.iconic),
    [filteredBaseOptions]
  );
  const featuredSpots = useMemo(
    () =>
      filteredBaseOptions
        .filter((option) => option.kind === "spot" && option.featured)
        .sort((a, b) => {
          const cityPriority =
            getLocationCityPriority(a.countrySlug, a.citySlug) - getLocationCityPriority(b.countrySlug, b.citySlug);
          const featuredSpotPriority =
            getFeaturedSpotPriority(a.citySlug, a.spotSlug ?? null) -
            getFeaturedSpotPriority(b.citySlug, b.spotSlug ?? null);
          return cityPriority || featuredSpotPriority || sortLocations(a, b);
        }),
    [filteredBaseOptions]
  );

  const activeItems = useMemo(() => {
    if (filterTab === "neighborhoods") return neighborhoods;
    if (filterTab === "iconic_spots") return iconicSpots;
    if (filterTab === "spots") return spots;
    return filteredBaseOptions;
  }, [filterTab, filteredBaseOptions, neighborhoods, iconicSpots, spots]);

  const sections = useMemo<LocationSection[]>(() => {
    const map = new Map<string, LocationSection>();
    for (const option of activeItems) {
      const countrySlug = option.countrySlug ?? "usa";
      const countryName = option.countryName ?? "USA";
      const citySlug = option.citySlug ?? "unknown-city";
      const cityName = option.cityName ?? "Unknown city";
      const key = `${countrySlug}:${citySlug}`;
      const title = countryFilter === "all" ? `${cityName}, ${countryName}` : cityName;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(option);
      } else {
        map.set(key, {
          key,
          title,
          countrySlug,
          countryName,
          citySlug,
          cityName,
          items: [option],
        });
      }
    }
    return [...map.values()].sort((a, b) => {
      const countryOrder = sortCountries(
        { slug: a.countrySlug, name: a.countryName },
        { slug: b.countrySlug, name: b.countryName }
      );
      const cityPriority =
        getLocationCityPriority(a.countrySlug, a.citySlug) -
        getLocationCityPriority(b.countrySlug, b.citySlug);
      return countryOrder || cityPriority || a.cityName.localeCompare(b.cityName);
    });
  }, [activeItems, countryFilter]);
  const visibleSections = useMemo(() => {
    if (hasSearch || hasExplicitCityFilter) return sections;
    const popularSlugs = new Set(
      countryFilter === "all"
        ? [
            ...POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY.usa,
            ...POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY.canada,
          ]
        : (POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[countryFilter] ?? [])
    );
    const filtered = sections.filter((section) => popularSlugs.has(section.citySlug)).slice(0, countryFilter === "all" ? 8 : 6);
    if (filtered.length > 0) return filtered;
    return sections;
  }, [sections, hasSearch, hasExplicitCityFilter, countryFilter]);

  const filterTabs = getFilterTabs(
    filteredBaseOptions.length,
    neighborhoods.length,
    iconicSpots.length,
    spots.length
  );
  const featuredSpotLimit = effectiveCityFilter !== "all" ? 6 : countryFilter !== "all" ? 8 : 10;
  const featuredSpotPicks = featuredSpots.slice(0, featuredSpotLimit);
  const featuredSpotIds = new Set(featuredSpotPicks.map((option) => option.id));
  const recommendedSectionsWithoutFeatured =
    filterTab === "neighborhoods" || featuredSpotPicks.length === 0
      ? visibleSections
      : visibleSections
          .map((section) => ({
            ...section,
            items: section.items.filter((option) => !featuredSpotIds.has(option.id)),
          }))
          .filter((section) => section.items.length > 0);
  const allSectionsWithoutFeatured =
    filterTab === "neighborhoods" || featuredSpotPicks.length === 0
      ? sections
      : sections
          .map((section) => ({
            ...section,
            items: section.items.filter((option) => !featuredSpotIds.has(option.id)),
          }))
          .filter((section) => section.items.length > 0);

  const trimmedCustomCity = customCity.trim();
  const customId = trimmedCustomCity ? buildCustomLocationId(effectiveCustomCountry, trimmedCustomCity) : null;
  const parsedCustom = customId ? parseCustomLocationId(customId) : null;
  const selectedCustom = parseCustomLocationId(selected);
  const usedFilters = hasSearch || countryFilter !== "all" || cityFilter !== "all";
  const canShowRecommendedView = !hasSearch && !hasExplicitCityFilter;
  const effectiveResultsView = canShowRecommendedView ? resultsView : "all";
  const displayedSections =
    effectiveResultsView === "recommended" ? recommendedSectionsWithoutFeatured : allSectionsWithoutFeatured;

  const hasResults =
    Boolean(keepSame) ||
    featuredSpotPicks.length > 0 ||
    displayedSections.some((section) => section.items.length > 0);

  return (
    <div className="flex flex-1 flex-col gap-5 text-left">
      <div className="space-y-2">
        <p className="text-sm text-foreground">
          Pick a curated location in USA or Canada. Start with a city, then choose the best backdrop.
        </p>
      </div>

      <div className="rounded-[20px] border border-border bg-muted/20 p-4 md:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by city, neighborhood, spot, state, or country"
            aria-label="Search locations"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 rounded-[14px] bg-background pl-9 pr-4"
          />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <FilterSelect
            label="Country"
            value={countryFilter}
            onValueChange={(value) => {
              if (!value) return;
              setCountryFilter(value);
              setCityFilter("all");
            }}
          >
            <SelectItem value="all">All countries</SelectItem>
            {countries.map((country) => (
              <SelectItem key={country.slug} value={country.slug}>
                {country.name}
              </SelectItem>
            ))}
          </FilterSelect>

          <CityPicker
            value={effectiveCityFilter}
            selectedCity={selectedCityOption}
            totalCities={citiesForCountry.length}
            popularCities={popularCitiesForCountry}
            secondaryCities={secondaryCitiesForCountry}
            onClear={() => setCityFilter("all")}
            onSelectCity={(city) => {
              setCountryFilter(city.countrySlug);
              setCityFilter(city.slug);
            }}
          />

          <FilterSelect
            label="Category"
            value={filterTab}
            onValueChange={(value) => {
              if (!value) return;
              setFilterTab(value as LocationFilterTab);
            }}
          >
            {filterTabs.map((tab) => (
              <SelectItem key={tab.id} value={tab.id}>
                {tab.label}
              </SelectItem>
            ))}
          </FilterSelect>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-background px-2.5 py-1">
            {filteredBaseOptions.length} locations
          </span>
          <span className="rounded-full bg-background px-2.5 py-1">
            {citiesForCountry.length} cities
          </span>
          {!hasSearch && !hasExplicitCityFilter ? (
            <span className="rounded-full bg-background px-2.5 py-1">
              Showing the clearest options first
            </span>
          ) : null}
        </div>
      </div>

      {popularCitiesForCountry.length > 0 && !hasSearch ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium text-muted-foreground">Popular cities</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
          {popularCitiesForCountry.map((city) => (
            <button
              key={`popular-${city.countrySlug}:${city.slug}`}
              type="button"
              onClick={() => {
                setCountryFilter(city.countrySlug);
                setCityFilter(city.slug);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                effectiveCityFilter === city.slug && countryFilter === city.countrySlug
                  ? "bg-foreground text-background"
                  : "bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {city.name}
            </button>
          ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto pb-2">
        {canShowRecommendedView ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Results</h3>
                <p className="text-xs text-muted-foreground">
                  Start with the clearest picks, or open the full catalog.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-[16px] border border-border bg-muted/20 p-1">
              <button
                type="button"
                onClick={() => setResultsView("recommended")}
                className={cn(
                  "rounded-[12px] px-3 py-2 text-sm font-medium transition-colors",
                  effectiveResultsView === "recommended"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-background/60"
                )}
              >
                Recommended
              </button>
              <button
                type="button"
                onClick={() => setResultsView("all")}
                className={cn(
                  "rounded-[12px] px-3 py-2 text-sm font-medium transition-colors",
                  effectiveResultsView === "all"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-background/60"
                )}
              >
                All results
              </button>
            </div>
          </section>
        ) : null}

        {keepSame ? (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Quick pick</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <LocationButton
                option={keepSame}
                selected={selected}
                query={query}
                usedFilters={usedFilters}
                onSelect={onSelect}
              />
            </div>
          </section>
        ) : null}

        {filterTab !== "neighborhoods" && featuredSpotPicks.length > 0 ? (
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Featured picks</h3>
                <p className="text-xs text-muted-foreground">
                  The most premium, high-conversion spots for listing-ready car photos.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {featuredSpotPicks.map((option) => (
                <LocationButton
                  key={`featured-${option.id}`}
                  option={option}
                  selected={selected}
                  query={query}
                  usedFilters={usedFilters}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </section>
        ) : null}

        {displayedSections.map((section) => (
          <section key={section.key}>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              {section.title}
              <span className="ml-2 font-normal text-muted-foreground/80">({section.items.length})</span>
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {section.items.map((option) => (
                <LocationButton
                  key={option.id}
                  option={option}
                  selected={selected}
                  query={query}
                  usedFilters={usedFilters}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="rounded-[16px] border border-border bg-muted/20 p-4">
        <button
          type="button"
          onClick={() => setCustomCityOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div>
            <h3 className="text-sm font-semibold text-foreground">Need another city?</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Type any city in USA or Canada and we&apos;ll generate a clean location prompt for it.
            </p>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              customCityOpen ? "rotate-180" : ""
            )}
          />
        </button>

        {selectedCustom && !customCityOpen ? (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-background px-3 py-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {selectedCustom.cityName}, {selectedCustom.countryName}
          </div>
        ) : null}

        {customCityOpen ? (
          <div className="mt-4 space-y-3">
            <FilterSelect
              label="Custom city country"
              value={effectiveCustomCountry}
              onValueChange={(value) => {
                if (!value) return;
                setCustomCountry(value);
              }}
            >
              {countries.map((country) => (
                <SelectItem key={`custom-${country.slug}`} value={country.slug}>
                  {country.name}
                </SelectItem>
              ))}
            </FilterSelect>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="text"
                value={customCity}
                onChange={(event) => setCustomCity(event.target.value)}
                placeholder={effectiveCustomCountry === "canada" ? "Example: Quebec City" : "Example: Austin"}
                className="h-11 rounded-[14px] bg-background"
              />
              <button
                type="button"
                disabled={!parsedCustom}
                onClick={() => {
                  if (!customId || !parsedCustom) return;
                  onSelect(customId, {
                    countrySlug: parsedCustom.countrySlug,
                    citySlug: parsedCustom.citySlug,
                    groupSlug: null,
                    tagSlugs: [],
                    query: query.trim() || trimmedCustomCity,
                    sort: null,
                    usedSearch: Boolean(query.trim()),
                    usedFilters: usedFilters || Boolean(trimmedCustomCity),
                    usedSort: false,
                    selectionSource: "manual",
                  });
                }}
                className={cn(
                  "rounded-[14px] px-4 py-2.5 text-sm font-medium transition-colors sm:min-w-[144px]",
                  parsedCustom
                    ? "bg-foreground text-background hover:opacity-90"
                    : "cursor-not-allowed bg-muted text-muted-foreground"
                )}
              >
                Use custom city
              </button>
            </div>
            {selectedCustom ? (
              <p className="text-xs text-muted-foreground">
                Selected custom city: {selectedCustom.cityName}, {selectedCustom.countryName}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>

      {!hasResults ? (
        <p className="text-sm text-muted-foreground">
          No curated locations match your search. Use the custom city box above.
        </p>
      ) : null}
    </div>
  );
}
