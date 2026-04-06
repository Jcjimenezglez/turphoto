"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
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

type LocationFilterTab = "all" | "neighborhoods" | "iconic_spots" | "spots";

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

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query, usedFilters))}
      className={cn(
        "flex min-h-[88px] flex-col items-start gap-2 rounded-[16px] border px-4 py-3 text-left transition-all",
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
              <Image src={previewImage} alt="" fill className="object-cover" sizes="64px" />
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
        {option.cityName ? (
          <span
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-medium",
              isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
            )}
          >
            {option.cityName}
            {option.countryName ? `, ${option.countryName}` : ""}
          </span>
        ) : null}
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
  const [filterTab, setFilterTab] = useState<LocationFilterTab>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [showAllCities, setShowAllCities] = useState(false);
  const [customCountry, setCustomCountry] = useState<string>("usa");
  const [customCity, setCustomCity] = useState("");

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
    const allowedCountries =
      countryFilter === "all"
        ? Object.keys(POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY)
        : [countryFilter];
    return citiesForCountry.filter((city) => {
      const popular = POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[city.countrySlug] ?? [];
      return allowedCountries.includes(city.countrySlug) && popular.includes(city.slug);
    });
  }, [citiesForCountry, countryFilter]);
  const effectiveCustomCountry = countryFilter === "all" ? customCountry : countryFilter;
  const effectiveCityFilter =
    cityFilter !== "all" && !citiesForCountry.some((city) => city.slug === cityFilter) ? "all" : cityFilter;
  const hasSearch = Boolean(query.trim());
  const hasExplicitCountryFilter = countryFilter !== "all";
  const hasExplicitCityFilter = effectiveCityFilter !== "all";
  const shouldCondenseCityList = !hasSearch && !hasExplicitCityFilter && !showAllCities;
  const visibleCitiesForCountry = useMemo(() => {
    if (!shouldCondenseCityList) return citiesForCountry;
    const popularSlugs = new Set(
      (POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[countryFilter] ??
        POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY.usa.concat(POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY.canada))
    );
    const popularCities = citiesForCountry.filter((city) => popularSlugs.has(city.slug));
    if (hasExplicitCountryFilter) return popularCities;
    return popularCities.slice(0, 10);
  }, [citiesForCountry, shouldCondenseCityList, countryFilter, hasExplicitCountryFilter]);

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
    if (hasSearch || hasExplicitCityFilter || showAllCities) return sections;
    const popularSlugs = new Set(
      countryFilter === "all"
        ? [
            ...POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY.usa,
            ...POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY.canada,
          ]
        : (POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[countryFilter] ?? [])
    );
    const filtered = sections.filter((section) => popularSlugs.has(section.citySlug));
    if (filtered.length > 0) return filtered;
    return sections;
  }, [sections, hasSearch, hasExplicitCityFilter, showAllCities, countryFilter]);

  const filterTabs = getFilterTabs(
    filteredBaseOptions.length,
    neighborhoods.length,
    iconicSpots.length,
    spots.length
  );
  const featuredSpotLimit = effectiveCityFilter !== "all" ? 6 : countryFilter !== "all" ? 8 : 10;
  const featuredSpotPicks = featuredSpots.slice(0, featuredSpotLimit);
  const featuredSpotIds = new Set(featuredSpotPicks.map((option) => option.id));
  const visibleSectionsWithoutFeatured =
    filterTab === "neighborhoods" || featuredSpotPicks.length === 0
      ? visibleSections
      : visibleSections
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

  const hasResults = Boolean(keepSame) || visibleSections.some((section) => section.items.length > 0);

  return (
    <div className="flex flex-1 flex-col gap-5 text-left">
      <div className="space-y-2">
        <p className="text-sm text-foreground">
          Pick a curated location in USA or Canada, or use your own city if it is not in the list.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search by city, neighborhood, spot, state, or country"
          aria-label="Search locations"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-[12px] border border-border bg-muted/30 py-2.5 pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Country</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCountryFilter("all");
              setCityFilter("all");
              setShowAllCities(false);
            }}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              countryFilter === "all"
                ? "bg-foreground text-background"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            )}
          >
            All countries
          </button>
          {countries.map((country) => (
            <button
              key={country.slug}
              type="button"
              onClick={() => {
                setCountryFilter(country.slug);
                setCityFilter("all");
                setShowAllCities(false);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                countryFilter === country.slug
                  ? "bg-foreground text-background"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              )}
            >
              {country.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Popular cities</p>
        <div className="flex flex-wrap gap-1.5">
          {popularCitiesForCountry.map((city) => (
            <button
              key={`popular-${city.countrySlug}:${city.slug}`}
              type="button"
              onClick={() => {
                setCountryFilter(city.countrySlug);
                setCityFilter(city.slug);
                setShowAllCities(false);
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

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">City</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCityFilter("all");
            }}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                effectiveCityFilter === "all"
                ? "bg-foreground text-background"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            )}
          >
            All cities
          </button>
          {visibleCitiesForCountry.map((city) => (
            <button
              key={`${city.countrySlug}:${city.slug}`}
              type="button"
              onClick={() => {
                setCityFilter(city.slug);
                setShowAllCities(false);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                effectiveCityFilter === city.slug
                  ? "bg-foreground text-background"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              )}
            >
              {city.name}
            </button>
          ))}
          {shouldCondenseCityList && citiesForCountry.length > visibleCitiesForCountry.length ? (
            <button
              type="button"
              onClick={() => setShowAllCities(true)}
              className="rounded-full px-3 py-1.5 text-sm font-medium bg-muted/50 text-muted-foreground hover:bg-muted"
            >
              More cities
            </button>
          ) : null}
          {showAllCities && citiesForCountry.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowAllCities(false)}
              className="rounded-full px-3 py-1.5 text-sm font-medium bg-muted/50 text-muted-foreground hover:bg-muted"
            >
              Less cities
            </button>
          ) : null}
        </div>
        {!hasSearch && !hasExplicitCityFilter && !showAllCities ? (
          <p className="text-xs text-muted-foreground">
            Showing the most important cities first. Use search or “More cities” for secondary markets.
          </p>
        ) : null}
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

      <section className="rounded-[16px] border border-border bg-muted/20 p-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">Can&apos;t find your city?</h3>
          <p className="text-xs text-muted-foreground">
            Type any city in USA or Canada and we&apos;ll generate a clean location prompt for it.
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {countries.map((country) => (
            <button
              key={`custom-${country.slug}`}
              type="button"
              onClick={() => {
                setCustomCountry(country.slug);
                setCountryFilter(country.slug);
                setCityFilter("all");
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                effectiveCustomCountry === country.slug
                  ? "bg-foreground text-background"
                  : "bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {country.name}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={customCity}
            onChange={(event) => setCustomCity(event.target.value)}
            placeholder={effectiveCustomCountry === "canada" ? "Example: Quebec City" : "Example: Austin"}
            className="min-w-0 flex-1 rounded-[12px] border border-border bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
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
              "rounded-[12px] px-4 py-2.5 text-sm font-medium transition-colors",
              parsedCustom
                ? "bg-foreground text-background hover:opacity-90"
                : "cursor-not-allowed bg-muted text-muted-foreground"
            )}
          >
            Use custom city
          </button>
        </div>
        {selectedCustom ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Selected custom city: {selectedCustom.cityName}, {selectedCustom.countryName}
          </p>
        ) : null}
      </section>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto pb-2">
        {keepSame ? (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Quick pick</h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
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
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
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

        {visibleSectionsWithoutFeatured.map((section) => (
          <section key={section.key}>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              {section.title}
              <span className="ml-2 font-normal text-muted-foreground/80">({section.items.length})</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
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

      {!hasResults ? (
        <p className="text-sm text-muted-foreground">
          No curated locations match your search. Use the custom city box above.
        </p>
      ) : null}
    </div>
  );
}
