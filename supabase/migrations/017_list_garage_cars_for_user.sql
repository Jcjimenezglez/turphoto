-- One round-trip Garage grid: cars + photo counts + cover URL, including first-photo fallback.

create or replace function public.list_garage_cars_for_user(p_user_id uuid)
returns table (
  id uuid,
  title text,
  make text,
  model text,
  year integer,
  listing_url text,
  cover_photo_id uuid,
  created_at timestamptz,
  updated_at timestamptz,
  resolved_cover_photo_id uuid,
  photo_count integer,
  cover_url text
)
language sql
stable
set search_path = public
as $$
  select
    c.id,
    c.title,
    c.make,
    c.model,
    c.year,
    c.listing_url,
    c.cover_photo_id,
    c.created_at,
    c.updated_at,
    cover.id as resolved_cover_photo_id,
    (
      select count(*)::int
      from public.garage_photos p
      where p.car_id = c.id
        and p.user_id = c.user_id
    ) as photo_count,
    coalesce(cover.enhanced_url, cover.original_url) as cover_url
  from public.garage_cars c
  left join lateral (
    select p.id, p.enhanced_url, p.original_url
    from public.garage_photos p
    where p.user_id = c.user_id
      and p.car_id = c.id
      and p.id = coalesce(
        c.cover_photo_id,
        (
          select p2.id
          from public.garage_photos p2
          where p2.user_id = c.user_id
            and p2.car_id = c.id
          order by p2.sort_index asc, p2.created_at asc
          limit 1
        )
      )
    limit 1
  ) cover on true
  where c.user_id = p_user_id
  order by c.updated_at desc
  limit 50
$$;

revoke all on function public.list_garage_cars_for_user(uuid) from public;
revoke all on function public.list_garage_cars_for_user(uuid) from anon, authenticated;
grant execute on function public.list_garage_cars_for_user(uuid) to service_role;
