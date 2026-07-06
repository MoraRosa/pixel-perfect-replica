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
