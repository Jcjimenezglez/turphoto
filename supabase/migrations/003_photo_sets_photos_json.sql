alter table photo_sets
add column if not exists photos_json jsonb not null default '[]'::jsonb;
