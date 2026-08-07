"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ImageIcon, LayoutGrid, MapPin, Palette, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { KEEP_BACKGROUND_ID } from "@/lib/create-options";
import type { LocationPickerOption } from "@/lib/create-options";
import {
  buildColorBackgroundId,
  isColorBackgroundId,
  parseColorBackgroundHex,
  resolveBackgroundCategory,
  STUDIO_BLACK_LOCATION_ID,
  STUDIO_LOCATION_ID,
  TRANSPARENT_BACKGROUND_ID,
  type BackgroundCategory,
} from "@/lib/background-modes";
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
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type StudioOptionId = typeof STUDIO_LOCATION_ID | typeof STUDIO_BLACK_LOCATION_ID;

type StudioOption = {
  id: StudioOptionId;
  label: string;
  description: string;
};

const STUDIO_OPTIONS: StudioOption[] = [
  {
    id: STUDIO_LOCATION_ID,
    label: "White studio",
    description: "Marketplace-ready white seamless background.",
  },
  {
    id: STUDIO_BLACK_LOCATION_ID,
    label: "Black studio",
    description: "Premium high-contrast black background.",
  },
];

const COLOR_SWATCHES = [
  { hex: "#FFFFFF", label: "White" },
  { hex: "#F5F5F5", label: "Light gray" },
  { hex: "#E5E5E5", label: "Gray" },
  { hex: "#1A1A1A", label: "Near black" },
  { hex: "#0B1F3A", label: "Navy" },
  { hex: "#1F4E3D", label: "Forest" },
  { hex: "#6B2D5C", label: "Plum" },
  { hex: "#C4A574", label: "Sand" },
] as const;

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

