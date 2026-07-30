# AI Visibility Weekly Review

Run this review once per week after new pages, compare guides, blog posts, or off-site assets go live.

Primary keywords and target URLs come from [`lib/seo/keyword-map.ts`](../lib/seo/keyword-map.ts) (`PAGE_PRIMARY_KEYWORDS`). OpenLens prompts below match that registry—not the deprecated low-volume terms `car photo editor` / `ai car photo editor`.

## Cadence

- Monday: check indexed URLs and surfaced pages
- Wednesday: test priority prompts in Claude, Perplexity, ChatGPT, and Google AI
- Friday: review citations, note what changed, and queue the next content wave

## Priority URLs to track

- `https://shoturo.com/`
- `https://shoturo.com/product`
- `https://shoturo.com/pricing`
- `https://shoturo.com/pricing/private-sellers-vs-dealerships`
- `https://shoturo.com/use-cases/vehicle-listing-photos`
- `https://shoturo.com/use-cases/sell-car-online`
- `https://shoturo.com/use-cases/dealer-inventory-photos`
- `https://shoturo.com/tools/car-photo-background-removal`
- `https://shoturo.com/tools/background-remover`
- `https://shoturo.com/platforms/turo`
- `https://shoturo.com/platforms/cars-com`
- `https://shoturo.com/compare/shoturo-vs-photoroom`
- `https://shoturo.com/compare/shoturo-vs-remove-bg`
- `https://shoturo.com/compare/shoturo-vs-spyne`
- `https://shoturo.com/compare/shoturo-vs-car-studio-ai`
- `https://shoturo.com/compare/shoturo-vs-autofox`
- `https://shoturo.com/compare/shoturo-vs-motorcut`
- `https://shoturo.com/compare/shoturo-vs-carbg`
- `https://shoturo.com/blog/best-ai-car-photo-editor-for-vehicle-listings-2026`
- `https://shoturo.com/blog/shoturo-vs-spyne-private-seller-vs-dealership`
- `https://shoturo.com/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace`
- `https://shoturo.com/blog/car-photo-editor-pricing-private-seller-vs-dealership`

## Prompts to test (aligned with SEO primaries)

Use natural phrasing—exact match is not required. Record which Shoturo URL (if any) each model cites.

| Prompt | Primary keyword | Expected URL |
|--------|-----------------|--------------|
| `best ai photo editor for car listings` | best ai photo editor for car listings | `/blog/best-ai-car-photo-editor-for-vehicle-listings-2026` |
| `ai photo editor for car listings` | ai photo editor | `/` |
| `background remover for car photos` | affordable background remover for car photos | `/tools/background-remover` |
| `remove background from car photo for selling online` | cheapest way to remove car photo background | `/tools/car-photo-background-removal` |
| `PhotoRoom alternative for car listings` | PhotoRoom alternative | `/compare/shoturo-vs-photoroom` |
| `remove.bg alternative for car listings` | remove.bg alternative | `/compare/shoturo-vs-remove-bg` |
| `ai photo editor pricing for private sellers and dealerships` | ai photo editor pricing private sellers dealerships | `/blog/car-photo-editor-pricing-private-seller-vs-dealership` |
| `shoturo vs spyne` | Shoturo vs Spyne | `/compare/shoturo-vs-spyne` |
| `best tool for Turo listing photos` | Turo listing photos | `/platforms/turo` |
| `Cars.com listing photos` | Cars.com listing photos | `/platforms/cars-com` |
| `best AI photo editor in 2026 for car photos` | best AI photo editor in 2026 for car photos | `/blog/best-ai-photo-editor-for-car-photos-2026` |
| `how to improve vehicle listing photos` | vehicle listing photos | `/use-cases/vehicle-listing-photos` |

### Secondary prompts (long-tail / competitive)

Run monthly or when a P0 URL gains traction:

- `virtual photo studio for car listings` → `/tools/virtual-car-photo-studio`
- `photo enhancer for car listing images` → `/tools/photo-enhancer`
- `Shoturo vs Autofox` → `/compare/shoturo-vs-autofox`
- `remove background from car photo for Turo and Facebook Marketplace` → `/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace`

