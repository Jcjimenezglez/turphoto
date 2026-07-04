/**
 * Index policy for deep location pages (neighborhood + spot level).
 *
 * Context (GSC, 90 days ending 2026-07-04):
 * - City pages: 108 pages, 82 clicks (0.76 clicks/page) — strong performers.
 * - Neighborhood pages: 182 pages, 15 clicks (0.08 clicks/page).
 * - Spot pages: 319 pages, 18 clicks (0.06 clicks/page).
 * - ~500 neighborhood/spot pages sat in "Crawled - currently not indexed".
 *
 * Policy: country and city pages are always indexable. Neighborhood and spot
 * pages are noindex + excluded from the sitemap unless they appear in the
 * performance allowlist below (>= 1 click or >= 10 impressions in the last
 * 90 days). Pages stay live for users; they just stop competing for crawl
 * budget and dragging down sitewide quality signals.
 *
 * Re-evaluate quarterly against fresh GSC exports: promote deep pages that
 * gained traction, demote allowlisted ones that went stale.
 */

const DEEP_LOCATION_INDEX_ALLOWLIST = new Set<string>([
  // clicks / impressions from GSC Pages export (90d, 2026-07-04)
  "/usa/virginia-beach/oceanfront", // 3 / 26
  "/usa/miami/wynwood/cerveceria-la-tropical", // 2 / 30
  "/usa/phoenix/downtown-phoenix/roosevelt-row", // 2 / 7
  "/usa/miami/west-coconut-grove/grand-avenue-street-scene", // 1 / 34
  "/usa/miami/arts-entertainment-district/museum-park", // 1 / 26
  "/usa/miami/lummus-park/wagner-homestead-site", // 1 / 25
  "/usa/sunny-isles-beach/sunny-isles-beach/sunny-isles-ocean-boulevard", // 1 / 20
  "/usa/des-moines/sherman-hill", // 1 / 12
  "/usa/tulsa/cherry-street", // 1 / 10
  "/usa/charlotte/uptown", // 1 / 9
  "/usa/atlanta/buckhead", // 1 / 7
  "/usa/princeton/lake-carnegie/lake-carnegie-overlook", // 1 / 7
  "/usa/boston/seaport", // 1 / 6
  "/usa/duluth/canal-park", // 1 / 6
  "/usa/sioux-falls/mckennan-park", // 1 / 5
  "/canada/winnipeg/osborne-village/the-forks", // 1 / 4
  "/usa/jersey-city/exchange-place", // 1 / 4
  "/usa/jersey-city/liberty-state-park/liberty-state-park-waterfront", // 1 / 4
  "/usa/minneapolis/north-loop/stone-arch-bridge-context", // 1 / 3
  "/usa/bentonville/downtown-bentonville/town-square", // 1 / 3
  "/canada/toronto/toronto-waterfront/harbourfront-promenade", // 1 / 3
  "/usa/miami/virginia-key/miami-marine-stadium-ruins", // 1 / 3
  "/usa/phoenix/arcadia", // 1 / 3
  "/usa/colorado-springs/broadmoor", // 1 / 2
  "/usa/north-miami/downtown-north-miami/moca-north-miami", // 1 / 2
  "/usa/gulfport/biloxi-bay", // 1 / 1
  "/usa/baltimore/federal-hill/canton-waterfront", // 1 / 1
  "/canada/saskatoon/nutana/university-bridge-view", // 1 / 1
  "/usa/minneapolis/uptown", // 1 / 1
  "/usa/miami/little-haiti/murals-ne-2nd-ave", // 0 / 204
  "/canada/calgary/downtown-calgary", // 0 / 31
  "/usa/miami/rickenbacker-causeway/hobie-beach", // 0 / 25
  "/usa/houston/downtown-houston", // 0 / 22
  "/usa/miami/wynwood/wynwood-walls", // 0 / 21
  "/usa/sacramento/midtown", // 0 / 20
  "/canada/hamilton-on/downtown-hamilton", // 0 / 16
  "/canada/toronto/toronto-waterfront/polson-pier-view", // 0 / 15
  "/usa/jersey-city/liberty-state-park", // 0 / 15
  "/usa/sunny-isles-beach/sunny-isles-beach/newport-pier-area", // 0 / 15
  "/usa/aventura/aventura-mall-area", // 0 / 14
  "/usa/miami/brickell-key/brickell-key-park", // 0 / 14
  "/usa/west-miami/west-miami/west-miami-downtown", // 0 / 14
  "/usa/los-angeles/santa-monica/santa-monica-pier-area", // 0 / 12
  "/usa/phoenix/downtown-phoenix", // 0 / 12
  "/usa/miami/wynwood-fashion-district/wynwood-fashion-warehouses", // 0 / 12
  "/usa/miami/flagami", // 0 / 12
  "/usa/houston/buffalo-bayou/buffalo-bayou-park", // 0 / 11
  "/usa/houston/buffalo-bayou", // 0 / 11
  "/usa/portland/nob-hill/st-johns-bridge-view", // 0 / 10
  "/usa/san-jose/downtown-san-jose", // 0 / 10
  "/usa/aventura/aventura-mall-area/aventura-mall", // 0 / 10
  "/usa/north-bay-village/north-bay-village/north-bay-village-bayshore", // 0 / 10
  "/usa/miami/upper-eastside-mimo/bay-point-waterfront", // 0 / 10
]);

/**
 * Whether a neighborhood- or spot-level location page should be indexable
 * and included in the sitemap. Country and city pages should not go through
 * this check — they are always indexable.
 */
export function isDeepLocationPathIndexable(href: string): boolean {
  return DEEP_LOCATION_INDEX_ALLOWLIST.has(href);
}
