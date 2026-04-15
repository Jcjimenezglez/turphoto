create table if not exists credit_adjustments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  admin_clerk_user_id text not null,
  admin_email text,
  delta int not null,
  before_credits int not null,
  after_credits int not null,
  reason text not null,
  created_at timestamptz default now()
);

create index if not exists credit_adjustments_user_id_idx
  on credit_adjustments(user_id);

create index if not exists credit_adjustments_admin_clerk_user_id_idx
  on credit_adjustments(admin_clerk_user_id);
