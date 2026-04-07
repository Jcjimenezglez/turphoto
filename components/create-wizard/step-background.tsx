"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  getLocationCityPriority,
  parseCustomLocationId,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";
import { Input } from "@/components/ui/input";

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

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id, buildSelectionMeta(option, query, usedFilters))}
      className={cn(
        "flex min-h-[112px] min-w-0 flex-col items-start gap-3 overflow-hidden rounded-[16px] border-2 px-4 py-4 text-left transition-all",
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
      <div className="min-w-0 w-full">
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
        "flex min-w-[132px] shrink-0 flex-col items-start justify-start gap-3 overflow-hidden rounded-[14px] border-2 px-4 py-3 text-left transition-all snap-start",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted"
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          active ? "bg-background/15 text-background" : "bg-background text-muted-foreground"
        )}
      >
        <MapPin className="h-5 w-5" />
      </div>
      <div className="min-w-0 w-full">
        <span className="block text-sm font-semibold leading-tight">{city.name}</span>
        <span className={cn("mt-1 block text-xs", active ? "text-background/80" : "text-muted-foreground")}>
          {[getStateAbbreviation(city.stateName) ?? city.stateName, city.countryName].filter(Boolean).join(", ")}
        </span>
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
  const [activeCityKey, setActiveCityKey] = useState<string | null>(null);
  const cityScrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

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
    selectedCustom != null
      ? `${selectedCustom.countrySlug}:${selectedCustom.citySlug}`
      : selectedOption?.countrySlug && selectedOption.citySlug && selectedOption.id !== KEEP_BACKGROUND_ID
        ? `${selectedOption.countrySlug}:${selectedOption.citySlug}`
        : "";

  const cityResults = useMemo(() => {
    return query.trim() ? cities.filter((city) => matchesCitySearch(city, query)) : cities;
  }, [cities, query]);

  const fallbackCityKey = cityResults[0] ? `${cityResults[0].countrySlug}:${cityResults[0].slug}` : "";
  const effectiveCityKey = activeCityKey === null ? selectedCityKey || fallbackCityKey : activeCityKey || fallbackCityKey;

  const activeCity =
    cities.find((city) => `${city.countrySlug}:${city.slug}` === effectiveCityKey) ??
    null;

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

  useEffect(() => {
    const node = cityScrollerRef.current;
    if (!node) return;

    const updateScrollState = () => {
      const maxScrollLeft = node.scrollWidth - node.clientWidth;
      setCanScrollLeft(node.scrollLeft > 8);
      setCanScrollRight(maxScrollLeft - node.scrollLeft > 8);
    };

    updateScrollState();
    node.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      node.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [cityResults]);

  const scrollCities = (direction: "left" | "right") => {
    const node = cityScrollerRef.current;
    if (!node) return;

    const amount = Math.max(220, Math.floor(node.clientWidth * 0.8));
    node.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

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
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Choose a city</h3>
            <p className="text-xs text-muted-foreground">{query.trim() ? "Matching cities" : "Swipe left or right"}</p>
          </div>
          <div className="flex items-center gap-2">
            {canScrollLeft ? (
              <button
                type="button"
                onClick={() => scrollCities("left")}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Scroll cities left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            ) : null}
            {canScrollRight ? (
              <button
                type="button"
                onClick={() => scrollCities("right")}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Scroll cities right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {cityResults.length > 0 ? (
          <div
            ref={cityScrollerRef}
            className="w-full min-w-0 max-w-full overflow-x-auto pb-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="inline-flex min-w-max snap-x gap-3">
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
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No cities match that search.</p>
        )}
      </section>

      <section className="min-w-0 space-y-3">
        <div className="min-w-0">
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
