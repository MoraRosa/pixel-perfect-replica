/**
 * Port interfaces owned by the application layer. Outbound adapters
 * (Postgres, email vendors, payment vendors) implement these. The
 * application layer depends only on these interfaces, never on the
 * adapters themselves.
 */

export type { MarketRepository } from "./market-repository";
export type { OccurrenceRepository } from "./occurrence-repository";
export type { VendorReportRepository } from "./vendor-report-repository";
export type { UserRepository } from "./user-repository";
export type { Clock } from "./clock";
export type { AdminStatsReader, AdminSummary, AdminSummaryWindow } from "./admin-stats-reader";
export type {
  EmailAddress,
  EmailDeliveryResult,
  EmailMessage,
  EmailSender,
} from "./email-sender";
export type {
  BillingPortalRequest,
  BillingPortalSession,
  CheckoutRequest,
  CheckoutSession,
  PaymentProvider,
  SubscriptionEvent,
  SubscriptionEventType,
} from "./payment-provider";