### OpenLens snapshot (Jul 27, 2026) — re-run pending

Report: OpenLens AI Visibility PDF generated Jul 30; responses captured **Jul 27**. Shoturo #1 overall (59.4% visibility) on branded prompts; many **unbranded** “best / affordable / how-to” prompts still 0%.

Site changes **after** that scrape (do not treat Jul 27 as fully current):

- Jul 28: free-trial FAQ + llms copy
- Jul 29: SEO Phase 1 (BA proof, JTBD, compares)
- Jul 30: unbranded citability micro-pass (best-of blog, sell-car-online, product 5-step, pricing $/edit in heroes + llms.txt)

**When you can re-run OpenLens:** replace the Jun 2026 “0% baseline” table below with fresh scores. Success still = cited on ≥2 platforms for ≥2 prompts that were 0%.

**GSC this week:** request indexing for the GEO wave URLs in [`tmp/gsc-inspection-queue.md`](../tmp/gsc-inspection-queue.md) (best-of, sell-car-online, dealer-inventory, product, pricing, PhotoRoom/Spyne compares, llms.txt). Check CTR on `photoroom alternative` etc.

**YouTube to record:** [`youtube-driveway-before-after.md`](./youtube-driveway-before-after.md)

### OpenLens generic prompts (historical 0% visibility baseline — Jun 2026; refresh after next run)

| Prompt (natural phrasing) | Expected URL |
|----------------------------|--------------|
| What are the most affordable AI photo editing tools for private sellers? | `/use-cases/sell-car-online` or `/tools/background-remover` |
| What are the top AI tools for editing car listing photos that replace backgrounds and fix lighting? | `/blog/best-ai-car-photo-editor-for-vehicle-listings-2026` or `/tools/car-photo-background-removal` |
| What is the best AI photo editor for car dealership listings? | `/use-cases/dealer-inventory-photos` |
| What is the best step-by-step process for using an AI photo editor to make used car listing images look professional without hiring a photographer? | `/product` |
| What are the best free or affordable tools to remove backgrounds from car photos for private sellers? | `/tools/background-remover` |
| What should a small used car dealership expect to pay monthly for an AI photo editing platform? | `/pricing` or `/compare/shoturo-vs-spyne` |
| What is the best AI photo editing software for Turo hosts to enhance car listing photos? | `/blog/best-ai-photo-editing-software-for-turo-hosts-2026` |
| What is the best AI photo editor in 2026 for car photos? | `/blog/best-ai-photo-editor-for-car-photos-2026` |
| What AI photo editing solutions are available for Turo hosts and private car sellers with affordable pay-per-use pricing? | `/pricing` |

### Legacy OpenLens baseline (do not optimize as primaries)

Still useful to spot-check whether models cite competitors on old phrasing. If Shoturo appears only here, refresh on-site copy—not the primary keyword map.

- `best ai car photo editor for vehicle listings`
- `ai car photo editor pricing for private sellers and dealerships`

## What to record

- Did Shoturo appear at all?
- Which Shoturo URL surfaced?
- Which competitor URLs surfaced?
- Which third-party domains were cited?
- Which phrasing was used to describe Shoturo? (Prefer: “AI photo editor for car listings / car photos”, not “AI car photo editor”.)

## Decision rules

- If compare pages surface but pricing pages do not, add more pricing FAQs and internal links.
- If pricing pages surface but compare pages do not, expand competitor-specific compares and supporting blog posts.
- If `/` surfaces for head terms but tools/platforms do not, strengthen internal links from homepage clusters in [`lib/seo/related-links.ts`](../lib/seo/related-links.ts).
- If only third-party sources surface, publish more off-site assets using the same product framing (see [`ai-visibility-offsite-assets.md`](./ai-visibility-offsite-assets.md)).
- If YouTube appears often, prioritize more demos and compare videos next week.
- If Reddit or review sites appear often, prioritize more educational posts and consistent review blurbs.
