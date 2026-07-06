# @market-ledger/backend

Fastify HTTP API. Hexagonal architecture:

- `src/domain/` - pure business rules, zero framework deps
- `src/application/` - use cases orchestrating domain + ports
- `src/adapters/inbound/` - Fastify routes, controllers
- `src/adapters/outbound/` - Postgres (Drizzle), Stripe, Resend, S3, etc.
- `src/ports/` - interface contracts that adapters implement

Vendor names appear ONLY in `adapters/outbound/*`. Swapping Stripe -> Adyen
means deleting `adapters/outbound/stripe/` and adding `adapters/outbound/adyen/`
with no domain or application changes.

Scaffolded during Phase 1. This README documents the target shape.
