# GSC query → URL → title map (Jul 2026)

Operational reference for aligning Search Console queries with canonical URLs and titles.

| Field | Value |
|---|---|
| GSC export date | 2026-07-11 |
| Window | Last 3 months (web search) |
| Source CSVs | `shoturo.com-Performance-on-Search-2026-07-11/` (Queries + Pages) |
| Tracking sheet | [`tmp/gsc-query-title-map.csv`](../tmp/gsc-query-title-map.csv) |
| Refresh cadence | Quarterly (re-export GSC → update this doc + CSV) |
| **Code status** | **Tier 1–2 titles/H1/meta applied 2026-07-11** in `marketing-pages.ts`, `compare-pages.ts`, `blog-pages.ts` |

Related: [`docs/seo-gsc-refresh-loop.md`](seo-gsc-refresh-loop.md), [`lib/seo/location-index-policy.ts`](../lib/seo/location-index-policy.ts).

---

## Inventory vs sitemap (clarification)

| Concept | Count | Meaning |
|---|---|---|
| SEO inventory (`npm run seo:audit`) | ~1,501 | All marketing URLs defined in code |
| Production sitemap (`/sitemap.xml`) | ~355 | Indexable URLs only |

Deep location pages (neighborhood + spot) stay live but are `noindex` and excluded from the sitemap unless they appear on the GSC performance allowlist in `location-index-policy.ts`. Keyword problems are **title/query alignment and CTR**, not “too many sitemap URLs.”

---

## Mapping rules

1. **One commercial query → one canonical URL.** Blog and compare must not fight for the same exact phrase.
2. **Compare** = transactional intent (`X alternative`, `vs X`).
3. **Blog** = educational long-tail + plural “alternatives to X” / guides.
4. **Tools** = product terms (`car image enhancer`, `background remover`).
5. **Platform Turo** = cluster `turo listing photos` / `turo photos` / `turo photo guide`.
6. Titles aim for **50–60 characters**, primary keyword near the start, `| Shoturo` at the end.
7. **H1** (`title`) and **metaDescription** stay aligned with the same term as `metaTitle`.

---

## Tier 1 — Applied titles (2026-07-11)

### Autofox cluster

| Query (GSC 3m) | Imp | Pos | Canonical URL | Applied title |
|---|---|---|---|---|
| autofox alternative | 174 | 16.5 | `/compare/shoturo-vs-autofox` | Autofox Alternative for Car Listings (2026) \| Shoturo |
| alternatives to autofox | 21 | 21.4 | `/blog/autofox-alternative-for-turo-hosts` | Alternatives to Autofox for Turo Hosts (2026) \| Shoturo |

**Anti-cannibalization:** compare owns “autofox alternative”; blog owns “alternatives to autofox.” Blog → compare anchor: “Autofox alternative.”

### MotorCut cluster

| Query | Imp | Pos | Canonical URL | Applied title |
|---|---|---|---|---|
| alternative to motorcut | 151 | 27.0 | `/blog/alternative-to-motorcut-for-car-listings` | Alternative to MotorCut for Car Listings (2026) \| Shoturo |
| motorcut alternative | 16 | 5.7 | `/compare/shoturo-vs-motorcut` | MotorCut Alternative — Car Listing Photos \| Shoturo |
| alternatives to motorcut | 18 | 6.3 | `/blog/alternative-to-motorcut-for-car-listings` | Same blog; H2 “Alternatives to MotorCut for one-car listings” |

### CarBG cluster

| Query | Imp | Pos | Canonical URL | Applied title |
|---|---|---|---|---|
| carbg | 77 | 10.9 | `/compare/shoturo-vs-carbg` | CarBG Alternative — Car Background Tool \| Shoturo |

### Turo cluster

| Query | Imp | Pos | Canonical URL | Applied title |
|---|---|---|---|---|
| (page aggregate) turo listing photos | 2,609 | 8.0 | `/platforms/turo` | Turo Listing Photos: Edit Background & Light \| Shoturo |
| turo photo guide | 34 | 10.4 | `/blog/turo-listing-photos-complete-guide-2026` | Turo Photo Guide for Hosts — 12 Angles (2026) \| Shoturo |
| turo photo size | 16 | 12.6 | `/blog/turo-listing-photo-size-and-crop-safe-zone` | Turo Photo Size & Crop Safe Zone Guide \| Shoturo |
| turo photos / picture guide | — | — | platform + pillar above | Consolidated |

**Checklist** (`/blog/turo-listing-photo-checklist-for-hosts`): title kept; metaDescription sharpened for CTR.

### Spyne cluster

| Query | Imp | Pos | Canonical URL | Applied title |
|---|---|---|---|---|
| best spyne alternatives… | 10 | 1.1 | `/blog/spyne-and-car-studio-alternatives-for-sellers` | Best Spyne Alternatives for Car Sellers (2026) \| Shoturo |
| best spyne alternatives automotive… | 4 | 3.0 | `/compare/shoturo-vs-spyne` | Spyne Alternative for Car Listing Photos \| Shoturo |

---

## Tier 2 — Applied titles (updated 2026-08 steal-PR)

