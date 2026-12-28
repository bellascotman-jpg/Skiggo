-- Skiggo authentication migration.
-- Better Auth owns sign-up, sign-in, password verification and sessions.
-- Supabase remains the Postgres/Data API layer; its Auth email/password flow is
-- no longer used by the Skiggo application.
--
-- IDs remain UUID strings so the existing auth.uid() RLS policies continue
-- to work with Better Auth's ES256 JWT subject claim.

create schema if not exists better_auth;

create table if not exists better_auth."user" (
  id text primary key,
  name text not null,
  email text not null unique,
  "emailVerified" boolean not null default false,
  image text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "accountType" text not null default 'customer'
    check ("accountType" in ('customer', 'provider'))
);

create table if not exists better_auth.session (
  id text primary key,
  "expiresAt" timestamptz not null,
  token text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text not null references better_auth."user"(id) on delete cascade
);

create index if not exists better_auth_session_user_id_idx
  on better_auth.session ("userId");

create table if not exists better_auth.account (
  id text primary key,
  "accountId" text not null,
  "providerId" text not null,
  "userId" text not null references better_auth."user"(id) on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  password text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  constraint better_auth_account_provider_account_unique unique ("providerId", "accountId")
);

create index if not exists better_auth_account_user_id_idx
  on better_auth.account ("userId");

create table if not exists better_auth.verification (
  id text primary key,
  identifier text not null,
  value text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz default now(),
  "updatedAt" timestamptz default now()
);

create index if not exists better_auth_verification_identifier_idx
  on better_auth.verification (identifier);

create table if not exists better_auth.jwks (
  id text primary key,
  "publicKey" text not null,
  "privateKey" text not null,
  "createdAt" timestamptz not null default now(),
  "expiresAt" timestamptz,
  alg text,
  crv text
);

-- Preserve existing member IDs and bcrypt password hashes. This allows
-- previously confirmed users to keep their existing email/password credentials.
insert into better_auth."user"
  (id, name, email, "emailVerified", "createdAt", "updatedAt", "accountType")
select
  u.id::text,
  coalesce(nullif(p.full_name, ''), nullif(u.raw_user_meta_data ->> 'full_name', ''), split_part(u.email, '@', 1)),
  lower(u.email),
  (u.email_confirmed_at is not null),
  coalesce(u.created_at, now()),
  coalesce(u.updated_at, u.created_at, now()),
  case when p.account_type = 'provider' then 'provider' else 'customer' end
from auth.users u
left join public.profiles p on p.id = u.id
where u.email is not null
  and u.encrypted_password is not null
  and u.deleted_at is null
on conflict (id) do nothing;

insert into better_auth.account
  (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
select
  gen_random_uuid()::text,
  u.id::text,
  'credential',
  u.id::text,
  u.encrypted_password,
  coalesce(u.created_at, now()),
  coalesce(u.updated_at, u.created_at, now())
from auth.users u
where u.email is not null
  and u.encrypted_password is not null
  and u.deleted_at is null
on conflict ("providerId", "accountId") do nothing;

-- New Better Auth users are created in better_auth."user" and receive their
-- public profile through the server-side Better Auth database hook.
alter table public.profiles
  drop constraint if exists profiles_id_fkey;

-- Keep the existing RLS policies. Supabase auth.uid() casts the JWT sub claim
-- to UUID, and Better Auth is configured to issue UUID subjects plus role=authenticated.
