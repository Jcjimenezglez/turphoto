-- Optional Garage folder cover. Null means first photo by sort_index / created_at.

alter table garage_cars
  add column if not exists cover_photo_id uuid;

comment on column garage_cars.cover_photo_id is 'Optional Garage folder cover. Null means first photo by sort_index.';

do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'garage_cars_cover_photo_id_fkey'
  ) then
    alter table garage_cars
      add constraint garage_cars_cover_photo_id_fkey
      foreign key (cover_photo_id)
      references garage_photos(id)
      on delete set null;
  end if;
end $$;
