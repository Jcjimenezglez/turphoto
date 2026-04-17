-- Referral program: unique per-user referral codes, optional linkage to the
-- user who referred the account, running total of earned referral credits (for
-- the 500 cap), and the first-seen IP used for anti-abuse comparisons.
alter table users
  add column if not exists referral_code text unique,
  add column if not exists referred_by_user_id uuid references users(id) on delete set null,
  add column if not exists referral_credits_earned int not null default 0,
  add column if not exists signup_ip inet;

create index if not exists users_referred_by_user_id_idx
  on users(referred_by_user_id);

-- referral_rewards: audit log plus source of truth for reward idempotency.
-- Unique indexes guarantee (a) one reward row per fulfilled checkout and
-- (b) at most one granted reward per referred user across their lifetime.
create table if not exists referral_rewards (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid references users(id) on delete cascade not null,
  referred_user_id uuid references users(id) on delete cascade not null,
  fulfillment_session_id text not null,
  credits_granted int not null default 0,
  status text not null check (status in (
    'granted',
    'voided',
    'blocked_abuse',
    'blocked_cap',
    'blocked_not_first_purchase'
  )),
  block_reason text,
  created_at timestamptz default now()
);

create unique index if not exists referral_rewards_fulfillment_session_id_idx
  on referral_rewards(fulfillment_session_id);

create unique index if not exists referral_rewards_referred_user_id_idx
  on referral_rewards(referred_user_id);

create index if not exists referral_rewards_referrer_user_id_idx
  on referral_rewards(referrer_user_id);
