-- Start History, session resume, and folder reads from Clerk id while access loads.

create or replace function public.list_history_photo_sets_for_clerk_user(
  p_clerk_user_id text,
  p_cutoff timestamptz
)
returns table (
  id uuid,
  title text,
  original_urls text[],
  enhanced_urls text[],
  created_at timestamptz,
  list_thumb_enhanced_url text,
  enhanced_count integer
)
language sql
stable
set search_path = public
as $$
  select
    s.id,
    s.title,
    s.original_urls,
    s.enhanced_urls,
    s.created_at,
    s.list_thumb_enhanced_url,
    s.enhanced_count
  from public.users u
  join public.photo_sets s on s.user_id = u.id
  where u.clerk_user_id = p_clerk_user_id
    and s.created_at >= p_cutoff
  order by s.created_at desc
  limit 50
$$;

create or replace function public.load_photo_set_for_clerk_user(
  p_clerk_user_id text,
  p_photo_set_id uuid
)
returns table (
  id uuid,
  title text,
  original_urls text[],
  enhanced_urls text[],
  background_preset text,
  background_country_slug text,
  background_city_slug text,
  background_group_slug text,
  background_selection_source text,
  background_selection_context jsonb,
  photos_json jsonb,
  status text,
  created_at timestamptz
)
language sql
stable
set search_path = public
as $$
  select
    s.id,
    s.title,
    s.original_urls,
    s.enhanced_urls,
    s.background_preset,
    s.background_country_slug,
    s.background_city_slug,
    s.background_group_slug,
    s.background_selection_source,
    s.background_selection_context,
    s.photos_json,
    s.status,
    s.created_at
  from public.users u
  join public.photo_sets s on s.user_id = u.id
  where u.clerk_user_id = p_clerk_user_id
    and s.id = p_photo_set_id
  limit 1
$$;

create or replace function public.list_photo_jobs_client_for_clerk_user(
  p_clerk_user_id text,
  p_photo_set_id uuid
)
returns table (
  photo_index integer,
  original_url text,
  status text,
  request_id text,
  provider_status text,
  enhanced_url text,
  error text,
  qa jsonb,
  input_quality jsonb,
  output_quality jsonb,
  policy jsonb,
  better_than_input boolean,
  created_at timestamptz,
  updated_at timestamptz,
  started_at timestamptz
)
language sql
stable
set search_path = public
as $$
  select
    j.photo_index,
    j.original_url,
    j.status,
    j.request_id,
    j.provider_status,
    j.enhanced_url,
    j.error,
    j.qa,
    j.input_quality,
    j.output_quality,
    j.policy,
    j.better_than_input,
    j.created_at,
    j.updated_at,
    j.started_at
  from public.users u
  join public.photo_jobs j on j.user_id = u.id
  where u.clerk_user_id = p_clerk_user_id
    and j.photo_set_id = p_photo_set_id
  order by j.photo_index asc
$$;

create or replace function public.get_garage_folder_for_clerk_user(
  p_clerk_user_id text,
  p_car_id uuid
)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'car', (
      select jsonb_build_object(
        'id', c.id,
        'title', c.title,
        'cover_photo_id', c.cover_photo_id
      )
      from public.garage_cars c
      join public.users u on u.id = c.user_id
      where u.clerk_user_id = p_clerk_user_id
        and c.id = p_car_id
      limit 1
    ),
    'photos', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'original_url', p.original_url,
          'enhanced_url', p.enhanced_url
        )
        order by p.sort_index asc, p.created_at asc
      )
      from public.garage_photos p
      join public.users u on u.id = p.user_id
      where u.clerk_user_id = p_clerk_user_id
        and p.car_id = p_car_id
    ), '[]'::jsonb)
  )
$$;

revoke all on function public.list_history_photo_sets_for_clerk_user(text, timestamptz) from public;
revoke all on function public.list_history_photo_sets_for_clerk_user(text, timestamptz) from anon, authenticated;
grant execute on function public.list_history_photo_sets_for_clerk_user(text, timestamptz) to service_role;

revoke all on function public.load_photo_set_for_clerk_user(text, uuid) from public;
revoke all on function public.load_photo_set_for_clerk_user(text, uuid) from anon, authenticated;
grant execute on function public.load_photo_set_for_clerk_user(text, uuid) to service_role;

revoke all on function public.list_photo_jobs_client_for_clerk_user(text, uuid) from public;
revoke all on function public.list_photo_jobs_client_for_clerk_user(text, uuid) from anon, authenticated;
grant execute on function public.list_photo_jobs_client_for_clerk_user(text, uuid) to service_role;

revoke all on function public.get_garage_folder_for_clerk_user(text, uuid) from public;
revoke all on function public.get_garage_folder_for_clerk_user(text, uuid) from anon, authenticated;
grant execute on function public.get_garage_folder_for_clerk_user(text, uuid) to service_role;
