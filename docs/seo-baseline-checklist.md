# SEO baseline checklist (Shoturo)

Use this once per quarter and when starting a 90-day sprint. Goal: capture a reproducible baseline before changing content or technical SEO.

## Google Search Console

1. **Property**: Confirm `https://shoturo.com` (or your `NEXT_PUBLIC_SITE_URL`) is verified.
2. **Sitemaps**: Submit `https://shoturo.com/sitemap.xml` (or your domain + `/sitemap.xml`). Confirm “Success”.
3. **Pages**: Export **Performance** for last 90 days (Queries + Pages). Save as `gsc-pages-90d.csv` for `npm run seo:audit -- tmp/gsc-pages-90d.csv`.
4. **Indexing**: Review **Pages** → indexed vs excluded; fix crawl errors and accidental soft-404s.
5. **Manual checks**: Request indexing for top 5 URLs: `/`, `/product`, `/pricing`, `/platforms/turo`, `/use-cases/vehicle-listing-photos`.

## Bing Webmaster Tools

1. Import/link from GSC where possible.
2. Submit the same sitemap URL.
3. Compare top queries vs GSC (Bing can differ for automotive / local intent).

## Core Web Vitals and speed

1. Run PageSpeed Insights on `/`, `/platforms/turo`, and one programmatic location URL.
2. In GSC → **Experience** → Core Web Vitals: note mobile URL count and failing URL patterns.

## Technical sanity

1. **Robots**: Open `/robots.txt` — confirm app routes (`/home`, `/api/`, etc.) stay disallowed; sitemap line points to production origin.
2. **Canonicals**: Spot-check `/tools/background-changer`, `/blog/...`, `/compare/...` — `alternates.canonical` should match `NEXT_PUBLIC_SITE_URL` in non-prod.
3. **Local audit**: `npm run seo:audit` (optional GSC CSV as first argument). Review `tmp/seo-audit-priority.csv`.

## Baseline numbers to record (spreadsheet)

| Metric | Source | Day-0 value |
|--------|--------|-------------|
| Organic impressions (90d) | GSC | |
| Organic clicks (90d) | GSC | |
| Indexed pages | GSC | |
| Avg position (brand + non-brand) | GSC | |
| Top 10 landing URLs by clicks | GSC | |
| Mobile CWV pass rate | GSC | |

## Repo-specific references

- Sitemap: [`app/sitemap/route.ts`](../app/sitemap/route.ts) — `lastmod` uses per-page dates where available (see [`lib/seo/sitemap-lastmod.ts`](../lib/seo/sitemap-lastmod.ts)).
- Keyword map: [`lib/seo/keyword-map.ts`](../lib/seo/keyword-map.ts).
- Content refresh loop: [`docs/seo-gsc-refresh-loop.md`](./seo-gsc-refresh-loop.md).
- Authority sprint: [`docs/seo-authority-sprint.md`](./seo-authority-sprint.md).
