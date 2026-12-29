-- Server-only app database role. This credential is used only by lib/auth.ts
-- on the server; never expose it to browser bundles or public API clients.
grant usage on schema public to skiggo_better_auth;
grant select, insert, update on
 public.member_roles, public.member_locations, public.kyc_submissions,
 public.merchant_profiles, public.driver_profiles, public.task_worker_profiles,
 public.conversations, public.conversation_participants, public.messages,
 public.app_notifications, public.marketplace_tasks, public.task_applications,
 public.marketplace_transactions, public.transaction_disputes,
 public.payout_accounts, public.payout_requests, public.provider_virtual_accounts,
 public.notification_preferences
to skiggo_better_auth;
grant select, insert on public.transaction_ledger to skiggo_better_auth;
grant select, insert, update on public.payment_webhook_events to skiggo_better_auth;
grant insert, select on public.audit_events to skiggo_better_auth;
grant usage, select on all sequences in schema public to skiggo_better_auth;