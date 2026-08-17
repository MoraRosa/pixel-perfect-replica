# Market Ledger

Enterprise-grade monorepo. Vendor-agnostic. Accessibility-first. See
[`docs/vision.md`](docs/vision.md) for the full spec.

## Layout

```text
apps/
  web/                  TanStack Start customer app
  admin/                TanStack Start admin console (Phase 1)
backend/                Fastify + Drizzle + Better Auth API (Phase 1)
packages/
  domain/               Pure domain types and business rules
  ui/                   Accessibility-first component library
  config/               Shared eslint / prettier / tsconfig / tailwind
  api-client/           Typed HTTP client generated from OpenAPI
  email-templates/      Vendor-agnostic email templates
infra/
  docker-compose.yml    Local Postgres + MailHog + MinIO
scripts/                Guard scripts (Replit / ASCII / copy / vendor names)
.github/workflows/      CI + Deploy pipelines
_prototype/             Reference-only prototype. Gitignored. Deleted at Phase 1 cutover.
```

## Quickstart

```sh
pnpm install
pnpm infra:up          # local Postgres, SMTP, S3
pnpm dev               # web app
```

## Gates

Every commit runs:

- `pnpm check:no-replit` - no Replit references
- `pnpm check:ascii` - ASCII-only source
- `pnpm check:copy` - no smart punctuation, no marketing filler
- `pnpm check:vendor-names` - vendor brands stay inside adapters
- `pnpm lint && pnpm typecheck && pnpm test && pnpm build`

CI enforces all of the above. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Exporting and self-hosting the whole app

The repo is designed to be exported in one piece and run anywhere. No
platform-specific code lives outside adapters.

1. Export or clone the repository (`apps/`, `backend/`, `packages/`,
   `infra/`, `scripts/`, `.github/`).
2. Install toolchain: Node 22 LTS, pnpm 9, Docker (local infra only).
3. `pnpm install` at the repo root.
4. Copy `.env.example` to `.env` in `backend/` and `apps/web/` and set:
    - `DATABASE_URL` - any Postgres 16 instance.
    - `BETTER_AUTH_SECRET` - 32+ random bytes.
    - `BETTER_AUTH_URL`, `CORS_ORIGIN` - your deployed URLs.
    - `VITE_API_URL` and `VITE_AUTH_BASE_URL` - point the web app at the backend.
    - `EMAIL_PROVIDER` - `simulated` (default, delivers nothing) or `http`
      plus `EMAIL_ENDPOINT`, `EMAIL_API_KEY`, `EMAIL_FROM_ADDRESS`.
    - `PAYMENTS_PROVIDER` - `simulated` (default, no money moves) or
      `hosted` plus `PAYMENTS_API_KEY`, `PAYMENTS_WEBHOOK_SECRET`, and the
      `PAYMENTS_PRICE_*` plan identifiers.
5. `pnpm infra:up` for local Postgres, or point `DATABASE_URL` at a hosted one.
6. `cd backend && pnpm migrate && pnpm seed`.
7. `pnpm dev` (web) and `pnpm --filter @market-ledger/backend dev` (API).
8. Production: `pnpm build`, then deploy `backend/` to any Node 22 host and
   `apps/web/dist/` to any static/edge host. Nothing in the codebase requires a
   specific vendor; swap adapters under `backend/src/adapters/outbound/`.

Verification before shipping: `pnpm lint && pnpm typecheck && pnpm test &&
pnpm check:no-replit && pnpm check:ascii && pnpm check:copy &&
pnpm check:vendor-names && pnpm build`.
