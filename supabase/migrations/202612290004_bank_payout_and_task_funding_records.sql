-- Bank payout destinations and task-funding / withdrawal workflow.
-- Skiggo records marketplace payment events; a regulated payment provider handles bank rails.
create table if not exists public.payout_accounts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 provider text not null, provider_recipient_code text not null,
 bank_code text not null, bank_name text not null, account_name text not null,
 account_number_last4 char(4) not null, currency char(3) not null default 'NGN',
 verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
 is_default boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(provider, provider_recipient_code)
);
create index if not exists payout_accounts_user_idx on public.payout_accounts(user_id);

create table if not exists public.payout_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id),
 payout_account_id uuid not null references public.payout_accounts(id),
 amount_minor bigint not null check (amount_minor > 0), currency char(3) not null default 'NGN',
 status text not null default 'requested' check (status in ('requested','approved','processing','paid','failed','rejected','cancelled')),
 provider text, provider_transfer_reference text, idempotency_key text not null unique,
 failure_reason text, requested_at timestamptz not null default now(),
 processed_at timestamptz, updated_at timestamptz not null default now(),
 unique(provider, provider_transfer_reference)
);
create index if not exists payout_requests_user_idx on public.payout_requests(user_id, requested_at desc);
create index if not exists payout_requests_status_idx on public.payout_requests(status, requested_at);

create table if not exists public.provider_virtual_accounts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 provider text not null, provider_customer_code text, provider_account_id text not null,
 bank_name text, account_number_last4 char(4), account_name text,
 status text not null default 'pending' check (status in ('pending','active','suspended','closed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(provider, provider_account_id), unique(user_id, provider)
);
create index if not exists provider_virtual_accounts_user_idx on public.provider_virtual_accounts(user_id);

alter table public.payout_accounts enable row level security;
alter table public.payout_requests enable row level security;
alter table public.provider_virtual_accounts enable row level security;
create policy "members read own payout accounts" on public.payout_accounts for select to authenticated using (user_id = auth.uid());
create policy "members read own payout requests" on public.payout_requests for select to authenticated using (user_id = auth.uid());
create policy "members read own virtual account metadata" on public.provider_virtual_accounts for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.payout_accounts from anon, authenticated;
revoke insert, update, delete on public.payout_requests from anon, authenticated;
revoke insert, update, delete on public.provider_virtual_accounts from anon, authenticated;