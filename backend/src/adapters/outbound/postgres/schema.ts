import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Drizzle schema for Postgres. This is the ONLY module allowed to
 * shape persistence. Enum values MUST match @market-ledger/domain
 * exactly -- the domain package is the source of truth. CI runs
 * `pnpm drift:check` to fail the build on any divergence.
 */

// Enums ---------------------------------------------------------------------

export const marketTypeEnum = pgEnum("market_type", [
  "farmers",
  "craft",
  "trade",
  "wholesale",
  "mixed",
  "other",
]);

export const seriesTypeEnum = pgEnum("series_type", [
  "one_off",
  "weekly",
  "monthly",
  "seasonal",
  "annual",
]);

export const indoorOutdoorEnum = pgEnum("indoor_outdoor", [
  "indoor",
  "outdoor",
  "mixed",
]);

export const weatherExposureEnum = pgEnum("weather_exposure", [
  "low",
  "medium",
  "high",
]);

export const occurrenceStatusEnum = pgEnum("occurrence_status", [
  "upcoming",
  "active",
  "completed",
]);

export const footTrafficEnum = pgEnum("foot_traffic", [
  "dead",
  "low",
  "decent",
  "busy",
  "exceptional",
]);

export const salesOutcomeEnum = pgEnum("sales_outcome", [
  "very_poor",
  "poor",
  "average",
  "good",
  "excellent",
]);

export const organizerQualityEnum = pgEnum("organizer_quality", [
  "unprepared",
  "somewhat_prepared",
  "professional",
  "exceptionally_organized",
]);

export const advertisingEnum = pgEnum("advertising", [
  "none",
  "minimal",
  "adequate",
  "strong",
]);

export const weatherImpactEnum = pgEnum("weather_impact", [
  "none",
  "somewhat_impacted",
  "severely_impacted",
]);

export const vendorCategoryEnum = pgEnum("vendor_category", [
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

// Tables --------------------------------------------------------------------

export const markets = pgTable(
  "markets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    city: text("city").notNull(),
    provinceState: text("province_state").notNull(),
    country: text("country").notNull().default("Canada"),
    organizerName: text("organizer_name"),
    organizerContact: text("organizer_contact"),
    marketType: marketTypeEnum("market_type").notNull().default("mixed"),
    seriesType: seriesTypeEnum("series_type").notNull().default("weekly"),
    defaultIndoorOutdoor: indoorOutdoorEnum("default_indoor_outdoor")
      .notNull()
      .default("mixed"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    marketsCityIdx: index("markets_city_idx").on(t.city, t.provinceState),
    marketsActiveIdx: index("markets_active_idx").on(t.isActive),
  }),
);

export const marketOccurrences = pgTable(
  "market_occurrences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    marketId: uuid("market_id")
      .notNull()
      .references(() => markets.id, { onDelete: "cascade" }),
    startDatetime: timestamp("start_datetime", { withTimezone: true }).notNull(),
    endDatetime: timestamp("end_datetime", { withTimezone: true }).notNull(),
    indoorOutdoor: indoorOutdoorEnum("indoor_outdoor")
      .notNull()
      .default("mixed"),
    season: text("season"),
    weatherExposure: weatherExposureEnum("weather_exposure")
      .notNull()
      .default("medium"),
    status: occurrenceStatusEnum("status").notNull().default("upcoming"),
    vendorReportsOpenAt: timestamp("vendor_reports_open_at", {
      withTimezone: true,
    }),
    vendorReportsCloseAt: timestamp("vendor_reports_close_at", {
      withTimezone: true,
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    occByMarketStartIdx: index("occurrences_market_start_idx").on(
      t.marketId,
      t.startDatetime,
    ),
    occStatusIdx: index("occurrences_status_idx").on(t.status),
  }),
);

export const vendorReports = pgTable(
  "vendor_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    occurrenceId: uuid("occurrence_id")
      .notNull()
      .references(() => marketOccurrences.id, { onDelete: "cascade" }),
    userId: uuid("user_id"),
    footTraffic: footTrafficEnum("foot_traffic").notNull(),
    salesOutcome: salesOutcomeEnum("sales_outcome").notNull(),
    organizerQuality: organizerQualityEnum("organizer_quality").notNull(),
    advertising: advertisingEnum("advertising").notNull(),
    weatherImpact: weatherImpactEnum("weather_impact").notNull(),
    vendorCategory: vendorCategoryEnum("vendor_category"),
    wouldAttendAgain: boolean("would_attend_again"),
    seasonalNotes: text("seasonal_notes"),
    vendorNotes: text("vendor_notes"),
    submittedAt: timestamp("submitted_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    isFlagged: boolean("is_flagged").notNull().default(false),
  },
  (t) => ({
    reportsByOccurrenceIdx: index("reports_occurrence_idx").on(t.occurrenceId),
    // One report per (user, occurrence). NULL userId permitted for
    // anonymous submissions; Postgres treats NULLs as distinct so the
    // unique index does not block multiple anonymous reports.
    reportsUserOccurrenceUq: uniqueIndex("reports_user_occurrence_uq").on(
      t.userId,
      t.occurrenceId,
    ),
  }),
);

export const notificationPreferences = pgTable("notification_preferences", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().unique(),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  reportWindowAlerts: boolean("report_window_alerts").notNull().default(true),
  weeklyDigest: boolean("weekly_digest").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
