-- Skiggo marketplace foundation: one identity, multiple role records.
-- Additive migration. Existing profiles, provider_profiles and Better Auth sessions are preserved.
-- Roles are capabilities; the active workspace is a UI preference, never an authorization grant.

alter table better_auth."user"
  drop constraint if exists "user_accountType_check";
alter table better_auth."user"
  add column if not exists "activeRole" text not null default 'customer';

create table if not exists public.member_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('customer','merchant','professional','driver','task_worker','admin','operations')),
  status text not null default 'active' check (status in ('pending','active','suspended','revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, role)
);
create index if not exists member_roles_user_status_idx on public.member_roles(user_id, status);

-- Every member is a customer by default. Existing provider accounts retain their capability.
insert into public.member_roles(user_id, role, status)
select id, 'customer', 'active' from public.profiles
on conflict (user_id, role) do nothing;
insert into public.member_roles(user_id, role, status)
select id, 'professional', 'active' from public.profiles where account_type = 'provider'
on conflict (user_id, role) do nothing;

create table if not exists public.member_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  address_text text not null,
  area text,
  city text not null default 'Onitsha',
  state text not null default 'Anambra',
  country text not null default 'Nigeria',
  latitude double precision,
  longitude double precision,
  is_default boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  check ((latitude is null and longitude is null) or (latitude between -90 and 90 and longitude between -180 and 180))
);
create index if not exists member_locations_user_idx on public.member_locations(user_id);

create table if not exists public.kyc_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_type text not null default 'individual' check (subject_type in ('individual','business','driver','professional')),
  provider text,
  provider_reference text,
  status text not null default 'not_started' check (status in ('not_started','pending','in_review','verified','rejected','expired')),
  legal_name text,
  document_type text,
  document_last4 text,
  evidence_storage_path text,
  reviewer_id uuid references public.profiles(id),
  review_notes text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists kyc_user_status_idx on public.kyc_submissions(user_id, status);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  conversation_type text not null default 'direct' check (conversation_type in ('direct','order','booking','task','support','dispute')),
  subject text,
  order_id uuid,
  task_id uuid,
  created_by uuid not null references public.profiles(id),
  last_message_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  muted_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key(conversation_id, user_id)
);
create index if not exists conversation_participant_user_idx on public.conversation_participants(user_id);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null,
  attachment_path text,
  message_type text not null default 'text' check (message_type in ('text','image','file','system')),
  edited_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  check (length(body) <= 10000)
);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at desc);

create table if not exists public.app_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_key text not null,
  title text not null,
  body text not null,
  action_url text,
  channel text not null default 'in_app' check (channel in ('in_app','email','whatsapp','sms','push')),
  delivery_status text not null default 'queued' check (delivery_status in ('queued','sent','delivered','failed','read','skipped')),
  provider_reference text,
  read_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists app_notifications_user_created_idx on public.app_notifications(user_id, created_at desc);

-- Ledger is append-only. Payment provider events are idempotent by provider + event reference.
create table if not exists public.transaction_ledger (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null,
  user_id uuid references public.profiles(id),
  entry_type text not null check (entry_type in ('charge','platform_fee','merchant_payable','provider_payable','refund','payout','reversal','adjustment')),
  direction text not null check (direction in ('debit','credit')),
  amount_minor bigint not null check (amount_minor > 0),
  currency char(3) not null default 'NGN',
  status text not null default 'pending' check (status in ('pending','posted','reversed','failed')),
  provider text,
  provider_event_reference text,
  description text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(provider, provider_event_reference, entry_type)
);
create index if not exists transaction_ledger_transaction_idx on public.transaction_ledger(transaction_id, created_at);
create index if not exists transaction_ledger_user_idx on public.transaction_ledger(user_id, created_at desc);

