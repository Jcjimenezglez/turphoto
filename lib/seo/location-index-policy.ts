/**
 * Index policy for deep location pages (neighborhood + spot level).
 *
 * Policy: country hubs stay indexable. City pages use city-index-policy.ts.
 * Neighborhood and spot pages are product-picker routes only — always noindex
 * and excluded from the sitemap.
 */

/** Deep location pages are never indexed for SEO (picker-only). */
const DEEP_LOCATION_INDEX_ALLOWLIST = new Set<string>();

export function isDeepLocationPathIndexable(href: string): boolean {
  return DEEP_LOCATION_INDEX_ALLOWLIST.has(href);
}
