-- Storage bucket for car photos (public read for display)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
select 'photos', 'photos', true, 10485760, '["image/jpeg","image/png","image/webp","image/avif"]'::jsonb
where not exists (select 1 from storage.buckets where id = 'photos');

-- photo_sets: Turo-style photo sessions (car photos with AI enhancement)
create table if not exists photo_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  title text default 'Untitled set',
  original_urls text[] not null default '{}',
  enhanced_urls text[] not null default '{}',
  background_preset text,
  status text default 'draft' check (status in ('draft', 'processing', 'done', 'error')),
  created_at timestamptz default now()
);

create index if not exists photo_sets_user_created on photo_sets(user_id, created_at desc);
