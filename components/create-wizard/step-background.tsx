"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  getLocationCatalogEntry,
  getLocationCityPriority,
  parseCustomLocationId,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Sentinel values for the city Select (not real country:city keys). */
const KEEP_SAME_CITY_KEY = "__keep_same_location__";
const STUDIO_CITY_KEY = "__studio_location__";
const STUDIO_LOCATION_ID = "studio";

function buildKeepSameSelectionMeta(): LocationSelectionMeta {
  return {
    countrySlug: null,
    citySlug: null,
    groupSlug: null,
    tagSlugs: [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

function buildStudioSelectionMeta(): LocationSelectionMeta {
  const entry = getLocationCatalogEntry(STUDIO_LOCATION_ID);
  return {
    countrySlug: entry?.countrySlug ?? "usa",
    citySlug: entry?.citySlug ?? "miami",
    groupSlug: entry?.groupSlug ?? "studio",
    tagSlugs: entry?.tags ?? ["studio"],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

type CityOption = {
  slug: string;
  name: string;
  stateName?: string;
  countrySlug: string;
  countryName: string;
};

const STATE_ABBREVIATIONS: Record<string, string> = {
  Alabama: "AL",
  Alaska: "AK",
  Alberta: "AB",
  Arizona: "AZ",
  Arkansas: "AR",
  "British Columbia": "BC",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  "District of Columbia": "DC",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Manitoba: "MB",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Brunswick": "NB",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "Newfoundland and Labrador": "NL",
  "North Carolina": "NC",
  "North Dakota": "ND",
  "Northwest Territories": "NT",
  "Nova Scotia": "NS",
  Nunavut: "NU",
  Ohio: "OH",
  Ontario: "ON",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Prince Edward Island": "PE",
  Quebec: "QC",
  "Rhode Island": "RI",
  Saskatchewan: "SK",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
  Yukon: "YT",
};

const CITY_SEARCH_ALIASES: Record<string, string[]> = {
  "usa:atlanta": ["GA"],
  "canada:calgary": ["AB"],
  "usa:chicago": ["IL"],
  "usa:coral-gables": ["FL"],
  "usa:dallas": ["TX"],
  "canada:edmonton": ["AB"],
  "usa:houston": ["TX"],
  "usa:las-vegas": ["NV"],
  "usa:los-angeles": ["CA"],
  "usa:miami": ["FL"],
  "usa:miami-beach": ["FL"],
  "canada:montreal": ["QC"],
  "usa:new-york": ["NY"],
  "usa:orlando": ["FL"],
  "canada:ottawa": ["ON"],
  "usa:phoenix": ["AZ"],
  "usa:san-diego": ["CA"],
  "usa:san-francisco": ["CA"],
  "usa:seattle": ["WA"],
  "canada:toronto": ["ON"],
  "canada:vancouver": ["BC"],
};

function getStateAbbreviation(stateName: string | null | undefined) {
  if (!stateName) return null;
  return STATE_ABBREVIATIONS[stateName] ?? null;
}

function getCitySearchTerms(city: CityOption) {
  const stateAbbreviation = getStateAbbreviation(city.stateName);
  const aliases = CITY_SEARCH_ALIASES[`${city.countrySlug}:${city.slug}`] ?? [];

  return [city.name, city.stateName, stateAbbreviation, city.countryName, city.slug, ...aliases]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function matchesSearch(option: LocationPickerOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const stateAbbreviation = getStateAbbreviation(option.stateName);
  const cityAliases =
    option.countrySlug && option.citySlug
      ? CITY_SEARCH_ALIASES[`${option.countrySlug}:${option.citySlug}`] ?? []
      : [];

  const haystack = [
    option.label,
    option.desc,
    option.countryName,
    option.stateName,
    stateAbbreviation,
    option.cityName,
    option.groupName,
    option.neighborhoodName,
    option.spotName,
    option.id.replaceAll("_", " "),
    option.citySlug?.replaceAll("-", " "),
    option.neighborhoodSlug?.replaceAll("-", " "),
    option.spotSlug?.replaceAll("-", " "),
    ...cityAliases,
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
  return getCitySearchTerms(city).includes(q);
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

function sortCities(a: CityOption, b: CityOption) {
  return (
    getLocationCityPriority(a.countrySlug, a.slug) - getLocationCityPriority(b.countrySlug, b.slug) ||
    a.name.localeCompare(b.name) ||
    (a.stateName ?? "").localeCompare(b.stateName ?? "") ||
    a.countryName.localeCompare(b.countryName)
  );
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
  const stateAbbreviation = getStateAbbreviation(option.stateName);
  const locationParts = [option.cityName, stateAbbreviation ?? option.stateName, option.countryName].filter(Boolean);

  if (option.kind === "spot" && option.neighborhoodName) {
    return [option.neighborhoodName, ...locationParts].join(", ");
  }

  return locationParts.join(", ");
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
  const hasPreviewImage = Boolean(option.previewImage);

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query, usedFilters))}
      className={cn(
        "flex min-h-[112px] min-w-0 flex-col items-start gap-3 overflow-hidden rounded-[16px] border-2 text-left transition-all",
        isSelected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted"
      )}
    >
      {hasPreviewImage ? (
        <div className="relative h-36 w-full overflow-hidden">
          <Image
            src={option.previewImage!}
            alt={`${option.label} preview`}
            fill
            sizes="(min-width: 640px) 280px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
        </div>
      ) : (
        <div className="px-4 pt-4">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
              isSelected ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      )}
      <div className="min-w-0 w-full px-4 pb-4">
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

function getCityKey(city: CityOption) {
  return `${city.countrySlug}:${city.slug}`;
}

function getCityGroupLabel(city: CityOption) {
  return city.countryName;
}

function getCityDisplayLabel(city: CityOption) {
  const suffix = [getStateAbbreviation(city.stateName) ?? city.stateName].filter(Boolean).join(", ");
  return suffix ? `${city.name}, ${suffix}` : city.name;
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
  const [activeCityKey, setActiveCityKey] = useState<string | null>(null);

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
        stateName: option.stateName,
        countrySlug: option.countrySlug,
        countryName: option.countryName,
      });
    }

    return [...map.values()].sort(sortCities);
  }, [locationOptions]);

  const selectedCityKey =
    selected === KEEP_BACKGROUND_ID
      ? KEEP_SAME_CITY_KEY
      : selected === STUDIO_LOCATION_ID
        ? STUDIO_CITY_KEY
        : selectedCustom != null
          ? `${selectedCustom.countrySlug}:${selectedCustom.citySlug}`
          : selectedOption?.countrySlug && selectedOption.citySlug && selectedOption.id !== KEEP_BACKGROUND_ID
            ? `${selectedOption.countrySlug}:${selectedOption.citySlug}`
            : "";

  const cityResults = useMemo(() => {
    return query.trim() ? cities.filter((city) => matchesCitySearch(city, query)) : cities;
  }, [cities, query]);

  const groupedCityResults = useMemo(() => {
    const groups = new Map<string, CityOption[]>();

    for (const city of cityResults) {
      const label = getCityGroupLabel(city);
      const existing = groups.get(label);
      if (existing) existing.push(city);
      else groups.set(label, [city]);
    }

    return [...groups.entries()].map(([label, entries]) => ({
      label,
      entries,
    }));
  }, [cityResults]);

  const fallbackCityKey = cityResults[0] ? getCityKey(cityResults[0]) : "";
  const effectiveCityKey = activeCityKey === null ? selectedCityKey || fallbackCityKey : activeCityKey || fallbackCityKey;

  const handleCitySelect = (value: string | null) => {
    if (value == null) return;
    if (value === KEEP_SAME_CITY_KEY) {
      onSelect(KEEP_BACKGROUND_ID, buildKeepSameSelectionMeta());
      setActiveCityKey(KEEP_SAME_CITY_KEY);
      return;
    }
    if (value === STUDIO_CITY_KEY) {
      onSelect(STUDIO_LOCATION_ID, buildStudioSelectionMeta());
      setActiveCityKey(STUDIO_CITY_KEY);
      return;
    }
    setActiveCityKey(value);
  };

  const activeCity =
    effectiveCityKey === KEEP_SAME_CITY_KEY || effectiveCityKey === STUDIO_CITY_KEY
      ? null
      : cities.find((city) => getCityKey(city) === effectiveCityKey) ?? null;

  const placeOptions = useMemo(() => {
    const base = locationOptions;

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
  }, [activeCity, locationOptions, query]);

  const usedFilters = Boolean(query.trim()) || Boolean(activeCity);

  return (
    <div className="flex w-full min-w-0 max-w-full flex-1 flex-col gap-5 overflow-x-hidden text-left">
      <p className="text-sm text-muted-foreground">Pick a city, then tap the background you want.</p>

      <section className="min-w-0 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search country, state, city, or place"
            aria-label="Search locations"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 rounded-[14px] bg-background pl-9 pr-4"
          />
        </div>
      </section>

      <section className="min-w-0 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Pick a city</h3>
          <p className="text-xs text-muted-foreground">
            {query.trim() ? "Matching cities" : "Open the dropdown and pick one"}
          </p>
        </div>

        {cities.length > 0 ? (
          <Select
            value={effectiveCityKey || KEEP_SAME_CITY_KEY}
            onValueChange={handleCitySelect}
          >
            <SelectTrigger className="h-11 w-full rounded-[14px] bg-background px-4 text-left">
              <SelectValue>
                {effectiveCityKey === KEEP_SAME_CITY_KEY || selected === KEEP_BACKGROUND_ID
                  ? "Keep same location"
                  : effectiveCityKey === STUDIO_CITY_KEY || selected === STUDIO_LOCATION_ID
                    ? "Studio"
                    : activeCity
                      ? getCityDisplayLabel(activeCity)
                      : "Pick a city"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-80">
              <SelectGroup>
                <SelectLabel>Quick picks</SelectLabel>
                <SelectItem value={KEEP_SAME_CITY_KEY}>Keep same location</SelectItem>
                <SelectItem value={STUDIO_CITY_KEY}>Studio</SelectItem>
              </SelectGroup>
              {groupedCityResults.length > 0 ? <SelectSeparator /> : null}
              {groupedCityResults.map((group) => (
                <SelectGroup key={group.label}>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.entries.map((city) => (
                    <SelectItem key={getCityKey(city)} value={getCityKey(city)}>
                      {getCityDisplayLabel(city)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <p className="text-sm text-muted-foreground">No cities match that search.</p>
        )}
      </section>

      <section className="min-w-0 space-y-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">
            {activeCity ? `Pick a place in ${activeCity.name}` : query.trim() ? "Matching places" : "Pick a place"}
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
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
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
              : "No places available for that city."}
          </p>
        )}
      </section>
    </div>
  );
}
