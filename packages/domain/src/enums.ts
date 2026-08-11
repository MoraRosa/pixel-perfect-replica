import { z } from "zod";

/**
 * Vendor-neutral enums for the market-ledger domain. Values are stable
 * wire identifiers and MUST NOT be renamed without a migration; display
 * labels live in the UI layer, never here.
 */

export const MarketType = z.enum([
  "farmers",
  "craft",
  "trade",
  "wholesale",
  "mixed",
  "other",
]);
export type MarketType = z.infer<typeof MarketType>;

export const SeriesType = z.enum([
  "one_off",
  "weekly",
  "monthly",
  "seasonal",
  "annual",
]);
export type SeriesType = z.infer<typeof SeriesType>;

export const IndoorOutdoor = z.enum(["indoor", "outdoor", "mixed"]);
export type IndoorOutdoor = z.infer<typeof IndoorOutdoor>;

export const WeatherExposure = z.enum(["low", "medium", "high"]);
export type WeatherExposure = z.infer<typeof WeatherExposure>;

export const OccurrenceStatus = z.enum([
  "upcoming",
  "active",
  "completed",
  "cancelled",
]);
export type OccurrenceStatus = z.infer<typeof OccurrenceStatus>;

export const FootTraffic = z.enum([
  "dead",
  "low",
  "decent",
  "busy",
  "exceptional",
]);
export type FootTraffic = z.infer<typeof FootTraffic>;

export const SalesOutcome = z.enum([
  "very_poor",
  "poor",
  "average",
  "good",
  "excellent",
]);
export type SalesOutcome = z.infer<typeof SalesOutcome>;

export const OrganizerQuality = z.enum([
  "unprepared",
  "somewhat_prepared",
  "professional",
  "exceptionally_organized",
]);
export type OrganizerQuality = z.infer<typeof OrganizerQuality>;

export const Advertising = z.enum(["none", "minimal", "adequate", "strong"]);
export type Advertising = z.infer<typeof Advertising>;

export const WeatherImpact = z.enum([
  "none",
  "somewhat_impacted",
  "severely_impacted",
]);
export type WeatherImpact = z.infer<typeof WeatherImpact>;

export const VendorCategory = z.enum([
  "food",
  "produce",
  "baked_goods",
  "craft",
  "artisan",
  "clothing",
  "jewelry",
  "health_beauty",
  "home_garden",
  "services",
  "other",
]);
export type VendorCategory = z.infer<typeof VendorCategory>;

export const AppRole = z.enum(["vendor", "organizer", "admin"]);
export type AppRole = z.infer<typeof AppRole>;

export const SubscriptionStatus = z.enum([
  "none",
  "trialing",
  "promo",
  "active",
  "past_due",
  "cancelled",
]);
export type SubscriptionStatus = z.infer<typeof SubscriptionStatus>;

export const SubscriptionPlan = z.enum([
  "monthly",
  "annual",
  "season_pass",
]);
export type SubscriptionPlan = z.infer<typeof SubscriptionPlan>;

export const ModerationState = z.enum(["visible", "flagged", "hidden"]);
export type ModerationState = z.infer<typeof ModerationState>;

export const MarketClaimStatus = z.enum([
  "pending",
  "approved",
  "rejected",
]);
export type MarketClaimStatus = z.infer<typeof MarketClaimStatus>;
