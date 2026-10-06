import type { OccurrenceId, UserId } from "@market-ledger/domain";
import type { Env } from "./config/env";
import { systemClock, type Clock } from "./ports/clock";
import type {
  EmailSender,
  PaymentProvider,
  MarketRepository,
  OccurrenceRepository,
  UserRepository,
  AdminStatsReader,
  VendorReportRepository,
} from "./ports";
import { createDb, type Db } from "./adapters/outbound/postgres/client";
import { createAuth, type Auth } from "./adapters/outbound/auth/better-auth";
import { createEmailSender } from "./adapters/outbound/email";
import { createPaymentProvider } from "./adapters/outbound/payments";
import { createUserRepository } from "./adapters/outbound/postgres/user-repository";
import { createMarketRepository } from "./adapters/outbound/postgres/market-repository";
import { createOccurrenceRepository } from "./adapters/outbound/postgres/occurrence-repository";
import { createAdminStatsReader } from "./adapters/outbound/postgres/admin-stats-reader";
import { createVendorReportRepository } from "./adapters/outbound/postgres/vendor-report-repository";
import { submitVendorReport } from "./application/submit-vendor-report";
import { getOccurrenceSignals } from "./application/get-occurrence-signals";

/**
 * Composition root. The only module that knows about concrete
 * adapters. Everything else receives its dependencies through this
 * container.
 */

export type AppContainer = {
  auth: Auth;
  clock: Clock;
  email: EmailSender;
  payments: PaymentProvider;
  repositories: {
    markets: MarketRepository;
    occurrences: OccurrenceRepository;
    reports: VendorReportRepository;
    users: UserRepository;
  };
  readers: {
    adminStats: AdminStatsReader;
  };
  useCases: {
    submitVendorReport: (input: {
      userId: UserId | null;
      payload: unknown;
    }) => ReturnType<ReturnType<typeof submitVendorReport>>;
    getOccurrenceSignals: (id: OccurrenceId) => ReturnType<
      ReturnType<typeof getOccurrenceSignals>
    >;
  };
  shutdown: () => Promise<void>;
};

export function buildAppContainer(env: Env): AppContainer {
  const { db, close } = createDb(env.DATABASE_URL);
  return buildAppContainerWith(env, db, close);
}

export function buildAppContainerWith(
  env: Env,
  db: Db,
  shutdown: () => Promise<void> = async () => {},
): AppContainer {
  const clock = systemClock;
  const auth = createAuth(db, {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
  });
  const email = createEmailSender({
    provider: env.EMAIL_PROVIDER,
    endpoint: env.EMAIL_ENDPOINT,
    apiKey: env.EMAIL_API_KEY,
    fromEmail: env.EMAIL_FROM_ADDRESS,
    fromName: env.EMAIL_FROM_NAME,
  });
  const payments = createPaymentProvider({
    provider: env.PAYMENTS_PROVIDER,
    apiKey: env.PAYMENTS_API_KEY,
    webhookSecret: env.PAYMENTS_WEBHOOK_SECRET,
    priceIds: {
      monthly: env.PAYMENTS_PRICE_MONTHLY,
      annual: env.PAYMENTS_PRICE_ANNUAL,
      season_pass: env.PAYMENTS_PRICE_SEASON_PASS,
    },
  });
  const repositories = {
    markets: createMarketRepository(db),
    occurrences: createOccurrenceRepository(db),
    reports: createVendorReportRepository(db),
    users: createUserRepository(db),
  };
  const readers = { adminStats: createAdminStatsReader(db) };
  const useCases = {
    submitVendorReport: submitVendorReport({
      occurrences: repositories.occurrences,
      reports: repositories.reports,
      clock,
    }),
    getOccurrenceSignals: getOccurrenceSignals({
      occurrences: repositories.occurrences,
      reports: repositories.reports,
    }),
  };
  return { auth, clock, email, payments, repositories, readers, useCases, shutdown };
}
