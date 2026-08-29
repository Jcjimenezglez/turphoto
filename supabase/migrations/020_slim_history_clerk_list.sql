-- History list no longer ships original_urls or empty enhanced slots over PostgREST.

drop function if exists public.list_history_photo_sets_for_clerk_user(text, timestamptz);

create function public.list_history_photo_sets_for_clerk_user(
  p_clerk_user_id text,
  p_cutoff timestamptz
)
returns table (
  id uuid,
  title text,
  enhanced_photos jsonb,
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
    coalesce((
      select jsonb_agg(
        jsonb_build_object('index', (t.ord - 1), 'url', trim(t.url))
        order by t.ord
      )
      from unnest(coalesce(s.enhanced_urls, '{}'::text[])) with ordinality as t(url, ord)
      where t.url is not null and length(trim(t.url)) > 0
    ), '[]'::jsonb) as enhanced_photos,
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

revoke all on function public.list_history_photo_sets_for_clerk_user(text, timestamptz) from public;
revoke all on function public.list_history_photo_sets_for_clerk_user(text, timestamptz) from anon, authenticated;
grant execute on function public.list_history_photo_sets_for_clerk_user(text, timestamptz) to service_role;
