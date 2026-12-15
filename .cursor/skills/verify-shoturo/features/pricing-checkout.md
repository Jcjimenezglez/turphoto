# Pricing and checkout

Buy a one-time credit pack (not a subscription). Plans in `lib/billing.ts`: Casual host $29.99 / 35, Semi-pro $89.99 / 100 (featured), Fleet $219.99 / 250, Large fleet $499.99 / 600.

## Sub-features

- `/pricing` cards from `GET /api/pricing-config` (`components/pricing-cards.tsx`).
- Featured plan button **Get started**; others **Buy {name} package**. Disabled when `priceId` is blank.
- Click → `/checkout/start?price_id=…`. Unsigned → `/sign-up?checkout_price_id=…` then back to start (`app/(marketing)/checkout/start/page.tsx`).
- Stripe Checkout (test), return `/checkout/success?session_id=…`, provision credits, redirect `/home`.
- Webhook `POST /api/webhooks/stripe` (`checkout.session.completed`). Local: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.

## How to get to it (user POV)

From `/`, click **View Shoturo pricing and buy photo credits**. On `/pricing`, pick Semi-pro **Get started** (or another pack). Complete Clerk sign-up/sign-in with a **test** email. On Stripe Checkout use test card `ACCT-000015`, any future expiry, any CVC. Wait for `/home`.

## Driving it with HTTP + browser

1. Doctor must pass.
2. `GET /api/pricing-config` — every plan `priceId` must be non-empty. If any is empty, **fail** (Stripe price env missing). Do not click disabled buttons and call that success.
3. Browser: `/pricing` → **Get started** → URL contains `/checkout/start` or `/sign-up?checkout_price_id=`.
4. After auth, Stripe-hosted page. Pay with **test** card only.
5. Observe: success URL, `users.credits` in Supabase for that Clerk id, Stripe test event `checkout.session.completed`. `GET /api/me` after sign-in shows credits and `hasAccess`.

Pass: test-mode charge (or `no_payment_required` coupon in test), credits on the user row, `/home` loads without redirect to `/pricing`.

## Gotchas

- Live `sk_live_` keys are forbidden for this skill.
- Without `STRIPE_WEBHOOK_SECRET` + `stripe listen`, success page may hang or fail to provision — fail and say webhook not forwarded.
- `requireToolPageAccess` sends users with 0 credits to `/pricing` even if they are signed in.
- Coupon / `no_payment_required` is allowed in Stripe **test**; still verify the fulfillment row.
