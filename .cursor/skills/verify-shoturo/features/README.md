# Shoturo features to verify

User-facing surfaces taken from `README.md` product table, `proxy.ts` matcher, marketing header (`lib/marketing-nav.ts`, `components/header.tsx`), and tool sidebar (`components/tool-nav-drawer.tsx` `SIDEBAR_LINKS`).

Start here (3–5 files). Each file is a real user journey. If a precondition (Clerk, credits, Stripe test price IDs, `FAL_KEY`) is missing, **fail the journey** and document why under Gotchas — do not skip steps to get a green run.

| File | User job | Needs secrets? |
|---|---|---|
| [marketing-landing.md](./marketing-landing.md) | Public homepage → pricing CTA → product/tool SEO pages | No (Clerk publishable key may still be required for `ClerkProvider`) |
| [pricing-checkout.md](./pricing-checkout.md) | View plans, start checkout, Stripe test payment, land on `/home` | Clerk + Stripe test + webhook |
| [editor-enhance.md](./editor-enhance.md) | Sign in, upload a car photo, Improve, download | Clerk + Supabase + credits + `FAL_KEY` |
| [garage-uploads.md](./garage-uploads.md) | Garage folders and Uploads (7-day history) | Clerk + Supabase + prior session |
| [billing-account.md](./billing-account.md) | User menu → Billing, credits badge, sign out | Clerk + Stripe customer for portal |

Admin `/admin/credits` and affiliate Connect onboarding are out of this first set.
