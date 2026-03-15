create table if not exists checkout_fulfillments (
  stripe_session_id text primary key,
  stripe_customer_id text,
  clerk_user_id text not null,
  user_id uuid references users(id) on delete cascade not null,
  email text,
  price_id text not null,
  purchase_type text not null,
  plan_key text,
  credits_granted int not null default 0,
  fulfilled_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists checkout_fulfillments_user_id_idx
  on checkout_fulfillments(user_id);

create index if not exists checkout_fulfillments_clerk_user_id_idx
  on checkout_fulfillments(clerk_user_id);
