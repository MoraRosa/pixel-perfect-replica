import { z } from "zod";

/**
 * Branded identifier types. Prevents accidental mixing of ids across
 * aggregates at compile time (a MarketId cannot be passed where an
 * OccurrenceId is expected).
 */

const uuid = z.string().uuid();

export const MarketId = uuid.brand<"MarketId">();
export type MarketId = z.infer<typeof MarketId>;

export const OccurrenceId = uuid.brand<"OccurrenceId">();
export type OccurrenceId = z.infer<typeof OccurrenceId>;

export const VendorReportId = uuid.brand<"VendorReportId">();
export type VendorReportId = z.infer<typeof VendorReportId>;

export const UserId = uuid.brand<"UserId">();
export type UserId = z.infer<typeof UserId>;

export const NotificationPreferencesId = uuid.brand<"NotificationPreferencesId">();
export type NotificationPreferencesId = z.infer<
  typeof NotificationPreferencesId
>;

export const MarketFollowId = uuid.brand<"MarketFollowId">();
export type MarketFollowId = z.infer<typeof MarketFollowId>;

export const SubscriptionId = uuid.brand<"SubscriptionId">();
export type SubscriptionId = z.infer<typeof SubscriptionId>;

export const GrantPackId = uuid.brand<"GrantPackId">();
export type GrantPackId = z.infer<typeof GrantPackId>;

export const MarketClaimId = uuid.brand<"MarketClaimId">();
export type MarketClaimId = z.infer<typeof MarketClaimId>;

export const AuditLogId = uuid.brand<"AuditLogId">();
export type AuditLogId = z.infer<typeof AuditLogId>;
