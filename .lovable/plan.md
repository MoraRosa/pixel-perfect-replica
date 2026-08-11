# Next Phase: Database + Auth Foundation

## Goal
Replace the backend scaffold with a real Postgres database, working migrations, sample seed data, and end-to-end authentication. This unblocks the vendor UI in the following phase.

## What We Build

### 1. Database Schema (Drizzle)
Create forward-only migrations under `backend/drizzle/` for every table in `docs/vision.md` §3:

- `markets`, `market_occurrences`, `vendor_reports`
- `user_profiles`, `user_roles`, `market_follows`
- `notification_preferences`, `subscriptions`, `grant_packs`
- `market_claims`, `audit_log`

Rules:
- PG enums must mirror `@market-ledger/domain` enums 1:1.
- Every `public` table gets explicit `GRANT` lines in the same migration.
- RLS enabled on all user-facing tables.
- No vendor names in table/copy; use generic terms (`payment_provider_customer_id` if needed, but keep Stripe logic in the adapter only).

### 2. Seed Data
Add `backend/scripts/seed.ts`:

- 8-12 real Canadian markets (farmers/craft) with occurrences spanning the next 90 days.
- 1-2 completed occurrences with sample vendor reports.
- Idempotent: re-runnable without duplicate rows.

### 3. Better Auth Integration
Wire `better-auth` in `backend/src/adapters/inbound/auth/`:

- Email/password sign-up and sign-in.
- Social provider config stub (Google/Apple) behind env flags.
- Session cookie strategy; no token storage in localStorage.
- `user_profiles` and `user_roles` rows created on first sign-up via hooks.

### 4. Repository Adapters
Replace stub repositories in `backend/src/adapters/outbound/repositories/` with Drizzle-backed implementations:

- `DrizzleMarketRepository`
- `DrizzleOccurrenceRepository`
- `DrizzleVendorReportRepository`

Each must:
- Accept the domain `postgres` client via constructor.
- Map DB rows to/from domain types using `@market-ledger/domain`.
- Never return raw DB shapes to the application layer.

### 5. API Routes
Add Fastify routes under `backend/src/adapters/inbound/http/routes/`:

- `GET /markets` — list active markets.
- `GET /markets/:id` — market detail.
- `GET /markets/:id/occurrences` — occurrences for a market.
- `POST /vendor-reports` — submit a report (authenticated, within reporting window).
- `GET /health` — dependency health check.

### 6. Guardrails
- `pnpm drift:check` passes (domain enums == DB enums).
- `pnpm typecheck` passes in `backend/` and `packages/domain/`.
- `pnpm test` passes in `backend/`.
- ASCII-only source, no vendor-name leaks, no hardcoded copy strings.

## Out of Scope (Future Phases)
- Web UI pages beyond a single health/status smoke page.
- Payment adapter (Stripe) wiring.
- Email adapter (Resend) wiring.
- Admin app.
- Grant pack PDF generation.

## Acceptance
1. `docker compose up` starts Postgres.
2. `pnpm migrate` applies all migrations cleanly.
3. `pnpm seed` populates markets and occurrences.
4. `pnpm dev` starts the backend and `/health` returns 200.
5. A test user can sign up via the auth route and have a `user_profiles` row.
6. CI passes on the PR.
