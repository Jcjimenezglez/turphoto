# GSC refresh loop (positions ~8–20)

Use after ~60 days of data or whenever you have stable impressions. Goal: upgrade pages Google already finds relevant.

## 1. Export data

1. GSC → **Performance** → **Pages** → Date range **Last 90 days**.
2. Add filter: **Average position** between **8** and **20** (or export full table and filter in Sheets).
3. Sort by **Impressions** descending. These are your highest-leverage refresh targets.

## 2. Per-page upgrade template

For each URL in the band:

1. **Search query intent**: Open the URL row → **Queries**; list the top 10 queries. Group by intent (Turo, listing photo, background, marketplace, city name).
2. **Above-the-fold answer**: Add one short paragraph (40–60 words) that directly answers the top question-style query. Use an H2 phrased as the question when it matches GSC wording.
3. **FAQ expansion**: Add 2–4 FAQs copied from real GSC queries (rephrase to natural questions). Keep answers specific to Shoturo’s workflow (real upload → background → lighting → export).
4. **Internal links**: Link to the pillar in the Turo cluster (`/platforms/turo`, `/use-cases/vehicle-listing-photos`, and the relevant `/blog/...` guides). See [`lib/seo/keyword-map.ts`](../lib/seo/keyword-map.ts) for URL targets.
5. **Visual proof**: Ensure at least one before/after example with descriptive `alt` text aligned to the main query.
6. **`lastUpdated`**: When editing [`lib/seo/marketing-pages.ts`](../lib/seo/marketing-pages.ts), [`lib/seo/blog-pages.ts`](../lib/seo/blog-pages.ts), [`lib/seo/compare-pages.ts`](../lib/seo/compare-pages.ts), or location payloads, bump `lastUpdated` / `COMPARE_PAGES_LAST_UPDATED` / `BLOG_PAGES_LAST_UPDATED` so sitemap `lastmod` signals freshness.

## 3. Re-request indexing

After deploy: GSC → URL Inspection → **Request indexing** for the top 5 refreshed URLs that week.

## 4. Automation in-repo

- Run `npm run seo:audit -- path/to/gsc-export.csv` to merge GSC clicks/impressions into `tmp/seo-audit.json` and sort `tmp/seo-audit-priority.csv` by opportunity score.

## 5. Cadence

- **Weekly**: 2–4 URLs from the 8–20 band.
- **Monthly**: Re-export GSC; drop URLs that moved to top 5; add new near-miss pages.
