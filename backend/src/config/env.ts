import { z } from "zod";

/**
 * Environment parsing. The only module allowed to read process.env
 * directly; everything else receives typed config via dependency
 * injection from main.ts.
 */

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  HOST: z.string().default("0.0.0.0"),
  DATABASE_URL: z
    .string()
    .url()
    .default("postgres://market_ledger:local_dev_only@localhost:5432/market_ledger"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  BETTER_AUTH_SECRET: z.string().min(32).default("change-me-in-production-32-char-minimum"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:3001"),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  return parsed.data;
}
