-- Allow each signed-in member to choose customer or professional mode.
-- This is a product mode, not a verification grant: provider_profiles.verification_status
-- remains independently controlled and continues to gate publishing and quoting.
grant update (account_type) on public.profiles to authenticated;
