# GSC URL Inspection — cola julio 2026

Límite GSC: ~10 solicitudes/día por propiedad.

**Última actualización:** 2026-07-29 — oleada GEO unbranded (OpenLens Jul 27).

---

## GEO unbranded wave — pedir indexing + mirar CTR (prioridad)

Tras SEO Phase 1 + OpenLens: estas URLs deben estar indexadas y con CTR sano en queries alternativas / best-of.

**Día A (hoy / mañana) — Request indexing (máx ~10):**

```
https://shoturo.com/blog/best-ai-car-photo-editor-for-vehicle-listings-2026
https://shoturo.com/blog/best-ai-photo-editor-for-car-photos-2026
https://shoturo.com/use-cases/sell-car-online
https://shoturo.com/use-cases/dealer-inventory-photos
https://shoturo.com/product
https://shoturo.com/pricing
https://shoturo.com/compare/shoturo-vs-photoroom
https://shoturo.com/compare/shoturo-vs-spyne
https://shoturo.com/compare/shoturo-vs-remove-bg
https://shoturo.com/llms.txt
```

| # | URL | Por qué |
|---|-----|---------|
| G1 | /blog/best-ai-car-photo-editor… | OpenLens unbranded “best” |
| G2 | /blog/best-ai-photo-editor-for-car-photos-2026 | Best-of 2026 |
| G3 | /use-cases/sell-car-online | Affordable private sellers |
| G4 | /use-cases/dealer-inventory-photos | Dealership unbranded |
| G5 | /product | How-to without photographer |
| G6 | /pricing | Pricing perception |
| G7 | /compare/shoturo-vs-photoroom | PhotoRoom alternative CTR |
| G8 | /compare/shoturo-vs-spyne | Spyne alternative |
| G9 | /compare/shoturo-vs-remove-bg | remove.bg alternative |
| G10 | /llms.txt | AI crawlers / GEO |

**CTR check (Performance → Queries, 28d):**

- `photoroom alternative` / `autofox alternative` / `spyne alternative` / `motorcut alternative`
- `best ai photo editor for car listings` (si hay impresiones)
- Impresiones altas + CTR ~0 → title/meta refresh next, no más URLs

Marcar `[x]` al pedir indexing de cada fila.

---

## ✅ Día 1 — hecho (10)

1. https://shoturo.com/platforms/turo
2. https://shoturo.com/blog/alternative-to-motorcut-for-car-listings
3. https://shoturo.com/blog/autofox-alternative-for-turo-hosts
4. https://shoturo.com/compare/shoturo-vs-carbg
5. https://shoturo.com/blog/spyne-and-car-studio-alternatives-for-sellers
6. https://shoturo.com/blog/car-background-removal-for-listings
7. https://shoturo.com/blog/turo-listing-photos-complete-guide-2026
8. https://shoturo.com/tools/photo-enhancer
9. https://shoturo.com/blog/turo-listing-photo-size-and-crop-safe-zone
10. https://shoturo.com/blog/turo-photos-more-bookings-less-editing

---

## ⏳ Día 2 — pendiente (7)

Copiar/pegar una por una en GSC → URL Inspection → Request indexing.

```
https://shoturo.com/tools/change-background-color
https://shoturo.com/blog/edit-car-photos-for-facebook-marketplace
https://shoturo.com/blog/remove-background-from-car-photo-guide
https://shoturo.com/blog/photoroom-alternative-for-car-listings
https://shoturo.com/blog/car-photo-background-changer-guide
https://shoturo.com/blog/best-ai-photo-editing-software-for-turo-hosts-2026
https://shoturo.com/blog/turo-listing-photo-checklist-for-hosts
```

| # | URL | Nota |
|---|-----|------|
| 11 | /tools/change-background-color | Refresh tool |
| 12 | /blog/edit-car-photos-for-facebook-marketplace | **Nueva** |
| 13 | /blog/remove-background-from-car-photo-guide | **Nueva** |
| 14 | /blog/photoroom-alternative-for-car-listings | **Nueva** |
| 15 | /blog/car-photo-background-changer-guide | **Nueva** |
| 16 | /blog/best-ai-photo-editing-software-for-turo-hosts-2026 | Refresh |
| 17 | /blog/turo-listing-photo-checklist-for-hosts | Refresh — pos 1.6, 0 clicks |

---

## ⏳ Día 3 — pendiente (6)

Tier 2 — compares, tool y platform de soporte.

```
https://shoturo.com/compare/shoturo-vs-autofox
https://shoturo.com/compare/shoturo-vs-motorcut
https://shoturo.com/compare/shoturo-vs-spyne
https://shoturo.com/compare/shoturo-vs-photoroom
https://shoturo.com/tools/background-remover
https://shoturo.com/platforms/facebook-marketplace
```

| # | URL | Nota |
|---|-----|------|
| 18 | /compare/shoturo-vs-autofox | Linked desde Autofox blog |
| 19 | /compare/shoturo-vs-motorcut | Linked desde MotorCut blog |
| 20 | /compare/shoturo-vs-spyne | Linked desde Spyne/Car Studio blog |
| 21 | /compare/shoturo-vs-photoroom | Linked desde PhotoRoom blog |
| 22 | /tools/background-remover | Tool primary background cluster |
| 23 | /platforms/facebook-marketplace | Linked desde FB Marketplace blog |

---

## No inspeccionar (sin URL propia)

Keywords absorbidas en FAQs de otros posts:

- `alternatives to autofox` → /blog/autofox-alternative-for-turo-hosts
- `alternatives to motorcut` / `motorcut alternative` → /blog/alternative-to-motorcut-for-car-listings

---

## Progreso

| Día | Hechas | Pendientes |
|-----|--------|------------|
| 1 | 10 | 13 |
| 2 | — | 7 |
| 3 | — | 6 |

Marcar `[x]` al completar cada día.

---

## Post-deploy SEO validation (2026-07-07)

Tras el deploy del plan schema + compare + tools long-tail:

### Rich Results Test (manual)

Verificar JSON-LD en:

1. https://shoturo.com/pricing — Product + FAQPage + AggregateRating (`bestRating`/`worstRating`)
2. https://shoturo.com/product — SoftwareApplication + Product + FAQPage + HowTo
3. https://shoturo.com/faq — FAQPage
4. https://shoturo.com/tools/background-remover — SoftwareApplication + FAQPage + HowTo
5. https://shoturo.com/compare/shoturo-vs-autofox — FAQPage + Article + pricing table visible
6. https://shoturo.com/compare/shoturo-vs-motorcut — FAQPage + Article + pricing table visible

### Redirect check

- https://shoturo.com/tools/car-photo-background-removal → 301 → `/tools/background-remover`
- https://shoturo.com/tools/background-changer → 301 → `/tools/change-background-color`

### GSC Enhancements (monitoreo 30/60/90d)

| Métrica | Baseline (jul 2026) | Objetivo 90d |
|---------|---------------------|--------------|
| Rich result impressions | ~13 / trimestre | > 200/mes |
| `/compare/shoturo-vs-autofox` posición | ~14 | < 10 |
| `/compare/shoturo-vs-motorcut` posición | ~17 | < 10 |
| CTR compare pages | 0.8% / 0% | > 3% |
| Tools long-tail posición | 30–50 | < 15 |

### Día 4 — schema + compare refresh (6)

```
https://shoturo.com/product
https://shoturo.com/pricing
https://shoturo.com/faq
https://shoturo.com/tools/photo-enhancer
https://shoturo.com/tools/virtual-car-photo-studio
https://shoturo.com/tools/change-background-color
```
