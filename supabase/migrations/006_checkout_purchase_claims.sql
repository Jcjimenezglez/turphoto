create table if not exists checkout_purchase_claims (
  stripe_session_id text primary key,
  stripe_customer_id text,
  initiated_clerk_user_id text,
  checkout_email text,
  price_id text not null,
  purchase_type text not null,
  plan_key text,
  credits_granted int not null default 0,
  payment_status text not null,
  claim_status text not null default 'unclaimed',
  claimed_clerk_user_id text,
  claimed_user_id uuid references users(id) on delete set null,
  claimed_email text,
  fulfilled_at timestamptz,
  claimed_at timestamptz,
  last_claim_attempt_at timestamptz,
  last_claim_attempt_email text,
  claim_review_reason text,
  claim_events jsonb not null default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists checkout_purchase_claims_status_idx
  on checkout_purchase_claims(claim_status);

create index if not exists checkout_purchase_claims_claimed_user_id_idx
  on checkout_purchase_claims(claimed_user_id);

create index if not exists checkout_purchase_claims_claimed_clerk_user_id_idx
  on checkout_purchase_claims(claimed_clerk_user_id);

create index if not exists checkout_purchase_claims_checkout_email_idx
  on checkout_purchase_claims(checkout_email);
