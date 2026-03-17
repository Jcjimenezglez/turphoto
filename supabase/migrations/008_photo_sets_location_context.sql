alter table photo_sets
add column if not exists background_country_slug text,
add column if not exists background_city_slug text,
add column if not exists background_group_slug text,
add column if not exists background_selection_source text,
add column if not exists background_selection_context jsonb not null default '{}'::jsonb;
