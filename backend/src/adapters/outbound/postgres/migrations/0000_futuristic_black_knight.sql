CREATE TYPE "public"."advertising" AS ENUM('none', 'minimal', 'adequate', 'strong');--> statement-breakpoint
CREATE TYPE "public"."app_role" AS ENUM('vendor', 'organizer', 'admin');--> statement-breakpoint
CREATE TYPE "public"."foot_traffic" AS ENUM('dead', 'low', 'decent', 'busy', 'exceptional');--> statement-breakpoint
CREATE TYPE "public"."indoor_outdoor" AS ENUM('indoor', 'outdoor', 'mixed');--> statement-breakpoint
CREATE TYPE "public"."market_claim_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."market_type" AS ENUM('farmers', 'craft', 'trade', 'wholesale', 'mixed', 'other');--> statement-breakpoint
CREATE TYPE "public"."moderation_state" AS ENUM('visible', 'flagged', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."occurrence_status" AS ENUM('upcoming', 'active', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."organizer_quality" AS ENUM('unprepared', 'somewhat_prepared', 'professional', 'exceptionally_organized');--> statement-breakpoint
CREATE TYPE "public"."sales_outcome" AS ENUM('very_poor', 'poor', 'average', 'good', 'excellent');--> statement-breakpoint
CREATE TYPE "public"."series_type" AS ENUM('one_off', 'weekly', 'monthly', 'seasonal', 'annual');--> statement-breakpoint
CREATE TYPE "public"."subscription_plan" AS ENUM('monthly', 'annual', 'season_pass');--> statement-breakpoint
CREATE TYPE "public"."subscription_status" AS ENUM('none', 'trialing', 'promo', 'active', 'past_due', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."vendor_category" AS ENUM('food', 'produce', 'baked_goods', 'craft', 'artisan', 'clothing', 'jewelry', 'health_beauty', 'home_garden', 'services', 'other');--> statement-breakpoint
CREATE TYPE "public"."weather_exposure" AS ENUM('low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."weather_impact" AS ENUM('none', 'somewhat_impacted', 'severely_impacted');--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"resource_type" text NOT NULL,
	"resource_id" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "grant_packs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"date_range_start" timestamp with time zone NOT NULL,
	"date_range_end" timestamp with time zone NOT NULL,
	"storage_url" text NOT NULL,
	"report_count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_claims" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"market_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"evidence_url" text,
	"status" "market_claim_status" DEFAULT 'pending' NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_follows" (
	"user_id" uuid NOT NULL,
	"market_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "market_follows_user_id_market_id_pk" PRIMARY KEY("user_id","market_id")
);
--> statement-breakpoint
CREATE TABLE "market_occurrences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"market_id" uuid NOT NULL,
	"start_datetime" timestamp with time zone NOT NULL,
	"end_datetime" timestamp with time zone NOT NULL,
	"indoor_outdoor" "indoor_outdoor" DEFAULT 'mixed' NOT NULL,
	"season" text,
	"weather_exposure" "weather_exposure" DEFAULT 'medium' NOT NULL,
	"status" "occurrence_status" DEFAULT 'upcoming' NOT NULL,
	"vendor_reports_open_at" timestamp with time zone,
	"vendor_reports_close_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"cancellation_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "markets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"province_state" text NOT NULL,
	"country" text DEFAULT 'CA' NOT NULL,
	"latitude" real,
	"longitude" real,
	"timezone" text,
	"currency" text DEFAULT 'CAD' NOT NULL,
	"organizer_name" text,
	"organizer_contact" text,
	"market_type" "market_type" DEFAULT 'mixed' NOT NULL,
	"series_type" "series_type" DEFAULT 'weekly' NOT NULL,
	"default_indoor_outdoor" "indoor_outdoor" DEFAULT 'mixed' NOT NULL,
	"website_url" text,
	"social_urls" jsonb,
	"cover_image_url" text,
	"claimed_by_user_id" uuid,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_preferences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"email_notifications" boolean DEFAULT true NOT NULL,
	"report_window_alerts" boolean DEFAULT true NOT NULL,
	"weekly_digest" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_preferences_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"payment_provider_customer_id" text,
	"payment_provider_subscription_id" text,
	"plan" "subscription_plan" NOT NULL,
	"status" "subscription_status" DEFAULT 'none' NOT NULL,
	"trial_ends_at" timestamp with time zone,
	"promo_ends_at" timestamp with time zone,
	"current_period_end" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subscriptions_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "user_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"display_name" text,
	"avatar_url" text,
	"home_region" text,
	"default_vendor_category" "vendor_category",
	"trusted_reporter" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"user_id" uuid NOT NULL,
	"role" "app_role" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_roles_user_id_role_pk" PRIMARY KEY("user_id","role")
);
--> statement-breakpoint
CREATE TABLE "vendor_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"occurrence_id" uuid NOT NULL,
	"user_id" uuid,
	"foot_traffic" "foot_traffic" NOT NULL,
	"sales_outcome" "sales_outcome" NOT NULL,
	"organizer_quality" "organizer_quality" NOT NULL,
	"advertising" "advertising" NOT NULL,
	"weather_impact" "weather_impact" NOT NULL,
	"vendor_category" "vendor_category",
	"would_attend_again" boolean,
	"seasonal_notes" text,
	"vendor_notes" text,
	"photos" jsonb,
	"submitted_from_ip_hash" text,
	"moderation_state" "moderation_state" DEFAULT 'visible' NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_flagged" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "market_claims" ADD CONSTRAINT "market_claims_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "market_follows" ADD CONSTRAINT "market_follows_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "market_occurrences" ADD CONSTRAINT "market_occurrences_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_reports" ADD CONSTRAINT "vendor_reports_occurrence_id_market_occurrences_id_fk" FOREIGN KEY ("occurrence_id") REFERENCES "public"."market_occurrences"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_resource_idx" ON "audit_log" USING btree ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "audit_created_at_idx" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "grant_packs_user_idx" ON "grant_packs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "claims_market_idx" ON "market_claims" USING btree ("market_id");--> statement-breakpoint
CREATE INDEX "claims_status_idx" ON "market_claims" USING btree ("status");--> statement-breakpoint
CREATE INDEX "follows_market_idx" ON "market_follows" USING btree ("market_id");--> statement-breakpoint
CREATE INDEX "occurrences_market_start_idx" ON "market_occurrences" USING btree ("market_id","start_datetime");--> statement-breakpoint
CREATE INDEX "occurrences_status_idx" ON "market_occurrences" USING btree ("status");--> statement-breakpoint
CREATE INDEX "markets_city_idx" ON "markets" USING btree ("city","province_state");--> statement-breakpoint
CREATE INDEX "markets_active_idx" ON "markets" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "markets_geo_idx" ON "markets" USING btree ("latitude","longitude");--> statement-breakpoint
CREATE INDEX "subscriptions_status_idx" ON "subscriptions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "profiles_home_region_idx" ON "user_profiles" USING btree ("home_region");--> statement-breakpoint
CREATE INDEX "reports_occurrence_idx" ON "vendor_reports" USING btree ("occurrence_id");--> statement-breakpoint
CREATE INDEX "reports_moderation_idx" ON "vendor_reports" USING btree ("moderation_state","is_flagged");--> statement-breakpoint
CREATE UNIQUE INDEX "reports_user_occurrence_uq" ON "vendor_reports" USING btree ("user_id","occurrence_id");