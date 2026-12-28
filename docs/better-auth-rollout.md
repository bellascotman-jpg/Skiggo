# Skiggo Better Auth rollout

## Architecture

- Better Auth owns email/password registration, sign-in, sessions, and password verification.
- Better Auth data is stored in the existing Supabase PostgreSQL project under the `better_auth` schema.
- Supabase Auth email/password endpoints are not used by the application.
- Supabase Data API and existing Row Level Security policies remain in place. Better Auth issues ES256 JWTs with a UUID `sub` and `role=authenticated`.
- Existing confirmed Supabase password hashes are bcrypt and are copied into Better Auth credential accounts. The app verifies them with bcrypt so members can keep their existing passwords.
- New Better Auth users receive a matching public profile through the server-side user-create hook.

## Required environment

Set these in Vercel, not in Git:
- `POSTGRES_URL`: existing server-side Supabase connection supplied by the Vercel Supabase integration in Production. The application now falls back to this automatically. `DATABASE_URL` may override it if a separate connection is intentionally configured.
- `BETTER_AUTH_SECRET`: a strong secret generated for Skiggo (already created in the Vercel project).
- `BETTER_AUTH_URL=https://skiggo.vercel.app` (already configured for Production and Preview).
- `NEXT_PUBLIC_BETTER_AUTH_READY=true` only after database migration and OIDC verification are complete.

Never put the database password or auth secret in GitHub, source files, or chat.

## Database rollout

1. The Better Auth identity-store migration has been applied to the existing Skiggo project.
2. Verified the `better_auth` schema has five tables.
3. Verified both existing users and both bcrypt credential accounts were copied.
4. Verified both public profiles remain and the old `profiles -> auth.users` foreign key is removed so Better Auth can create new profile identities.

The migration is idempotent for user and credential-account copying. It drops only the old `profiles -> auth.users` foreign key after the Better Auth identities have been copied. Existing profile IDs remain UUIDs.

## Supabase third-party JWT trust

After the Better Auth deployment is available at the canonical domain:
1. Open Supabase Dashboard → Authentication → Sign In / Providers → Third-Party Auth.
2. Add a Custom OIDC provider with issuer `https://skiggo.vercel.app`.
3. Confirm the issuer discovery URL `https://skiggo.vercel.app/.well-known/openid-configuration` returns the issuer and JWKS URI.
4. Confirm the JWKS endpoint `https://skiggo.vercel.app/api/auth/jwks` returns an ES256 public key.
5. Verify a Better Auth token includes `sub` (UUID), `iss` (`https://skiggo.vercel.app`), and `role=authenticated`.

## Verification before enabling sign-in

- `GET /api/auth/ok` is not assumed to exist; use the Better Auth token/JWKS endpoints and a real registration test.
- Register a new test customer and confirm it signs in without a confirmation email.
- Sign out and sign in again.
- Verify the profile row is created and RLS restricts access to that user.
- Switch Customer ↔ Seller / Professional.
- Verify the existing confirmed users can sign in using their previous passwords.
- Verify provider verification still gates publishing and quoting.
- Only then set `NEXT_PUBLIC_BETTER_AUTH_READY=true` and promote the reviewed branch.

Do not delete the legacy Supabase Auth users during the initial cutover. Keep them for rollback until the Better Auth migration has been verified in production.
