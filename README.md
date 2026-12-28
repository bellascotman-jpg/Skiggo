# Skiggo

**Move. Send. Get it done.**

Skiggo is a Nigeria-first, Onitsha-first local-services marketplace connecting customers with service professionals. The initial product focuses on skilled-service discovery, job requests, provider onboarding and quotations. Mobility and dispatch are planned rollouts; bus booking is not part of the current release.

## Current implementation

- Customer and professional account registration and sign-in powered by Better Auth.
- Shared member dashboard with Customer and Seller / Professional modes.
- Professional onboarding, service listing management and customer-request workflows.
- Customer service requests and quote review.
- Public service discovery backed by published listings; honest empty states when no providers have published services.
- PostgreSQL Row Level Security for marketplace data, with Supabase Postgres retained as the data platform.
- No seeded demo users, fake bookings, fake earnings, fake reviews or simulated admin activity.

## Technology

- **Application:** Next.js App Router, React, TypeScript
- **Styling:** Tailwind CSS
- **Authentication:** Better Auth (email/password, sessions and JWT)
- **Database and data API:** Supabase PostgreSQL and Supabase Data API / RLS
- **Hosting:** Vercel
- **Quality:** ESLint, TypeScript, Vitest and GitHub Actions

## Authentication architecture

Better Auth owns user credentials and sessions. The Better Auth identity store uses the existing Supabase PostgreSQL database. Existing UUID identities and bcrypt password hashes were copied into the Better Auth tables so confirmed existing members can retain their passwords.

For marketplace data access, the application uses Better Auth JWTs with Supabase's third-party JWT verification. Supabase Auth email/password sign-in is no longer used by the application. Supabase remains responsible for PostgreSQL, the Data API and Row Level Security.

The production issuer is configured as `https://skiggo.vercel.app`. Supabase must trust this issuer as a Custom OIDC third-party provider before the public Better Auth-ready flag is enabled. Complete live sign-up, sign-in, sign-out, profile creation and RLS smoke tests before describing authentication as operational.

## Repository layout

- `app/` — routes and page-level experiences
- `components/` — authentication, member workspace and marketplace UI
- `lib/` — Better Auth, Supabase clients and marketplace data helpers
- `supabase/migrations/` — versioned database schema and security changes
- `docs/` — setup, rollout and development notes
- `.github/workflows/quality.yml` — automated quality checks

## Run locally

Requirements: Node.js 20+ and npm.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure the required environment variables in `.env.local`. Never commit secrets.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Run quality checks:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

Localhost is intentionally not included in the production Better Auth trusted-origin configuration. Do not weaken production origins to enable local development.

## Security and operational notes

- Never expose `BETTER_AUTH_SECRET`, PostgreSQL connection strings, database passwords or Supabase service-role credentials to browser code.
- Keep Row Level Security enabled on marketplace tables.
- Provider verification remains a platform-controlled status; switching account mode does not grant verification.
- Do not add fake operational metrics, reviews, providers or transaction records.

## Current limitations

The product is still being completed and must not be represented as a fully operational transport or logistics marketplace. Admin verification workflows, booking lifecycle, in-app messaging, payments, reviews, notifications and full production end-to-end acceptance testing remain future work. Only real, implemented workflows should be presented as available.
