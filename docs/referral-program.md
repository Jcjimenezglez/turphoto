# Referral program

Turns eligible customers into invitees for free credits on Shoturo.

- **Eligibility:** a user must have at least one fulfilled `plan` purchase in
  `checkout_fulfillments`. Credit-pack-only customers are not eligible.
- **Reward:** the referrer receives exactly the same number of photos (credits)
  that the referred friend purchased on their first plan checkout. The referred
  friend gets nothing extra.
- **Lifetime cap:** 500 credits earned via referrals per user. When a reward
  would cross the cap it is clamped to the remaining allowance; further rewards
  are blocked with status `blocked_cap`.
- **Cookie:** `shoturo_ref`, HttpOnly, SameSite=Lax, 30-day lifetime, Secure in
  production.
- **Domain:** referral links always use the Shoturo site origin:
  `https://shoturo.com/?ref=CODE`.

## End-to-end flow

1. Referrer copies their link from the user menu → Referrals modal.
2. Friend lands on `shoturo.com/?ref=CODE`. Middleware in
   [proxy.ts](../proxy.ts) sets the `shoturo_ref` cookie and 302s to the same
   URL without the query string.
3. Friend signs up (Clerk) and buys a plan. The Stripe Checkout session is
   created in
   [app/api/stripe/create-checkout-session/route.ts](../app/api/stripe/create-checkout-session/route.ts)
   which validates eligibility and injects `referral_code`,
   `referral_referrer_user_id`, `referral_buyer_ip` into session + payment
   intent metadata.
4. Stripe webhook (`checkout.session.completed`) runs
   `grantPurchaseToUser` in
   [lib/checkout-fulfillment.ts](../lib/checkout-fulfillment.ts). After
   crediting the buyer, `processReferralReward` runs anti-abuse and cap checks,
   inserts a `referral_rewards` row, increments the referrer's credits, and
   logs a `credit_adjustments` entry with `reason=referral_reward`.

## Anti-abuse checks (all must pass for `status=granted`)

| Check                  | Blocks with                          |
|------------------------|--------------------------------------|
| Referrer != buyer id   | `status=blocked_abuse, reason=self_referral` |
| Email normalized match | `status=blocked_abuse, reason=shared_email`  |
| `signup_ip` equal      | `status=blocked_abuse, reason=shared_ip`     |
| Stripe card fingerprint equal | `status=blocked_abuse, reason=shared_card` |
| Referred has 0 prior fulfillments | `status=blocked_not_first_purchase` |
| Referrer remaining cap > 0 | `status=blocked_cap`              |

Idempotency is enforced by two unique indexes on `referral_rewards`:
`fulfillment_session_id` (one row per Stripe checkout) and `referred_user_id`
(one granted reward per referred user over their lifetime).

## QA checklist

Run with real Stripe test-mode cards and at least two Clerk accounts.

- [ ] **Happy path.** User A buys a plan. Incognito session goes to
  `shoturo.com/?ref=<A-code>`; cookie is set; strips `?ref=` from URL. User B
  signs up, buys Casual Host (35). User A balance increases by 35; a
  `referral_rewards` row with `status=granted` exists; `credit_adjustments`
  row with `reason=referral_reward` exists.
- [ ] **Not eligible referrer.** A freshly created account with no plan
  purchase sees the Referrals modal in the "not eligible" state with a CTA to
  `/pricing`. No `referral_code` is written to `users`.
- [ ] **Repeat purchase by referred.** User B buys another plan after the
  first. No new reward is granted. A `blocked_not_first_purchase` row MAY
  appear but must not credit A further.
- [ ] **Credit-pack first purchase.** Referred user B's very first purchase is
  a credit pack. No reward row is created. The referral stays latent (not
  granted). Their next plan purchase will still not trigger a reward because
  `fulfillment_count > 1`. This is documented intended behavior.
- [ ] **Self-referral.** Same Clerk account uses its own link before buying.
  Reward is blocked with `reason=self_referral`.
- [ ] **Shared email.** Two Clerk accounts with the same email. Row in
  `referral_rewards` has `status=blocked_abuse, block_reason=shared_email`.
- [ ] **Shared IP.** Referrer and referred both checkout from the same public
  IP (x-forwarded-for). Row has `block_reason=shared_ip`.
- [ ] **Shared card fingerprint.** Same test card used by both Stripe
  customers. Row has `block_reason=shared_card`.
- [ ] **Cap clamp.** Pre-seed `users.referral_credits_earned = 490` for A. B
  buys a 35-credit plan. A's balance goes up by exactly 10;
  `referral_rewards.credits_granted = 10`, `status=granted`.
- [ ] **Cap exceeded.** Pre-seed `users.referral_credits_earned = 500`. Any
  subsequent referred plan purchase produces `status=blocked_cap`.
- [ ] **Webhook idempotency.** Re-deliver the Stripe
  `checkout.session.completed` event via the Stripe CLI. No additional
  `referral_rewards` row is written and A's balance does not change.
- [ ] **Cookie expiration.** Set `shoturo_ref` cookie, fast-forward 31 days,
  sign up and buy a plan. No referral is recorded (cookie expired client side).
- [ ] **`/api/referrals/me`.** Authenticated request returns
  `{ eligible, code, link, stats }`. Stats accurately reflect `invited`,
  `converted`, `creditsEarned`, and `creditsRemainingCap`.

## Unit tests

`npm run test:referrals` runs pure helper assertions against
[lib/referrals-shared.ts](../lib/referrals-shared.ts) (code format,
normalization, link builder, constants). Server-side DB-bound helpers in
[lib/referrals.ts](../lib/referrals.ts) and
[lib/checkout-fulfillment.ts](../lib/checkout-fulfillment.ts) rely on the
manual QA above.
