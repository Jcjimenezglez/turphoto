# Paid Onboarding QA

Use this checklist whenever the paid onboarding, free trial, or generation pipeline changes.

## Free trial wow funnel

- Landing CTA “Try it for free” sends signed-out users to `/sign-up` (signed-in → `/home`).
- New Clerk signup without checkout params redirects to `/home`.
- New Supabase user gets `credits: 1` and `trial_granted: true` (idempotent; no re-grant on login).
- Trial user can open `/home`, upload 1 photo, enhance, and download.
- Second generate is blocked; paywall copy offers “Choose a plan” → `/pricing`.
- Affiliate menu/email stay hidden until a fulfilled plan purchase.

## Auth-first checkout

- New user clicks a pricing card while signed out and is sent to `Sign up`.
- After finishing Clerk sign-up, the user is redirected to `/checkout/start`.
- Stripe checkout is created with the signed-in user already attached.
- Existing user clicks a pricing card while signed in and goes straight to `/checkout/start`.
- Signed-in user reaches Stripe without seeing `/pricing` again during the flow.
- “Buy more photos” offers the same plan tiers as `/pricing` (no cheaper custom $/photo path).

## Post-payment success

- New user purchase returns to `/checkout/success?session_id=...`.
- Success page auto-provisions and redirects to `/home`.
- Refreshing the success page still ends at `/home`.
- Signed-out access to purchase status does not reveal the checkout email.
- Legacy guest success can still recover by logging in or signing up with the purchase email.

## Entitlements

- Coupon purchase with `no_payment_required` grants credits.
- One-time package buyer can generate with credits even if subscription rows are absent.
- Subscription webhook updates do not overwrite one-time buyer credits.
- Returning buyer with remaining credits can upload and edit immediately.
- Trial-only users keep `/home` access after spending the free credit (`trial_granted`), but cannot generate until they buy.

## Generation pipeline

- First edit after purchase works on a fresh `/home` load.
- Refreshing during processing restores in-flight work from the backend.
- Mobile suspend/resume continues polling job state after the page resumes.
- Provider transient failure moves the job through `result_pending` and either recovers or fails visibly.
- Provider terminal failure marks the job as failed and shows an actionable error to the user.
- Stopping processing cancels queued and active jobs cleanly.

## Output state

- Completed photos appear progressively while the batch is still running.
- History includes processing and error sessions from the last 7 days.
- Saved sessions read improved images from `photos_json` even if `enhanced_urls` contains gaps.
- Re-running one failed photo only re-enqueues that photo.
