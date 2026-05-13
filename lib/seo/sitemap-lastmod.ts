import { BLOG_PAGES_LAST_UPDATED, getBlogPages } from "@/lib/seo/blog-pages";
import { COMPARE_PAGES_LAST_UPDATED, getAllComparePages } from "@/lib/seo/compare-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import {
  getLocationSeoCityPages,
  getLocationSeoCountryPages,
  getLocationSeoLightingPages,
  getLocationSeoNeighborhoodPage,
  getLocationSeoSpotPage,
  LOCATION_SEO_LAST_UPDATED,
} from "@/lib/seo/location-pages";
import {
  getAllUseCasePages,
  getToolPages,
  getPlatformPages,
  MARKETING_SEO_LAST_UPDATED,
} from "@/lib/seo/marketing-pages";
import { getPricingGuidePages, PRICING_GUIDES_LAST_UPDATED } from "@/lib/seo/pricing-pages";
import { getPublicNeighborhoodPages, getPublicSpotPages } from "@/lib/locations/public-pages";

/** Normalize sitemap path key (no leading slash; empty string = homepage). */
function pathKey(path: string): string {
  return path.replace(/^\//, "");
}

function iso(date: string): string {
  return normalizeSeoDate(date);
}

/**
 * Maps sitemap path keys (e.g. `platforms/turo`, empty string for `/`) to W3C lastmod strings.
 * Uses each page's `lastUpdated` when defined; otherwise shared content timestamps from lib/seo.
 */
export function buildSitemapPathToLastmod(): Map<string, string> {
  const map = new Map<string, string>();
  const marketingDefault = iso(MARKETING_SEO_LAST_UPDATED);
  const locationDefault = iso(LOCATION_SEO_LAST_UPDATED);

  map.set("", marketingDefault);

  for (const page of [...getToolPages(), ...getPlatformPages(), ...getAllUseCasePages()]) {
    map.set(pathKey(page.path), iso(page.lastUpdated ?? MARKETING_SEO_LAST_UPDATED));
  }

  map.set("tools", marketingDefault);
  map.set("platforms", marketingDefault);
  map.set("use-cases", marketingDefault);
  map.set("blog", iso(BLOG_PAGES_LAST_UPDATED));

  for (const page of getBlogPages()) {
    map.set(pathKey(page.path), iso(page.lastUpdated ?? BLOG_PAGES_LAST_UPDATED));
  }

  const compareIso = iso(COMPARE_PAGES_LAST_UPDATED);
  map.set("compare", compareIso);
  for (const page of getAllComparePages()) {
    map.set(`compare/${page.slug}`, compareIso);
  }

  const pricingIso = iso(PRICING_GUIDES_LAST_UPDATED);
  for (const page of getPricingGuidePages()) {
    map.set(pathKey(page.path), pricingIso);
  }

  for (const page of getLocationSeoCountryPages()) {
    map.set(pathKey(page.href), iso(page.lastUpdated ?? locationDefault));
  }

  for (const countrySlug of ["usa", "canada"] as const) {
    for (const page of getLocationSeoCityPages(countrySlug)) {
      map.set(pathKey(page.href), iso(page.lastUpdated ?? locationDefault));
    }
  }

  for (const page of getPublicNeighborhoodPages()) {
    const resolved = getLocationSeoNeighborhoodPage(page.countrySlug, page.citySlug, page.slug);
    if (!resolved) continue;
    map.set(pathKey(resolved.href), iso(resolved.lastUpdated ?? locationDefault));
  }

  for (const page of getPublicSpotPages()) {
    const resolved = getLocationSeoSpotPage(
      page.countrySlug,
      page.citySlug,
      page.neighborhoodSlug ?? "",
      page.slug
    );
    if (!resolved) continue;
    map.set(pathKey(resolved.href), iso(resolved.lastUpdated ?? locationDefault));
  }

  for (const page of getLocationSeoLightingPages("usa")) {
    map.set(pathKey(page.href), iso(page.lastUpdated ?? locationDefault));
  }

  return map;
}