function buildStudioSelectionMeta(locationId: string = STUDIO_LOCATION_ID): LocationSelectionMeta {
  const entry = getLocationCatalogEntry(locationId);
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

function buildColorSelectionMeta(hex: string): LocationSelectionMeta {
  return {
    countrySlug: null,
    citySlug: null,
    groupSlug: "color",
    tagSlugs: ["color", hex.toLowerCase()],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}

function buildTransparentSelectionMeta(): LocationSelectionMeta {
  return {
    countrySlug: null,
    citySlug: null,
    groupSlug: "transparent",
    tagSlugs: ["transparent", "png"],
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
  selected: string | null;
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

function CategoryTab({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof MapPin;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] px-3 py-2 text-xs font-semibold transition-colors touch-manipulation",
        active
          ? "bg-foreground text-background"
          : "bg-muted/50 text-foreground hover:bg-muted"
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {label}
    </button>
  );
}

function ModeCard({
  selected,
  onClick,
  title,
  description,
  icon: Icon,
  disabled,
  badge,
  swatch,
}: {
  selected: boolean;
  onClick?: () => void;
  title: string;
  description: string;
  icon?: typeof ImageIcon;
  disabled?: boolean;
  badge?: string;
  swatch?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative flex min-h-[96px] flex-col items-start gap-2 rounded-[16px] border-2 p-4 text-left transition-all",
        selected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-muted/30 text-foreground hover:bg-muted",
        disabled && "cursor-not-allowed opacity-55 hover:bg-muted/30"
      )}
    >
      {badge ? (
        <span
          className={cn(
            "absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            selected ? "bg-background/20 text-background" : "bg-muted text-muted-foreground"
          )}
        >
          {badge}
        </span>
      ) : null}
      {swatch ? (
        <span
          className="h-8 w-8 rounded-full border border-black/10"
          style={{ backgroundColor: swatch }}
          aria-hidden
        />
      ) : Icon ? (
        <Icon className={cn("h-5 w-5", selected ? "text-background" : "text-muted-foreground")} />
      ) : null}
      <div>
        <p className="text-sm font-semibold leading-tight">{title}</p>
        <p className={cn("mt-1 text-xs", selected ? "text-background/80" : "text-muted-foreground")}>
          {description}
        </p>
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

const CATEGORIES: { id: BackgroundCategory; label: string; icon: typeof MapPin }[] = [
  { id: "keep", label: "Keep same", icon: ImageIcon },
  { id: "studio", label: "Studio", icon: LayoutGrid },
  { id: "locations", label: "Locations", icon: MapPin },
  { id: "color", label: "Color", icon: Palette },
  { id: "transparent", label: "No background", icon: Sparkles },
];

export function StepBackground({
  options,
  selected,
  onSelect,
  enableBlackStudio = false,
  enableColorBackground = false,
  enableTransparentBackground = false,
}: {
  options: LocationPickerOption[];
  selected: string | null;
  onSelect: (id: string, meta?: LocationSelectionMeta) => void;
  enableBlackStudio?: boolean;
  enableColorBackground?: boolean;
  enableTransparentBackground?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [activeCityKey, setActiveCityKey] = useState<string | null>(null);
  const [customHex, setCustomHex] = useState(() => parseColorBackgroundHex(selected) ?? "#F5F5F5");
  const [category, setCategory] = useState<BackgroundCategory>(() => resolveBackgroundCategory(selected));

  const selectedOption = useMemo(() => options.find((option) => option.id === selected) ?? null, [options, selected]);
  const selectedCustom = useMemo(() => (selected ? parseCustomLocationId(selected) : null), [selected]);
  const selectedColorHex = parseColorBackgroundHex(selected);

  const locationOptions = useMemo(
    () =>
      options
        .filter((option) => option.id !== KEEP_BACKGROUND_ID)
        .filter((option) => option.id !== "studio" && option.id !== STUDIO_BLACK_LOCATION_ID)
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
      : selectedOption?.countrySlug && selectedOption.citySlug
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
  const effectiveCityKey =
    category === "locations"
      ? activeCityKey === null
        ? selectedCityKey || fallbackCityKey
        : activeCityKey || fallbackCityKey
      : "";

  const handleCitySelect = (value: string | null) => {
    if (value == null) return;
    setActiveCityKey(value);
  };

  const activeCity = cities.find((city) => getCityKey(city) === effectiveCityKey) ?? null;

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

  const applyColor = (hex: string) => {
    const normalized = hex.startsWith("#") ? hex.toUpperCase() : `#${hex.toUpperCase()}`;
    if (!/^#[0-9A-F]{6}$/.test(normalized)) return;
    setCustomHex(normalized);
    onSelect(buildColorBackgroundId(normalized), buildColorSelectionMeta(normalized));
  };

  return (
    <div className="flex w-full min-w-0 max-w-full flex-1 flex-col gap-5 overflow-x-hidden text-left">
      <p className="text-sm text-muted-foreground">
        Choose keep same, studio, a real location, a solid color, or a transparent PNG cutout.
      </p>

      <div className="flex min-w-0 flex-wrap gap-2">
        {CATEGORIES.map((entry) => (
          <CategoryTab
            key={entry.id}
            active={category === entry.id}
            onClick={() => setCategory(entry.id)}
            icon={entry.icon}
            label={entry.label}
          />
        ))}
      </div>

      {category === "keep" ? (
        <section className="min-w-0 space-y-3">
          <ModeCard
            selected={selected === KEEP_BACKGROUND_ID}
            onClick={() => onSelect(KEEP_BACKGROUND_ID, buildKeepSameSelectionMeta())}
            title="Keep same background"
            description="Clean up the photo in place without swapping the scene."
            icon={ImageIcon}
          />
        </section>
      ) : null}

      {category === "studio" ? (
        <section className="min-w-0 space-y-3">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            {STUDIO_OPTIONS.map((option) => {
              const enabled = option.id !== STUDIO_BLACK_LOCATION_ID || enableBlackStudio;
              return (
                <ModeCard
                  key={option.id}
                  selected={selected === option.id}
                  onClick={
                    enabled
                      ? () => onSelect(option.id, buildStudioSelectionMeta(option.id))
                      : undefined
                  }
                  title={option.label}
                  description={option.description}
                  icon={LayoutGrid}
                  disabled={!enabled}
                  badge={enabled ? undefined : "Coming soon"}
                  swatch={option.id === STUDIO_LOCATION_ID ? "#FFFFFF" : "#111111"}
                />
              );
            })}
          </div>
        </section>
      ) : null}

      {category === "color" ? (
        <section className="min-w-0 space-y-4">
          {!enableColorBackground ? (
            <ModeCard
              selected={false}
              title="Change background color"
              description="Solid color studio backgrounds for brand-consistent listings."
              icon={Palette}
              disabled
              badge="Coming soon"
            />
          ) : (
            <>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.label}
                    onClick={() => applyColor(swatch.hex)}
                    className={cn(
                      "h-11 rounded-[12px] border-2 transition-all",
                      selectedColorHex === swatch.hex
                        ? "border-foreground ring-2 ring-foreground/20"
                        : "border-border hover:border-foreground/40"
                    )}
                    style={{ backgroundColor: swatch.hex }}
                    aria-label={swatch.label}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-foreground" htmlFor="custom-bg-color">
                  Custom
                </label>
                <input
                  id="custom-bg-color"
                  type="color"
                  value={customHex}
                  onChange={(event) => applyColor(event.target.value)}
                  className="h-11 w-14 cursor-pointer rounded-[10px] border border-border bg-background p-1"
                />
                <Input
                  value={customHex}
                  onChange={(event) => {
                    const next = event.target.value.trim().toUpperCase();
                    setCustomHex(next.startsWith("#") ? next : `#${next}`);
                  }}
                  onBlur={() => applyColor(customHex)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") applyColor(customHex);
                  }}
                  className="h-11 max-w-[140px] rounded-[12px] font-mono text-sm uppercase"
                  aria-label="Custom background hex color"
                />
              </div>
            </>
          )}
        </section>
      ) : null}

      {category === "transparent" ? (
        <section className="min-w-0 space-y-3">
          <ModeCard
            selected={selected === TRANSPARENT_BACKGROUND_ID}
            onClick={
              enableTransparentBackground
                ? () => onSelect(TRANSPARENT_BACKGROUND_ID, buildTransparentSelectionMeta())
                : undefined
            }
            title="Transparent PNG"
            description="Remove the background and export a cutout with alpha."
            icon={Sparkles}
            disabled={!enableTransparentBackground}
            badge={enableTransparentBackground ? undefined : "Coming soon"}
          />
        </section>
      ) : null}

      {category === "locations" ? (
        <>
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
              <Select value={effectiveCityKey || undefined} onValueChange={handleCitySelect}>
                <SelectTrigger className="h-11 w-full rounded-[14px] bg-background px-4 text-left">
                  <SelectValue>
                    {activeCity ? getCityDisplayLabel(activeCity) : "Pick a city"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-80">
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
                {query.trim() ? "No places match that search." : "No places available for that city."}
              </p>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
