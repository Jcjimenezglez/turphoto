"use client";

import { useMemo, useState } from "react";
import { ChevronDown, MapPin, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  buildCustomLocationId,
  getLocationCityPriority,
  parseCustomLocationId,
  POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";
import { Input } from "@/components/ui/input";

type CountryFilter = "all" | "usa" | "canada";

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

function matchesCitySearch(city: CityOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  return [city.name, city.countryName, city.slug]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(q);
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

function sortLocations(a: LocationPickerOption, b: LocationPickerOption) {
  const cityPriority =
    getLocationCityPriority(a.countrySlug, a.citySlug) - getLocationCityPriority(b.countrySlug, b.citySlug);

  return (
    Number(b.featured) - Number(a.featured) ||
    Number(b.iconic) - Number(a.iconic) ||
    cityPriority ||
    (a.countryName ?? "").localeCompare(b.countryName ?? "") ||
    (a.cityName ?? "").localeCompare(b.cityName ?? "") ||
    (a.neighborhoodName ?? "").localeCompare(b.neighborhoodName ?? "") ||
    a.label.localeCompare(b.label)
  );
}

function getOptionHint(option: LocationPickerOption) {
  if (option.id === KEEP_BACKGROUND_ID) return "Use your photo";
  if (option.kind === "spot" && option.neighborhoodName) return option.neighborhoodName;
  if (option.cityName && option.countryName) return `${option.cityName}, ${option.countryName}`;
  return option.cityName ?? option.countryName ?? "";
}

function ChoiceButton({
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
  const hint = getOptionHint(option);

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query, usedFilters))}
      className={cn(
        "flex min-h-[88px] items-center gap-3 rounded-[16px] border-2 px-4 py-4 text-left transition-all",
        isSelected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted"
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight">{option.label}</p>
        {hint ? (
          <p className={cn("mt-1 text-xs", isSelected ? "text-background/80" : "text-muted-foreground")}>
            {hint}
          </p>
        ) : null}
      </div>
    </button>
  );
}

function CityButton({
  city,
  active,
  onSelect,
}: {
  city: CityOption;
  active: boolean;
  onSelect: (city: CityOption) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(city)}
      className={cn(
        "flex min-h-[72px] flex-col items-start justify-center rounded-[16px] border-2 px-4 py-3 text-left transition-all",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted"
      )}
    >
      <span className="text-sm font-semibold leading-tight">{city.name}</span>
      <span className={cn("mt-1 text-xs", active ? "text-background/80" : "text-muted-foreground")}>
        {city.countryName}
      </span>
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
  const [countryFilter, setCountryFilter] = useState<CountryFilter>("all");
  const [activeCityKey, setActiveCityKey] = useState<string | null>(null);
  const [customCountry, setCustomCountry] = useState<"usa" | "canada">("usa");
  const [customCity, setCustomCity] = useState("");
  const [customCityOpen, setCustomCityOpen] = useState(false);

  const keepSame = useMemo(() => options.find((option) => option.id === KEEP_BACKGROUND_ID), [options]);
  const selectedOption = useMemo(() => options.find((option) => option.id === selected) ?? null, [options, selected]);
  const selectedCustom = useMemo(() => parseCustomLocationId(selected), [selected]);

  const locationOptions = useMemo(
    () =>
      options
        .filter((option) => option.id !== KEEP_BACKGROUND_ID)
        .filter((option) => option.id !== "studio")
        .sort(sortLocations),
    [options]
  );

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

  const selectedCityKey =
    selectedCustom != null
      ? `${selectedCustom.countrySlug}:${selectedCustom.citySlug}`
      : selectedOption?.countrySlug && selectedOption.citySlug && selectedOption.id !== KEEP_BACKGROUND_ID
        ? `${selectedOption.countrySlug}:${selectedOption.citySlug}`
        : "";

  const effectiveCityKey = activeCityKey === null ? selectedCityKey : activeCityKey;

  const visibleCities = useMemo(
    () => cities.filter((city) => countryFilter === "all" || city.countrySlug === countryFilter),
    [cities, countryFilter]
  );

  const popularCities = useMemo(
    () =>
      visibleCities.filter((city) => {
        const popular = POPULAR_LOCATION_CITY_SLUGS_BY_COUNTRY[city.countrySlug] ?? [];
        return popular.includes(city.slug);
      }),
    [visibleCities]
  );

  const cityResults = useMemo(() => {
    const base = query.trim() ? visibleCities.filter((city) => matchesCitySearch(city, query)) : popularCities;
    return base.slice(0, query.trim() ? 12 : 10);
  }, [popularCities, query, visibleCities]);

  const activeCity =
    visibleCities.find((city) => `${city.countrySlug}:${city.slug}` === effectiveCityKey) ??
    cities.find((city) => `${city.countrySlug}:${city.slug}` === effectiveCityKey) ??
    null;

  const placeOptions = useMemo(() => {
    const base = locationOptions.filter((option) => countryFilter === "all" || option.countrySlug === countryFilter);

    if (activeCity) {
      return base
        .filter((option) => option.citySlug === activeCity.slug && option.countrySlug === activeCity.countrySlug)
        .filter((option) => matchesSearch(option, query))
        .sort(sortLocations);
    }

    if (query.trim()) {
      return base.filter((option) => matchesSearch(option, query)).sort(sortLocations).slice(0, 12);
    }

    return [];
  }, [activeCity, countryFilter, locationOptions, query]);

  const usedFilters = Boolean(query.trim()) || countryFilter !== "all" || Boolean(activeCity);
  const trimmedCustomCity = customCity.trim();
  const customId = trimmedCustomCity ? buildCustomLocationId(customCountry, trimmedCustomCity) : null;
  const parsedCustom = customId ? parseCustomLocationId(customId) : null;

  return (
    <div className="flex flex-1 flex-col gap-5 text-left">
      <p className="text-sm text-muted-foreground">Pick a city, then tap the background you want.</p>

      {keepSame ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Quick pick</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ChoiceButton
              option={keepSame}
              selected={selected}
              query={query}
              usedFilters={usedFilters}
              onSelect={onSelect}
            />
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search city or place"
            aria-label="Search locations"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 rounded-[14px] bg-background pl-9 pr-4"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "usa", label: "USA" },
            { id: "canada", label: "Canada" },
          ].map((country) => {
            const isActive = countryFilter === country.id;

            return (
              <button
                key={country.id}
                type="button"
                onClick={() => {
                  setCountryFilter(country.id as CountryFilter);
                  setActiveCityKey("");
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  isActive
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {country.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Choose a city</h3>
            <p className="text-xs text-muted-foreground">
              {query.trim() ? "Search results" : "Popular cities first"}
            </p>
          </div>
          {activeCity ? (
            <button
              type="button"
              onClick={() => setActiveCityKey("")}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Clear city
            </button>
          ) : null}
        </div>

        {cityResults.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {cityResults.map((city) => (
              <CityButton
                key={`${city.countrySlug}:${city.slug}`}
                city={city}
                active={effectiveCityKey === `${city.countrySlug}:${city.slug}`}
                onSelect={(nextCity) => {
                  setActiveCityKey(`${nextCity.countrySlug}:${nextCity.slug}`);
                }}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No cities match that search.</p>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {activeCity ? `Choose a place in ${activeCity.name}` : query.trim() ? "Matching places" : "Choose a place"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {activeCity
              ? "Tap the one you want."
              : query.trim()
                ? "Pick the best match."
                : "Start with a city above."}
          </p>
        </div>

        {placeOptions.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {placeOptions.map((option) => (
              <ChoiceButton
                key={option.id}
                option={option}
                selected={selected}
                query={query}
                usedFilters={usedFilters}
                onSelect={onSelect}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {query.trim()
              ? "No places match that search."
              : "Pick a city first to see the available places."}
          </p>
        )}
      </section>

      <section className="rounded-[16px] border border-border bg-muted/20 p-4">
        <button
          type="button"
          onClick={() => setCustomCityOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div>
            <h3 className="text-sm font-semibold text-foreground">Use another city</h3>
            <p className="mt-1 text-xs text-muted-foreground">Type any city in USA or Canada.</p>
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
            <div className="flex flex-wrap gap-2">
              {[
                { id: "usa", label: "USA" },
                { id: "canada", label: "Canada" },
              ].map((country) => {
                const isActive = customCountry === country.id;

                return (
                  <button
                    key={country.id}
                    type="button"
                    onClick={() => setCustomCountry(country.id as "usa" | "canada")}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition-colors",
                      isActive
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    {country.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="text"
                value={customCity}
                onChange={(event) => setCustomCity(event.target.value)}
                placeholder={customCountry === "canada" ? "Example: Quebec City" : "Example: Austin"}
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
                Use city
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
