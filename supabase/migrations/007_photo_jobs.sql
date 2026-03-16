create table if not exists photo_jobs (
  id uuid primary key default gen_random_uuid(),
  photo_set_id uuid references photo_sets(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  photo_index integer not null check (photo_index >= 0),
  shot_id text,
  original_url text not null,
  enhanced_url text,
  background text,
  lighting text,
  analysis jsonb,
  canonical_analysis jsonb,
  scene_anchor jsonb,
  input_meta jsonb,
  input_quality jsonb,
  output_quality jsonb,
  policy jsonb,
  qa jsonb,
  better_than_input boolean,
  request_id text unique,
  provider_status text,
  status text not null default 'queued'
    check (status in ('queued', 'submitting', 'provider_pending', 'result_pending', 'done', 'failed', 'cancelled')),
  error text,
  attempt_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  unique(photo_set_id, photo_index)
);

create index if not exists photo_jobs_set_status_idx on photo_jobs(photo_set_id, status, photo_index);
create index if not exists photo_jobs_user_created_idx on photo_jobs(user_id, created_at desc);
