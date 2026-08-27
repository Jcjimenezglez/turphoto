-- Garage: durable cars, separate from 7-day photo_sets / photo_jobs History.
-- Kept photos are copied into storage prefix `garage/{user_id}/...` so the
-- job retention sweep (photos/{user_id}/ and expired photo_sets) does not
-- delete a host's cars.

create table if not exists garage_cars (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  title text not null default 'Untitled car',
  make text,
  model text,
  year integer,
  listing_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists garage_cars_user_updated_idx
  on garage_cars(user_id, updated_at desc);

create table if not exists garage_photos (
  id uuid primary key default gen_random_uuid(),
  car_id uuid references garage_cars(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  original_url text,
  enhanced_url text,
  original_path text,
  enhanced_path text,
  source_original_url text,
  source_enhanced_url text,
  shot_id text,
  analysis jsonb,
  sort_index integer not null default 0,
  created_at timestamptz not null default now(),
  constraint garage_photos_has_url check (
    original_url is not null or enhanced_url is not null
  )
);

create index if not exists garage_photos_car_sort_idx
  on garage_photos(car_id, sort_index, created_at);

create index if not exists garage_photos_user_idx
  on garage_photos(user_id, created_at desc);

create unique index if not exists garage_photos_car_source_enhanced_idx
  on garage_photos(car_id, source_enhanced_url)
  where source_enhanced_url is not null;

create unique index if not exists garage_photos_car_source_original_idx
  on garage_photos(car_id, source_original_url)
  where source_original_url is not null and source_enhanced_url is null;

comment on table garage_cars is 'Durable car records for Garage. Not swept with 7-day History jobs.';
comment on table garage_photos is 'Kept originals/edits copied into storage prefix garage/. Saving is not a credit charge.';

alter table garage_cars enable row level security;
alter table garage_photos enable row level security;
