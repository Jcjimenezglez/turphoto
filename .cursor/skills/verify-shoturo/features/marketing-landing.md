# Marketing landing and SEO pages

Public Shoturo site: homepage, header, pricing entry, product/tool marketing templates.

## Sub-features

- Homepage hero (`HOME_HERO` in `lib/seo/problem-hero-copy.ts`) and primary CTA (`MarketingCtaLink`).
- Header: logo, `aria-label="Main navigation"` mega menus (Product / Solutions / Resources), Pricing, Login, mobile `aria-label="Open menu"`.
- Signed-out CTA goes to `/pricing`; signed-in CTA goes to `/home` (`MARKETING_PRIMARY_CTA_HREF_*`). Signed-in `GET /` redirects to `/home` (`proxy.ts`).
- Footer CTA band and tool/platform/use-case links.
- Representative marketing routes that share templates: `/product`, `/pricing`, `/tools/background-remover`, `/platforms/turo` (also in `.lighthouserc.json`).

## How to get to it (user POV)

Open `http://127.0.0.1:$SHOTURO_PORT/` in a private window (signed out). Read the H1. Use **View pricing** (`aria-label="View Shoturo pricing and buy photo credits"`) or header **Pricing**. Open **Login** only if checking `/sign-in` (Clerk). From Product menu, open **Background remover** (`/tools/background-remover`).

## Driving it with HTTP + browser

No Playwright suite in-repo. Prefer the helper, then a browser:

```bash
node .cursor/skills/verify-shoturo/scripts/drive-marketing.mjs
```

Manual / CDP:

1. `GET /` — 200, H1 `Change the background. Fix the light. Same car, listing-ready.`
2. Click `aria-label="View Shoturo pricing and buy photo credits"` → URL `/pricing`, copy includes `One-time credit packs`.
3. Header Pricing link → same route.
4. `GET /product` — 200.
5. `GET /tools/background-remover` — 200 (`ToolMarketingPage`).
6. Save HTML and screenshots under `$SHOTURO_EVIDENCE_DIR`.
7. `GET /api/pricing-config` — observe `plans[].priceId` (empty means checkout buttons disabled; that is a **pricing-checkout** failure, not this page’s HTML failure).

Pass: homepage and `/pricing` 200 with the strings above; CTA aria-label present; `/product` and one `/tools/[slug]` 200.

## Gotchas

- If `ClerkProvider` errors without `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, the homepage is not usable — fail and name the missing key.
- `docs/paid-onboarding-qa.md` “Try it for free” → `/sign-up` may not match current CTA copy (`View pricing` → `/pricing`).
- Do not treat Lighthouse CI (`.lighthouserc.json`) as this journey.
- Signed-in agents will never see the marketing homepage (`/` → `/home`).
