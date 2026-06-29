# Affiliate program

Cash commissions for customers who refer paying users, paid via **Stripe Connect Express**.

- **Eligibility:** a user must have at least one fulfilled `plan` purchase in
  `checkout_fulfillments`. Credit-pack-only customers are not eligible.
- **Reward:** **20%** of the referred friend's **first plan purchase** (gross
  checkout amount). The referred friend gets no discount from the program.
- **Verification:** commission is created when `checkout.session.completed`
  fulfills the buyer's first plan (`status=pending`).
- **Hold:** 30 days before the commission becomes payable (refund protection).
- **Payout:** Stripe Connect transfer to the affiliate's bank. Minimum **$25**
  accumulated approved balance per payout batch.
- **Cookie:** `shoturo_ref`, HttpOnly, SameSite=Lax, 30-day lifetime, Secure in
  production.
- **Domain:** affiliate links use `https://shoturo.com/?ref=CODE`.

## End-to-end flow

1. Affiliate copies their link from the user menu → Affiliate modal.
2. Friend lands on `shoturo.com/?ref=CODE`. Middleware in
   [proxy.ts](../proxy.ts) sets the `shoturo_ref` cookie and 302s to the same
   URL without the query string.
3. Friend signs up (Clerk) and buys a plan. Stripe Checkout injects referral
   metadata (same as before).
4. Webhook fulfillment runs `processAffiliateCommission` in
   [lib/affiliate-commissions.ts](../lib/affiliate-commissions.ts) — inserts
   `affiliate_commissions` row with `status=pending`.
5. Affiliate completes **Stripe Connect Express** onboarding (`Set up payouts`
   in the modal).
6. Daily cron [`/api/cron/affiliate-payouts`](../app/api/cron/affiliate-payouts/route.ts)
   approves matured commissions and creates Stripe transfers when balance ≥
   $25 and Connect onboarding is complete.

## Anti-abuse checks

Same rules as the former credit referral program (self-referral, shared
email/IP/card, first plan purchase only).

## Stripe Dashboard setup

1. Enable **Connect** on your Stripe account.
2. Add webhook events: `account.updated`, `charge.refunded` (in addition to
   existing checkout events).
3. Set `CRON_SECRET` in Vercel for the daily payout cron.

## QA checklist

- [ ] Happy path: A buys plan, B visits `/?ref=A`, buys Casual Host →
  `affiliate_commissions` row `pending` with 20% of gross.
- [ ] Connect onboarding completes → `users.connect_onboarding_complete=true`.
- [ ] After hold + cron + ≥$25 balance → `status=paid`, `stripe_transfer_id` set.
- [ ] Refund on referred purchase → commission `voided`.
- [ ] Repeat plan purchase by referred → `blocked_not_first_purchase`.