| Query | Imp | Pos | Canonical URL | Applied title direction |
|---|---|---|---|---|
| car image enhancer / photo enhancer | 151 | 47.6 | `/tools/photo-enhancer` | Photo Enhancer / Image Enhancer for Car Photos \| Shoturo |
| car image background remover / background remover | 133 | 54.6 | `/tools/background-remover` | Background Remover for Car Photos \| Shoturo |
| car background removal | 133 | 66.6 | `/blog/car-background-removal-for-listings` | Car Background Removal for Listings (2026) \| Shoturo |
| car background replacement / change background color | 28 | 66.8 | `/tools/change-background-color` | Background Color Changer for Car Photos \| Shoturo |
| car photo background changer | 7 | 50.7 | `/tools/change-background-color` | H1 benefit-led; primary = change background color |
| car image upscaler | 10 | 78.5 | (no page) | FAQ mention on `/tools/photo-enhancer` only |

**Canonical tools (2026-08):** `/tools/background-remover` and `/tools/change-background-color`. Legacy URLs 301 **to** these destinations:
- `/tools/car-photo-background-removal` → `/tools/background-remover`
- `/tools/background-changer` → `/tools/change-background-color`

Request GSC indexing on the **destination** URLs only.

---

## Internal links applied (2026-07-29)

| From | To | Anchor |
|---|---|---|
| Footer Core | `/platforms/turo` (+ other platforms via footer map) | Turo listing photos |
| Footer Compare | Autofox / MotorCut / CarBG / Spyne / PhotoRoom / remove.bg | `X alternative` |
| Homepage compare cards | featured compare URLs | `heroTitle` (e.g. Autofox alternative…) |
| Blog Autofox / MotorCut | compare + tool | Autofox/MotorCut alternative; car background remover |
| Compare core + remove.bg | tool + pricing + seo-proof stills | sourceLinks / sideBySideExamples |
| Tools + JTBD P0 | `/seo-proof/*` before/after | Unique PH-split pairs (not only `/demo/`) |
| Related-links compare cluster | tool / pricing / blog | Car background remover; Autofox alternative |

---

## Baseline metrics (export 2026-07-11)

| Metric | Value |
|---|---|
| Total clicks (3m) | ~200 |
| Total impressions | ~9,220 |
| Global CTR | ~2.2% |
| Organic signups (manual) | 6 |

### KPIs 28 days after title changes

| Cluster | URL | Target |
|---|---|---|
| Autofox | `/compare/shoturo-vs-autofox` | Pos < 10, CTR > 2% |
| MotorCut | `/compare/shoturo-vs-motorcut` | Pos < 5, CTR > 3% |
| Turo | `/platforms/turo` | CTR > 1.5% (from ~0.5%) |
| Cars.com | `/platforms/cars-com` | Impressions > 0; index within 14d |
| remove.bg | `/compare/shoturo-vs-remove-bg` | Impressions on `*remove.bg*alternative*` |
| Background remover | `/tools/background-remover` | Pos < 30 |
| Image enhancer | `/tools/photo-enhancer` | Pos < 35 |

---

## Post-deploy GSC checklist

Do this after the title changes are live on production:

1. Deploy to production (push to `main`).
2. In GSC **URL Inspection**, request indexing for:
   - `/platforms/turo`
   - `/platforms/cars-com`
   - `/compare/shoturo-vs-autofox`
   - `/compare/shoturo-vs-motorcut`
   - `/compare/shoturo-vs-carbg`
   - `/compare/shoturo-vs-spyne`
   - `/compare/shoturo-vs-photoroom`
   - `/compare/shoturo-vs-remove-bg`
   - `/tools/photo-enhancer`
   - `/tools/background-remover`
   - `/tools/change-background-color`
   - `/tools/virtual-car-photo-studio`
   - `/use-cases/carmax-sell-car-photos`
   - `/use-cases/carvana-sell-car-photos`
   - `/blog/autofox-alternative-for-turo-hosts`
   - `/blog/alternative-to-motorcut-for-car-listings`
   - `/blog/spyne-and-car-studio-alternatives-for-sellers`
   - `/blog/car-background-removal-for-listings`
   - `/blog/turo-listing-photos-complete-guide-2026`
   - `/blog/turo-listing-photo-size-and-crop-safe-zone`
3. Confirm legacy `/tools/car-photo-background-removal` and `/tools/background-changer` 301 to the new tool slugs; request indexing on the destinations.
4. **Day 14:** export Pages + Queries; check CTR and position for each cluster URL above.
5. **Day 28:** compare against KPIs; keep winners, iterate losers.
6. Re-export GSC CSVs; refresh this doc and `tmp/gsc-query-title-map.csv` (set `status=measured`).

### Phase 1 shipped (2026-07-29)

- Unique before/after packs in `public/seo-proof/` on tools, Turo, Marketplace, sell-car-online, vehicle-listing, and core compares.
- New URLs: `/platforms/cars-com`, `/compare/shoturo-vs-remove-bg`.
- Keyword map + `npm run seo:validate-keywords` green; `llms.txt` refreshed for AI crawlers.

### Still Phase 2 (wait for GSC)

- New tool pages (lighting presets / upscaler) only if queries justify
- Retitle generic AI compares with impressions
- More platforms beyond Cars.com only with demand
- Google Ads / Reddit
- Expanding location pages