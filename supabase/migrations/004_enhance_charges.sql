-- enhance_charges: idempotent tracking for credit deduction per enhanced image
create table if not exists enhance_charges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  request_id text not null unique,
  created_at timestamptz default now()
);

create index if not exists enhance_charges_user_id on enhance_charges(user_id);
create index if not exists enhance_charges_request_id on enhance_charges(request_id);
