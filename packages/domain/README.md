# @market-ledger/domain

Pure domain layer. Zero framework dependencies (no Drizzle, no Fastify, no
React). Every entity is a plain TypeScript type; every schema is Zod.

## Contents

- `ids.ts` — branded id types (`MarketId`, `OccurrenceId`, `VendorReportId`,
  `UserId`, `NotificationPreferencesId`).
- `enums.ts` — stable wire enums for market type, series type, foot traffic,
  sales outcome, organizer quality, advertising, weather impact, vendor
  category, etc. Display labels live in the UI layer.
- `markets.ts` — `Market`, `NewMarket`, `MarketUpdate`.
- `occurrences.ts` — `MarketOccurrence`, `NewOccurrence`,
  `isReportingWindowOpen(occurrence, now)`.
- `reports.ts` — `VendorReport`, `NewVendorReport`.
- `aggregations.ts` — `AggregatedSignals`, `aggregateReports(reports)`.
- `notifications.ts` — `NotificationPreferences`,
  `NotificationPreferencesUpdate`.

## Rules

1. No imports from `drizzle-orm`, `fastify`, `react`, `@tanstack/*`, or any
   vendor SDK. Zod is the only runtime dep.
2. Enum values are wire identifiers. Renaming one is a breaking migration.
3. Business rules that are pure functions of domain state belong here
   (e.g. `isReportingWindowOpen`). Anything that touches I/O belongs in
   `backend/src/application/`.
4. Drizzle table definitions live in
   `backend/src/adapters/outbound/postgres/schema.ts` and MUST match the
   shapes here. A domain-vs-schema drift check runs in CI (Phase 1).
