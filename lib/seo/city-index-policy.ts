/**
 * City-level index policy — only top Turo / car-listing markets enter the sitemap.
 * Country hubs (/usa, /canada) stay indexable. Neighborhoods and spots use
 * location-index-policy.ts (noindex by default).
 */

const INDEXABLE_CITY_PATHS = new Set<string>([
  "/usa/miami",
  "/usa/los-angeles",
  "/usa/phoenix",
  "/usa/dallas",
  "/usa/atlanta",
  "/usa/orlando",
  "/usa/houston",
  "/usa/san-francisco",
  "/usa/chicago",
  "/usa/seattle",
  "/usa/boston",
  "/usa/charlotte",
  "/usa/tampa",
  "/usa/las-vegas",
  "/usa/austin",
  "/usa/denver",
  "/usa/minneapolis",
  "/usa/portland",
  "/usa/nashville",
  "/usa/san-diego",
  "/canada/toronto",
  "/canada/vancouver",
  "/canada/calgary",
  "/canada/montreal",
  "/canada/ottawa",
]);

export function isCityPathIndexable(href: string): boolean {
  return INDEXABLE_CITY_PATHS.has(href);
}

export function getIndexableCityPaths(): string[] {
  return [...INDEXABLE_CITY_PATHS];
}
