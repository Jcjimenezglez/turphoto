/**
 * City-to-city internal linking for location SEO hubs.
 *
 * Country hubs previously linked only the first 8 catalog cities (Miami-heavy
 * for USA), so most city pages had almost no internal discovery path.
 *
 * Strategy:
 * - Country hubs link every public city (compact directory on the page).
 * - City pages link a stable mix of authority hubs + cities that still need
 *   crawl/index help (GSC "Crawled – currently not indexed", 2026-07-31).
 */

import {
  getLocationCityHref,
  getPublicCityPages,
  type PublicCityPage,
} from "@/lib/locations/public-pages";

type SeoLink = {
  href: string;
  label: string;
  description?: string;
  external?: boolean;
};

/** Cities with organic clicks in the last ~90 days (GSC Performance). */
const CITY_AUTHORITY_SLUGS: Record<string, readonly string[]> = {
  usa: [
    "virginia-beach",
    "milwaukee",
    "pittsburgh",
    "louisville",
    "indianapolis",
    "baltimore",
    "colorado-springs",
    "sarasota",
    "des-moines",
    "raleigh",
    "miami-beach",
    "providence",
    "atlantic-city",
    "columbus",
    "new-orleans",
    "key-west",
    "portland",
    "fargo",
  ],
  canada: [
    "montreal",
    "edmonton",
    "ottawa",
    "toronto",
    "hamilton-on",
    "saskatoon",
    "vancouver",
    "regina",
    "calgary",
    "moncton",
    "quebec-city",
  ],
};

/**
 * City hubs that appeared in GSC Coverage drilldown
 * "Crawled - currently not indexed" (export 2026-07-31).
 * Prefer linking these from hubs and sibling city grids.
 */
const CITY_INDEX_PRIORITY_SLUGS: Record<string, readonly string[]> = {
  usa: [
    "albuquerque",
    "ann-arbor",
    "arlington",
    "atlanta",
    "baton-rouge",
    "bend",
    "boston",
    "bozeman",
    "buffalo",
    "burlington",
    "charlotte",
    "cheyenne",
    "cincinnati",
    "cleveland",
    "grand-rapids",
    "greenville",
    "hartford",
    "honolulu",
    "indianapolis",
    "iowa-city",
    "jacksonville",
    "juneau",
    "kahului",
    "kansas-city-ks",
    "lexington",
    "lincoln",
    "little-rock",
    "madison",
    "memphis",
    "miami-springs",
    "moab",
    "new-haven",
    "newport",
    "orlando",
    "portland",
    "portland-me",
    "portsmouth",
    "raleigh",
    "reno",
    "sacramento",
    "salt-lake-city",
    "scottsdale",
    "seattle",
    "sioux-falls",
    "springfield-il",
    "st-augustine",
    "st-louis",
    "sweetwater",
    "tampa",
    "tucson",
    "whitefish",
    "worcester",
  ],
  canada: ["fredericton", "halifax", "moncton", "whitehorse", "yellowknife"],
};

const SIBLING_LINK_LIMIT = 12;

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function stableShuffle<T>(items: T[], seed: string): T[] {
  return [...items]
    .map((item, index) => ({ item, rank: hashString(`${seed}:${index}`) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

function toCityLink(city: PublicCityPage, description: string): SeoLink {
  return {
    href: getLocationCityHref(city),
    label: `${city.name} car photo locations`,
    description,
  };
}

function citiesBySlug(countrySlug: string): Map<string, PublicCityPage> {
  return new Map(getPublicCityPages(countrySlug).map((city) => [city.slug, city]));
}

function pickExisting(
  bySlug: Map<string, PublicCityPage>,
  slugs: readonly string[],
  exclude: Set<string>
): PublicCityPage[] {
  const picked: PublicCityPage[] = [];
  for (const slug of slugs) {
    if (exclude.has(slug)) continue;
    const city = bySlug.get(slug);
    if (!city) continue;
    picked.push(city);
    exclude.add(slug);
  }
  return picked;
}

/** Full city directory for `/usa` and `/canada` hubs. */
export function getCountryCityDirectoryLinks(countrySlug: string): SeoLink[] {
  return getPublicCityPages(countrySlug).map((city) =>
    toCityLink(city, `Open the ${city.name} city hub for listing-ready car photo backgrounds.`)
  );
}

/**
 * Sibling city links for a city page: authority hubs + index-priority cities
 * + a stable sample of the rest, so equity and crawl paths are not stuck on
 * the first 8 catalog entries.
 */
export function getBalancedSiblingCityLinks(
  countrySlug: string,
  currentCitySlug: string,
  limit: number = SIBLING_LINK_LIMIT
): SeoLink[] {
  const bySlug = citiesBySlug(countrySlug);
  const exclude = new Set<string>([currentCitySlug]);
  const selected: PublicCityPage[] = [];

  const authority = pickExisting(bySlug, CITY_AUTHORITY_SLUGS[countrySlug] ?? [], exclude);
  const priority = pickExisting(bySlug, CITY_INDEX_PRIORITY_SLUGS[countrySlug] ?? [], exclude);

  // Prefer a few strong hubs that can pass equity.
  selected.push(...stableShuffle(authority, `${countrySlug}:auth:${currentCitySlug}`).slice(0, 4));

  // Then cities that still need discovery/index help.
  const prioritySlots = Math.max(4, limit - selected.length - 2);
  selected.push(
    ...stableShuffle(priority, `${countrySlug}:prio:${currentCitySlug}`).slice(0, prioritySlots)
  );

  if (selected.length < limit) {
    const remainder = getPublicCityPages(countrySlug).filter((city) => !exclude.has(city.slug));
    selected.push(
      ...stableShuffle(remainder, `${countrySlug}:rest:${currentCitySlug}`).slice(
        0,
        limit - selected.length
      )
    );
  }

  return selected.slice(0, limit).map((city) =>
    toCityLink(city, `See the location hub for ${city.name}.`)
  );
}

/** Example cards on country hubs: mix authority + priority instead of catalog head. */
export function getCountryExampleCitySlugs(countrySlug: string, limit: number = 6): string[] {
  const bySlug = citiesBySlug(countrySlug);
  const exclude = new Set<string>();
  const slugs: string[] = [];

  for (const slug of CITY_AUTHORITY_SLUGS[countrySlug] ?? []) {
    if (slugs.length >= Math.ceil(limit / 2)) break;
    if (!bySlug.has(slug) || exclude.has(slug)) continue;
    slugs.push(slug);
    exclude.add(slug);
  }

  for (const slug of CITY_INDEX_PRIORITY_SLUGS[countrySlug] ?? []) {
    if (slugs.length >= limit) break;
    if (!bySlug.has(slug) || exclude.has(slug)) continue;
    slugs.push(slug);
    exclude.add(slug);
  }

  if (slugs.length < limit) {
    for (const city of getPublicCityPages(countrySlug)) {
      if (slugs.length >= limit) break;
      if (exclude.has(city.slug)) continue;
      slugs.push(city.slug);
      exclude.add(city.slug);
    }
  }

  return slugs.slice(0, limit);
}
