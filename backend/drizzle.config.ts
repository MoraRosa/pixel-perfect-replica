import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit config. Migrations are forward-only and applied by CI
 * before deploy. See .github/workflows/deploy.yml.
 */
export default defineConfig({
  schema: "./src/adapters/outbound/postgres/schema.ts",
  out: "./src/adapters/outbound/postgres/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://market_ledger:local_dev_only@localhost:5432/market_ledger",
  },
  strict: true,
  verbose: true,
});
