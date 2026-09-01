-- Enable RLS on every public table used by Shoturo.
--
-- Auth is Clerk, not Supabase Auth. Next.js server code reads and writes
-- through createAdminClient() (service_role), which bypasses RLS.
-- The anon key is public (NEXT_PUBLIC_SUPABASE_ANON_KEY). Without RLS,
-- PostgREST would let anyone with the project URL read, edit, and delete rows.
--
-- No policies on purpose: anon and authenticated must see zero rows.
-- This matches the existing production setting on every public table except
-- affiliate_commissions, which was created later without RLS.

alter table if exists public.users enable row level security;
alter table if exists public.videos enable row level security;
alter table if exists public.subscriptions enable row level security;
alter table if exists public.user_connections enable row level security;
alter table if exists public.photo_sets enable row level security;
alter table if exists public.enhance_charges enable row level security;
alter table if exists public.checkout_fulfillments enable row level security;
alter table if exists public.checkout_purchase_claims enable row level security;
alter table if exists public.photo_jobs enable row level security;
alter table if exists public.credit_adjustments enable row level security;
alter table if exists public.referral_rewards enable row level security;
alter table if exists public.affiliate_commissions enable row level security;
alter table if exists public.garage_cars enable row level security;
alter table if exists public.garage_photos enable row level security;
