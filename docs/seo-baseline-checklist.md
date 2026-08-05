# SEO baseline checklist (Shoturo)

Use this once per quarter and when starting a 90-day sprint. Goal: capture a reproducible baseline before changing content or technical SEO.

## Google Search Console

1. **Property**: Confirm `https://shoturo.com` (or your `NEXT_PUBLIC_SITE_URL`) is verified.
2. **Sitemaps**: Submit `https://shoturo.com/sitemap.xml` (or your domain + `/sitemap.xml`). Confirm “Success”.
3. **Pages**: Export **Performance** for last 90 days (Queries + Pages). Save as `gsc-pages-90d.csv` for `npm run seo:audit -- tmp/gsc-pages-90d.csv`.
4. **Indexing**: Review **Pages** → indexed vs excluded; fix crawl errors and accidental soft-404s.
5. **Manual checks**: Request indexing for top URLs: `/`, `/product`, `/pricing`, `/platforms/turo`, `/platforms/cars-com`, `/use-cases/vehicle-listing-photos`, `/compare/shoturo-vs-remove-bg`.

## Bing Webmaster Tools

1. Import/link from GSC where possible.
2. Submit the same sitemap URL.
3. Compare top queries vs GSC (Bing can differ for automotive / local intent).

## Core Web Vitals and speed

1. Run PageSpeed Insights on `/`, `/platforms/turo`, and one programmatic location URL.
2. In GSC → **Experience** → Core Web Vitals: note mobile URL count and failing URL patterns.

## Technical sanity

1. **Robots**: Open `/robots.txt` — confirm app routes (`/home`, `/api/`, etc.) stay disallowed; sitemap line points to production origin.
2. **Canonicals**: Spot-check `/tools/background-remover`, `/blog/...`, `/compare/...` — `alternates.canonical` should match `NEXT_PUBLIC_SITE_URL` in non-prod.
3. **Well-known**: Confirm `/.well-known/security.txt` returns contact metadata; `llms.txt` links to it.
4. **Indexation**: Use `indexable: false` in lib/seo page data only for thin/experimental URLs identified by audit.
5. **Local audit**: `npm run seo:audit` (optional GSC CSV as first argument). Review `tmp/seo-audit-priority.csv`.
6. **AEO audit**: `npm run seo:aeo-audit` → review `tmp/aeo-audit.csv`.
7. **Lighthouse**: GitHub Action `.github/workflows/lighthouse-marketing.yml` runs on PR/push to `main`.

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
- Keyword map: [`lib/seo/keyword-map.ts`](../lib/seo/keyword-map.ts) — `PAGE_PRIMARY_KEYWORDS` is the source of truth (one primary per URL).
- Validate registry: `npm run seo:validate-keywords` (must pass before deploy).
- Content refresh loop: [`docs/seo-gsc-refresh-loop.md`](./seo-gsc-refresh-loop.md).
- Authority sprint: [`docs/seo-authority-sprint.md`](./seo-authority-sprint.md).

## Primary keyword matrix (P0)

Steal proven PhotoRoom commercial heads; car photography is on-page context only.

| URL | Primary keyword |
|-----|-----------------|
| `/` | ai photo editor and listing studio for car photography |
| `/tools` | ai photo editor |
| `/product` | step by step ai photo editor car listing |
| `/use-cases/vehicle-listing-photos` | vehicle listing photos |
| `/tools/background-remover` | background remover |
| `/tools/change-background-color` | change background color |
| `/tools/photo-enhancer` | photo enhancer |
| `/tools/virtual-car-photo-studio` | virtual studio |
| `/platforms/turo` | Turo listing photos |
| `/platforms/cars-com` | Cars.com listing photos |
| `/compare/shoturo-vs-photoroom` | PhotoRoom alternative |
| `/compare/shoturo-vs-remove-bg` | remove.bg alternative |

Do **not** invent qualified head terms (`ai photo editor for car listings`, `ai car background remover for dealerships`) as primaries. Do **not** use `car photo editor` or `ai car photo editor` as primaries. Automotive differentiation belongs in title qualifiers (“for Car Photos”), H2s, and FAQs.

## Manual SERP gap review (~15 min per P0 URL)

1. Search the primary keyword in Google (US, incognito if possible).
2. Note top 5 results: page format, H1, main H2 sections, word count band.
3. Compare to our page: missing sub-intents (pricing, mobile, batch, before/after, platform names)?
4. Queue small controlled edits (title/meta/H2/FAQ/internal links)—preserve human hero copy where it converts.
5. Re-check GSC for that URL + query after 4–6 weeks.
