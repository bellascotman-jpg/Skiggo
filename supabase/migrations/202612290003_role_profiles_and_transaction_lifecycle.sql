-- Skiggo business-role records and transaction lifecycle primitives.
alter table public.member_locations
  add column if not exists verification_method text,
  add column if not exists verified_by uuid references public.profiles(id),
  add column if not exists accuracy_meters numeric(8,2);

create table if not exists public.merchant_profiles (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references public.profiles(id) on delete cascade,
 business_name text not null, business_type text not null, description text,
 phone text, address_text text, city text not null default 'Onitsha', state text not null default 'Anambra',
 verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
 kyc_submission_id uuid references public.kyc_submissions(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.driver_profiles (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references public.profiles(id) on delete cascade,
 vehicle_type text not null check (vehicle_type in ('keke','car','motorcycle','van','other')),
 vehicle_make text, vehicle_model text, vehicle_registration_last4 text, licence_last4 text, service_area text,
 verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
 kyc_submission_id uuid references public.kyc_submissions(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.task_worker_profiles (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references public.profiles(id) on delete cascade,
 headline text, bio text, skills text[] not null default '{}', service_area text,
 remote_available boolean not null default false,
 verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
 kyc_submission_id uuid references public.kyc_submissions(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_transactions (
 id uuid primary key default gen_random_uuid(),
 subject_type text not null check (subject_type in ('order','booking','ride','delivery','task')),
 subject_id uuid not null, payer_id uuid not null references public.profiles(id),
 payee_id uuid references public.profiles(id),
 amount_minor bigint not null check (amount_minor > 0),
 platform_fee_minor bigint not null default 0 check (platform_fee_minor >= 0),
 currency char(3) not null default 'NGN', payment_provider text, provider_reference text,
 payment_status text not null default 'created' check (payment_status in ('created','pending','paid','failed','cancelled','refunded','partially_refunded')),
 settlement_status text not null default 'not_due' check (settlement_status in ('not_due','pending','processing','settled','held_by_provider','disputed','reversed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(payment_provider, provider_reference)
);
create index if not exists marketplace_transactions_payer_idx on public.marketplace_transactions(payer_id, created_at desc);
create index if not exists marketplace_transactions_payee_idx on public.marketplace_transactions(payee_id, created_at desc);
create index if not exists marketplace_transactions_subject_idx on public.marketplace_transactions(subject_type, subject_id);

create table if not exists public.transaction_disputes (
 id uuid primary key default gen_random_uuid(),
 transaction_id uuid not null references public.marketplace_transactions(id),
 opened_by uuid not null references public.profiles(id), reason text not null, description text not null,
 status text not null default 'open' check (status in ('open','evidence_requested','under_review','resolved_refund','resolved_release','closed')),
 resolution text, reviewer_id uuid references public.profiles(id),
 opened_at timestamptz not null default now(), resolved_at timestamptz
);
create index if not exists transaction_disputes_status_idx on public.transaction_disputes(status, opened_at);

create table if not exists public.payment_webhook_events (
 id uuid primary key default gen_random_uuid(), provider text not null, provider_event_id text not null,
 event_type text not null, payload jsonb not null,
 processing_status text not null default 'received' check (processing_status in ('received','processing','processed','failed','ignored')),
 received_at timestamptz not null default now(), processed_at timestamptz,
 unique(provider, provider_event_id)
);
create table if not exists public.notification_preferences (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 in_app_enabled boolean not null default true, email_enabled boolean not null default true,
 whatsapp_enabled boolean not null default false, whatsapp_consent_at timestamptz, whatsapp_phone text,
 updated_at timestamptz not null default now()
);

alter table public.merchant_profiles enable row level security;
alter table public.driver_profiles enable row level security;
alter table public.task_worker_profiles enable row level security;
alter table public.marketplace_transactions enable row level security;
alter table public.transaction_disputes enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.notification_preferences enable row level security;

create policy "members read own merchant profile" on public.merchant_profiles for select to authenticated using (user_id = auth.uid());
create policy "members read own driver profile" on public.driver_profiles for select to authenticated using (user_id = auth.uid());
create policy "members read own task worker profile" on public.task_worker_profiles for select to authenticated using (user_id = auth.uid());
create policy "transaction parties read transactions" on public.marketplace_transactions for select to authenticated using (payer_id = auth.uid() or payee_id = auth.uid());
create policy "dispute parties read disputes" on public.transaction_disputes for select to authenticated using (
 opened_by = auth.uid() or exists (select 1 from public.marketplace_transactions t where t.id = transaction_id and (t.payer_id = auth.uid() or t.payee_id = auth.uid()))
);
create policy "members read own notification preferences" on public.notification_preferences for select to authenticated using (user_id = auth.uid());
create policy "members update own notification preferences" on public.notification_preferences for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke insert, update, delete on public.merchant_profiles from anon, authenticated;
revoke insert, update, delete on public.driver_profiles from anon, authenticated;
revoke insert, update, delete on public.task_worker_profiles from anon, authenticated;
revoke insert, update, delete on public.marketplace_transactions from anon, authenticated;
revoke insert, update, delete on public.transaction_disputes from anon, authenticated;
revoke insert, update, delete on public.payment_webhook_events from anon, authenticated;