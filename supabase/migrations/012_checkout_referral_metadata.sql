-- Persist referral metadata on checkout claims so webhook reconciliation does
-- not lose the referrer after the Stripe session is recorded.
alter table checkout_purchase_claims
  add column if not exists referral_code text,
  add column if not exists referral_referrer_user_id uuid references users(id) on delete set null,
  add column if not exists referral_buyer_ip inet;

create index if not exists checkout_purchase_claims_referral_referrer_user_id_idx
  on checkout_purchase_claims(referral_referrer_user_id);
