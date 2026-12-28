# Skiggo Development Status

Last updated: 2026-12-28

## Current product state

Skiggo is being developed as an Onitsha-first local-services marketplace. The repository should represent real implemented workflows only; it must not present simulated records or browser-only actions as operational product functionality.

### Implemented foundations
- Responsive public website and service-category catalogue.
- Supabase authentication for customer and provider accounts, including session-cookie refresh.
- Customer service-request creation and request dashboard.
- Provider onboarding, service management and request-management workflows.
- Supabase database migrations for marketplace foundations and restricted write operations.
- Onitsha reference map with place search, map-pin selection and optional device geolocation. The map does not represent live drivers or vehicle tracking.

### Explicitly not live yet
- Keke and car ride booking, driver dispatch and live driver availability.
- Dispatch/delivery booking and fulfilment.
- Payments, refunds and automated payouts.
- Bus booking.
- A production operations/admin console with role-protected access and database-backed administration.

These capabilities must not be represented as available until their real backend, operational workflows and verification are implemented.

## Demo-data removal

The browser-only prototype route and its mock workspace have been removed. The removed experience included seeded demo drivers, sample bookings, illustrative earnings, referral activity, simulated provider approvals and a fake admin operations panel. The /prototype route and its dedicated styling are no longer part of the product.

Do not reintroduce fabricated users, providers, reviews, bookings, earnings, transactions, service availability or operational metrics. Empty states should remain honest until real records exist.

## Release-readiness checks

Before a production release:
- [ ] Complete a real customer sign-up, email-confirmation and sign-in test.
- [ ] Complete a real provider sign-up and onboarding test.
- [ ] Verify customer request creation and provider response flows against Supabase.
- [ ] Review row-level security and role-based access for every write path.
- [ ] Complete accessibility, responsive-layout and error-state checks.
- [ ] Confirm all GitHub quality checks pass on the final commit.
- [ ] Verify the production deployment and environment configuration.
- [ ] Complete operational, privacy, terms and support procedures.

## Current delivery approach

Changes are developed on feature branches and reviewed through pull requests. Do not merge or deploy a production change without explicit approval. Bus booking remains out of scope until separately planned and approved.