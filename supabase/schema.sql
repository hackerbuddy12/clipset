-- Enable extensions
create extension if not exists "pgcrypto";

-- 1) profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users not null default gen_random_uuid(),
  username text unique,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) sets (the core feature)
create table public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  caption text default '',
  hashtags text[] not null default '{}',
  platforms text[] not null default '{all}' check (platforms && array['tiktok','reels','shorts','all']),
  is_favorite boolean not null default false,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_sets_user_id on public.sets(user_id);
create index idx_sets_created_at on public.sets(created_at desc);

-- 3) usage_logs (optional: track copies for "sets copied this month" upsell)
create table public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  set_id uuid references public.sets(id) on delete set null,
  action text not null check (action in ('copy', 'export')),
  created_at timestamptz not null default now()
);

create index idx_usage_logs_user_created on public.usage_logs(user_id, created_at desc);

-- Helper: update updated_at on sets
create or replace function public.update_sets_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_sets_updated_at
before update on public.sets
for each row execute procedure public.update_sets_updated_at();

-- Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.sets enable row level security;
alter table public.usage_logs enable row level security;

-- profiles: users read/update their own row only
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- sets: full CRUD only for the owner
create policy "sets_select_own" on public.sets
  for select using (auth.uid() = user_id);

create policy "sets_insert_own" on public.sets
  for insert with check (auth.uid() = user_id);

create policy "sets_update_own" on public.sets
  for update using (auth.uid() = user_id);

create policy "sets_delete_own" on public.sets
  for delete using (auth.uid() = user_id);

-- usage_logs: insert own, select own
create policy "usage_logs_insert_own" on public.usage_logs
  for insert with check (auth.uid() = user_id);

create policy "usage_logs_select_own" on public.usage_logs
  for select using (auth.uid() = user_id);
