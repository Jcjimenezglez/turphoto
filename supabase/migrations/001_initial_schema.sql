-- users: sync with Clerk, store stripe customer
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  email text,
  stripe_customer_id text,
  credits int default 0,
  plan text,
  created_at timestamptz default now()
);

-- videos: video projects
create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  title text,
  prompt text,
  script text,
  voice_id text,
  status text default 'draft',
  video_url text,
  subtitles jsonb default '[]',
  created_at timestamptz default now()
);

-- subscriptions: Stripe subscription cache (one per user)
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references users(id) on delete cascade,
  stripe_subscription_id text,
  stripe_price_id text,
  status text,
  current_period_end timestamptz
);

-- user_connections: OAuth tokens for YouTube/TikTok
create table if not exists user_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  platform text not null,
  access_token text,
  refresh_token text,
  expires_at timestamptz,
  created_at timestamptz default now(),
  unique(user_id, platform)
);

-- RLS: Using service_role key for server-side bypasses RLS.
-- For anon key + Clerk JWT integration, configure Supabase Auth to accept Clerk JWT.
