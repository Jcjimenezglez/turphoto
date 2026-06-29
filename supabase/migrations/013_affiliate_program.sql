-- Affiliate program: cash commissions via Stripe Connect (replaces credit-based referral rewards).

alter table users
  add column if not exists stripe_connect_account_id text unique,
  add column if not exists connect_onboarding_complete boolean not null default false;

create table if not exists affiliate_commissions (
  id uuid primary key default gen_random_uuid(),
  affiliate_user_id uuid references users(id) on delete cascade not null,
  referred_user_id uuid references users(id) on delete cascade not null,
  stripe_session_id text not null,
  stripe_payment_intent_id text,
  stripe_charge_id text,
  gross_amount_cents int not null,
  commission_rate numeric(5, 4) not null default 0.20,
  commission_amount_cents int not null,
  status text not null check (status in (
    'pending',
    'approved',
    'paid',
    'voided',
    'blocked_abuse',
    'blocked_not_first_purchase',
    'transfer_failed'
  )),
  block_reason text,
  available_at timestamptz not null,
  stripe_transfer_id text,
  paid_at timestamptz,
  created_at timestamptz default now()
);

create unique index if not exists affiliate_commissions_stripe_session_id_idx
  on affiliate_commissions(stripe_session_id);

create unique index if not exists affiliate_commissions_referred_user_id_idx
  on affiliate_commissions(referred_user_id);

create index if not exists affiliate_commissions_affiliate_user_id_idx
  on affiliate_commissions(affiliate_user_id);

create index if not exists affiliate_commissions_payout_queue_idx
  on affiliate_commissions(status, available_at)
  where status in ('pending', 'approved');