create table if not exists public.marketplace_tasks (
  id uuid primary key default gen_random_uuid(),
  poster_id uuid not null references public.profiles(id),
  title text not null,
  description text not null,
  category text not null,
  task_mode text not null default 'local' check (task_mode in ('local','remote')),
  location_id uuid references public.member_locations(id),
  budget_mode text not null check (budget_mode in ('fixed','offers')),
  budget_minor bigint check (budget_minor is null or budget_minor > 0),
  currency char(3) not null default 'NGN',
  deadline_at timestamptz,
  status text not null default 'open' check (status in ('draft','open','shortlisting','assigned','in_progress','submitted','completed','disputed','cancelled','expired')),
  selected_application_id uuid,
  conversation_id uuid references public.conversations(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((budget_mode = 'fixed' and budget_minor is not null) or (budget_mode = 'offers'))
);
create index if not exists marketplace_tasks_discovery_idx on public.marketplace_tasks(status, category, created_at desc);
create index if not exists marketplace_tasks_poster_idx on public.marketplace_tasks(poster_id, created_at desc);

create table if not exists public.task_applications (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.marketplace_tasks(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id),
  proposal text not null,
  proposed_amount_minor bigint check (proposed_amount_minor is null or proposed_amount_minor > 0),
  estimated_completion_at timestamptz,
  status text not null default 'submitted' check (status in ('submitted','shortlisted','accepted','declined','withdrawn','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(task_id, applicant_id)
);
create index if not exists task_applications_task_idx on public.task_applications(task_id, created_at);
alter table public.marketplace_tasks
  drop constraint if exists marketplace_tasks_selected_application_id_fkey;
alter table public.marketplace_tasks
  add constraint marketplace_tasks_selected_application_id_fkey
  foreign key (selected_application_id) references public.task_applications(id);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  resource_type text not null,
  resource_id text,
  outcome text not null default 'success' check (outcome in ('success','denied','failed')),
  ip_hash text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_events_resource_idx on public.audit_events(resource_type, resource_id, created_at desc);
create index if not exists audit_events_actor_idx on public.audit_events(actor_id, created_at desc);

-- Enable RLS on member-owned records. Server actions still enforce participant/role checks.
alter table public.member_roles enable row level security;
alter table public.member_locations enable row level security;
alter table public.kyc_submissions enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.app_notifications enable row level security;
alter table public.transaction_ledger enable row level security;
alter table public.marketplace_tasks enable row level security;
alter table public.task_applications enable row level security;
alter table public.audit_events enable row level security;

drop policy if exists "members read own roles" on public.member_roles;
create policy "members read own roles" on public.member_roles for select to authenticated using (user_id = auth.uid());
drop policy if exists "members manage own locations" on public.member_locations;
create policy "members manage own locations" on public.member_locations for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "members read own kyc status" on public.kyc_submissions;
create policy "members read own kyc status" on public.kyc_submissions for select to authenticated using (user_id = auth.uid());
drop policy if exists "members read own notifications" on public.app_notifications;
create policy "members read own notifications" on public.app_notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists "members update own notification read state" on public.app_notifications;
create policy "members update own notification read state" on public.app_notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "members read own ledger entries" on public.transaction_ledger;
create policy "members read own ledger entries" on public.transaction_ledger for select to authenticated using (user_id = auth.uid());
drop policy if exists "task poster or applicant reads task" on public.marketplace_tasks;
create policy "task poster or applicant reads task" on public.marketplace_tasks for select to authenticated using (
  poster_id = auth.uid() or status = 'open' or exists (
    select 1 from public.task_applications a where a.task_id = id and a.applicant_id = auth.uid()
  )
);
drop policy if exists "members create own tasks" on public.marketplace_tasks;
create policy "members create own tasks" on public.marketplace_tasks for insert to authenticated with check (poster_id = auth.uid());
drop policy if exists "posters update own tasks" on public.marketplace_tasks;
create policy "posters update own tasks" on public.marketplace_tasks for update to authenticated using (poster_id = auth.uid()) with check (poster_id = auth.uid());
drop policy if exists "applicants read own applications" on public.task_applications;
create policy "applicants read own applications" on public.task_applications for select to authenticated using (
  applicant_id = auth.uid() or exists (select 1 from public.marketplace_tasks t where t.id = task_id and t.poster_id = auth.uid())
);
drop policy if exists "members apply as self" on public.task_applications;
create policy "members apply as self" on public.task_applications for insert to authenticated with check (applicant_id = auth.uid());
drop policy if exists "applicants update own applications" on public.task_applications;
create policy "applicants update own applications" on public.task_applications for update to authenticated using (applicant_id = auth.uid()) with check (applicant_id = auth.uid());

-- Conversation reads and message access are restricted to conversation participants.
drop policy if exists "participants read conversations" on public.conversations;
create policy "participants read conversations" on public.conversations for select to authenticated using (
  exists (select 1 from public.conversation_participants p where p.conversation_id = id and p.user_id = auth.uid())
);
drop policy if exists "participants read participant list" on public.conversation_participants;
create policy "participants read participant list" on public.conversation_participants for select to authenticated using (
  exists (select 1 from public.conversation_participants p where p.conversation_id = conversation_id and p.user_id = auth.uid())
);
drop policy if exists "participants read messages" on public.messages;
create policy "participants read messages" on public.messages for select to authenticated using (
  exists (select 1 from public.conversation_participants p where p.conversation_id = conversation_id and p.user_id = auth.uid())
);
drop policy if exists "participants send own messages" on public.messages;
create policy "participants send own messages" on public.messages for insert to authenticated with check (
  sender_id = auth.uid() and exists (
    select 1 from public.conversation_participants p where p.conversation_id = conversation_id and p.user_id = auth.uid()
  )
);

-- Only server-side trusted code can write ledger, KYC decisions and audit events.
revoke insert, update, delete on public.transaction_ledger from anon, authenticated;
revoke insert, update, delete on public.kyc_submissions from anon, authenticated;
revoke insert, update, delete on public.audit_events from anon, authenticated;
