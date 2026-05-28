# Performance + SEO baseline (Day 0)

Generated: 2026-05-28

## PageSpeed Insights (mobile)

Run manually when API quota allows:

| URL | Performance | SEO | LCP | CLS | INP | TTFB |
|-----|-------------|-----|-----|-----|-----|------|
| `/` | — | — | — | — | — | — |
| `/platforms/turo` | — | — | — | — | — | — |
| `/tools/background-changer` | — | — | — | — | — | — |
| `/usa/miami` | — | — | — | — | — | — |
| `/usa/miami/wynwood/wynwood-walls` | — | — | — | — | — | — |

Use: https://pagespeed.web.dev/ or `npm run lighthouse:marketing` after Phase 4.

## SEO audit (`npm run seo:audit`)

- URLs audited: **1488**
- Lowest score: **56.9** (`/canada`)
- Highest score: **100**
- Output: `tmp/seo-audit-priority.csv`

## GSC

Export Performance 90d → `tmp/gsc-pages-90d.csv` and re-run:

```bash
npm run seo:audit -- tmp/gsc-pages-90d.csv
```

## Target (post-implementation)

- Mobile Lighthouse Performance ≥ 90, SEO ≥ 95 on reference URLs
- LCP < 2.5s on `/`
