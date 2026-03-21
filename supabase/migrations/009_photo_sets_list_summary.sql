-- Lightweight list fields for history/API without loading photos_json
alter table photo_sets add column if not exists list_thumb_enhanced_url text;
alter table photo_sets add column if not exists enhanced_count integer not null default 0;
alter table photo_sets add column if not exists last_activity_at timestamptz;

comment on column photo_sets.list_thumb_enhanced_url is 'First enhanced image URL for history thumbnails; reduces need to scan photos_json in list queries.';
comment on column photo_sets.enhanced_count is 'Number of photos with an enhanced URL in this set.';
comment on column photo_sets.last_activity_at is 'Last client or server write touching this set.';
