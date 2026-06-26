# GSC baseline — top 10 queries (pre-refresh)

Snapshot date: **2026-06-25** (GSC export, last 90 days).  
Post-refresh column: fill **28 days after deploy** (target: 2026-07-23).

## Success criteria (from plan)

| Task type | Success |
|-----------|---------|
| CTR (checklist) | CTR ≥3% or ≥1 click/week with stable position |
| Ranking | Position ↓ ≥2 or impressions ↑ ≥20% with stable position |
| Rollback | Impressions ↓ ≥30% **and** position ↑ ≥5 → revert title/H1 for that URL only |

## Query baseline

| Query | Target URL | Clicks | Impressions | CTR | Pos | Post clicks | Post imp | Post pos |
|-------|------------|--------|-------------|-----|-----|-------------|----------|----------|
| turo listing photos | `/platforms/turo` | (page) 11 | (page) 1998 | 0.55% | 8.18 | | | |
| turo photo guide | pillar blog | 0 | 17 | 0% | 9.88 | | | |
| turo listing photos guide | pillar blog | 0 | 80 | 0% | 9.39 | | | |
| turo listing photo checklist | checklist blog | 0 | 22 | 0% | 1.59 | | | |
| turo photo size | crop blog | 0 | 13 | 0% | 14.38 | | | |
| best photos for turo bookings | bookings blog | 0 | 21+9 | 0% | 7–11 | | | |
| autofox alternative | `/compare/shoturo-vs-autofox` | 0 | 120 | 0% | 20.52 | | | |
| alternative to motorcut | `/compare/shoturo-vs-motorcut` | 0 | 118 | 0% | 31.87 | | | |
| motorcut alternative | `/compare/shoturo-vs-motorcut` | 0 | 11 | 0% | 6.0 | | | |
| car background remover | `/tools/car-photo-background-removal` | 0 | 27 | 0% | 37.85 | | | |

## Page baseline (URL totals)

| URL | Clicks | Impressions | CTR | Pos |
|-----|--------|-------------|-----|-----|
| `/platforms/turo` | 11 | 1998 | 0.55% | 8.18 |
| `/blog/turo-listing-photo-checklist-for-hosts` | 1 | 421 | 0.24% | 8.52 |
| `/blog/turo-listing-photos-complete-guide-2026` | — | — | — | — |
| `/blog/turo-listing-photo-size-and-crop-safe-zone` | — | — | — | — |
| `/blog/turo-photos-more-bookings-less-editing` | — | — | — | — |
| `/compare/shoturo-vs-autofox` | 2 | 254 | 0.79% | 14.48 |
| `/compare/shoturo-vs-motorcut` | 0 | 143 | 0% | 16.66 |
| `/tools/car-photo-background-removal` | 1 | 321 | 0.31% | 46.14 |

## Post-deploy checklist (Task 9)

- [x] `npm run seo:validate-keywords` — OK (2026-06-26)
- [x] `npm run build` — OK (2026-06-26)
- [ ] GSC URL Inspection → Request indexing: `/platforms/turo`, checklist, pillar, autofox compare, motorcut compare
- [ ] Re-export GSC at +28 days; fill Post columns above

Deploy commit hash: _(fill after push)_
