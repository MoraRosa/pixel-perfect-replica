import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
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
  "cancelled",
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

export const appRoleEnum = pgEnum("app_role", ["vendor", "organizer", "admin"]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "none",
  "trialing",
  "promo",
  "active",
  "past_due",
  "cancelled",
]);

export const subscriptionPlanEnum = pgEnum("subscription_plan", [
  "monthly",
  "annual",
  "season_pass",
]);

export const moderationStateEnum = pgEnum("moderation_state", [
  "visible",
  "flagged",
  "hidden",
]);

export const marketClaimStatusEnum = pgEnum("market_claim_status", [
  "pending",
  "approved",
  "rejected",
]);

// Tables --------------------------------------------------------------------

export const markets = pgTable(
  "markets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    city: text("city").notNull(),
    provinceState: text("province_state").notNull(),
    country: text("country").notNull().default("CA"),
    latitude: real("latitude"),
    longitude: real("longitude"),
    timezone: text("timezone"),
    currency: text("currency").notNull().default("CAD"),
    organizerName: text("organizer_name"),
    organizerContact: text("organizer_contact"),
    marketType: marketTypeEnum("market_type").notNull().default("mixed"),
    seriesType: seriesTypeEnum("series_type").notNull().default("weekly"),
    defaultIndoorOutdoor: indoorOutdoorEnum("default_indoor_outdoor")
      .notNull()
      .default("mixed"),
    websiteUrl: text("website_url"),
    socialUrls: jsonb("social_urls"),
    coverImageUrl: text("cover_image_url"),
    claimedByUserId: uuid("claimed_by_user_id"),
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
    marketsGeoIdx: index("markets_geo_idx").on(t.latitude, t.longitude),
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
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancellationReason: text("cancellation_reason"),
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
    photos: jsonb("photos"),
    submittedFromIpHash: text("submitted_from_ip_hash"),
    moderationState: moderationStateEnum("moderation_state")
      .notNull()
      .default("visible"),
    submittedAt: timestamp("submitted_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    isFlagged: boolean("is_flagged").notNull().default(false),
  },
  (t) => ({
    reportsByOccurrenceIdx: index("reports_occurrence_idx").on(t.occurrenceId),
    reportsModerationIdx: index("reports_moderation_idx").on(
      t.moderationState,
      t.isFlagged,
    ),
    // One report per (user, occurrence). NULL userId permitted for
    // anonymous submissions; Postgres treats NULLs as distinct so the
    // unique index does not block multiple anonymous reports.
    reportsUserOccurrenceUq: uniqueIndex("reports_user_occurrence_uq").on(
      t.userId,
      t.occurrenceId,
    ),
  }),
);

export const notificationPreferences = pgTable(
  "notification_preferences",
  {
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
  },
);

export const userProfiles = pgTable(
  "user_profiles",
  {
    userId: uuid("user_id").notNull().primaryKey(),
    displayName: text("display_name"),
    avatarUrl: text("avatar_url"),
    homeRegion: text("home_region"),
    defaultVendorCategory: vendorCategoryEnum("default_vendor_category"),
    trustedReporter: boolean("trusted_reporter").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    profilesHomeRegionIdx: index("profiles_home_region_idx").on(t.homeRegion),
  }),
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id").notNull(),
    role: appRoleEnum("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.role] }),
  }),
);

export const marketFollows = pgTable(
  "market_follows",
  {
    userId: uuid("user_id").notNull(),
    marketId: uuid("market_id")
      .notNull()
      .references(() => markets.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.marketId] }),
    followsMarketIdx: index("follows_market_idx").on(t.marketId),
  }),
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull().unique(),
    paymentProviderCustomerId: text("payment_provider_customer_id"),
    paymentProviderSubscriptionId: text("payment_provider_subscription_id"),
    plan: subscriptionPlanEnum("plan").notNull(),
    status: subscriptionStatusEnum("status").notNull().default("none"),
    trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
    promoEndsAt: timestamp("promo_ends_at", { withTimezone: true }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    subscriptionsStatusIdx: index("subscriptions_status_idx").on(t.status),
  }),
);

export const grantPacks = pgTable(
  "grant_packs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(),
    generatedAt: timestamp("generated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    dateRangeStart: timestamp("date_range_start", { withTimezone: true }).notNull(),
    dateRangeEnd: timestamp("date_range_end", { withTimezone: true }).notNull(),
    storageUrl: text("storage_url").notNull(),
    reportCount: integer("report_count").notNull().default(0),
  },
  (t) => ({
    grantPacksUserIdx: index("grant_packs_user_idx").on(t.userId),
  }),
);

export const marketClaims = pgTable(
  "market_claims",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    marketId: uuid("market_id")
      .notNull()
      .references(() => markets.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull(),
    evidenceUrl: text("evidence_url"),
    status: marketClaimStatusEnum("status").notNull().default("pending"),
    reviewedBy: uuid("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    claimsMarketIdx: index("claims_market_idx").on(t.marketId),
    claimsStatusIdx: index("claims_status_idx").on(t.status),
  }),
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorId: uuid("actor_id"),
    action: text("action").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: text("resource_id"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    auditResourceIdx: index("audit_resource_idx").on(
      t.resourceType,
      t.resourceId,
    ),
    auditCreatedAtIdx: index("audit_created_at_idx").on(t.createdAt),
  }),
);
