-- PAPERFLOW on Neon Postgres (Vercel Marketplace), replacing Supabase since 2026-12-02.
-- The same tables as supabase/migrations, without Supabase's auth schema: accounts live in
-- public.accounts and the app checks ownership on the server (there is no row level security;
-- the database is reached only from PAPERFLOW's server code).

create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  -- scrypt$<salt>$<hash>; null for an account carried over without a password (reset link sets one).
  password_hash text,
  display_name text,
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);

create table if not exists profiles (
  id uuid primary key references accounts (id) on delete cascade,
  display_name text,
  avatar_url text,
  storage_quota_bytes bigint default 209715200,
  storage_mode text not null default 'cloud' check (storage_mode in ('cloud', 'local')),
  plan text not null default 'tester' check (plan in ('tester', 'basic', 'pro', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists documents (
  user_id uuid not null references accounts (id) on delete cascade,
  id text not null,
  filename text not null,
  title text not null,
  byte_length bigint not null check (byte_length > 0),
  page_count integer not null,
  storage_path text,
  metadata jsonb not null default '{}'::jsonb,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists annotations (
  user_id uuid not null references accounts (id) on delete cascade,
  id text not null,
  document_id text not null,
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists annotations_document on annotations (user_id, document_id);

create table if not exists translations (
  user_id uuid not null references accounts (id) on delete cascade,
  document_id text not null,
  unit_id text not null,
  prompt_version text not null,
  page_index integer not null default 0,
  text text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, document_id, unit_id)
);

create table if not exists shared_translations (
  source_hash text primary key,
  prompt_version text not null,
  text text not null,
  hits integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists credit_usage (
  user_id uuid not null references accounts (id) on delete cascade,
  month text not null,
  used integer not null default 0 check (used >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

create or replace function storage_used_bytes(uid uuid) returns bigint
language sql stable as $$
  select coalesce(sum(byte_length), 0)::bigint from documents where user_id = uid and storage_path is not null;
$$;

create or replace function consume_credits(uid uuid, period text, amount integer)
returns integer language plpgsql as $$
declare total integer;
begin
  insert into credit_usage (user_id, month, used) values (uid, period, greatest(amount, 0))
  on conflict (user_id, month) do update set used = credit_usage.used + greatest(amount, 0), updated_at = now()
  returning used into total;
  return total;
end;
$$;
