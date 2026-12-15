# Billing and account menu

Payments page and account chrome after a user exists.

## Sub-features

- User menu `aria-label="User menu"`: Settings (Clerk profile), **Billing** → `/billing`, Affiliate modal, Feedback mailto, **Sign out** → `/`.
- Credits badge `aria-label="{n} photos left. Add more."` opens buy-more dialog (same plan tiers as pricing).
- `/billing`: **Payments**, Stripe portal **ManageBillingButton**, purchase history (empty copy `No payments yet.`).
- Sign-out: `/` as marketing (not redirected to `/home`).

## How to get to it (user POV)

Sign in so `/home` loads. Open the user menu in the sidebar footer. Choose Billing. Optionally open the credit number to buy more (Stripe test only). Sign out and confirm the marketing homepage.

## Driving it with HTTP + browser

1. Fail if `/home` redirects to `/sign-in` or `/pricing`.
2. Click `aria-label="User menu"` → **Billing** → `/billing`, heading **Payments**.
3. Empty history is OK for a never-paid test user; after `pricing-checkout`, a row should show title, amount, photo count, Paid/Processing.
4. Portal button: Stripe customer portal in **test** mode. If `STRIPE_SECRET_KEY` missing, the API errors — fail, do not skip.
5. **Sign out** → `/` 200 with marketing hero (session gone).

## Gotchas

- Affiliate item is visible in the menu even when QA says hide until paid (`docs/paid-onboarding-qa.md`); record actual UI.
- Admin credits page is a different feature (`lib/admin-access.ts` email allow-list).
- Never open the live Stripe dashboard or charge a real card.
