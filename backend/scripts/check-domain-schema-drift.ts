/**
 * Drift check: enum values in @market-ledger/domain MUST match the
 * Drizzle Postgres schema exactly. Runs in CI. Fails the build on
 * any divergence.
 *
 * Extend this as new enums or tables are added. Do not weaken it.
 */
import {
  Advertising,
  AppRole,
  FootTraffic,
  IndoorOutdoor,
  MarketClaimStatus,
  MarketType,
  ModerationState,
  OccurrenceStatus,
  OrganizerQuality,
  SalesOutcome,
  SeriesType,
  SubscriptionPlan,
  SubscriptionStatus,
  VendorCategory,
  WeatherExposure,
  WeatherImpact,
} from "@market-ledger/domain";
import {
  advertisingEnum,
  appRoleEnum,
  footTrafficEnum,
  indoorOutdoorEnum,
  marketClaimStatusEnum,
  marketTypeEnum,
  moderationStateEnum,
  occurrenceStatusEnum,
  organizerQualityEnum,
  salesOutcomeEnum,
  seriesTypeEnum,
  subscriptionPlanEnum,
  subscriptionStatusEnum,
  vendorCategoryEnum,
  weatherExposureEnum,
  weatherImpactEnum,
} from "../src/adapters/outbound/postgres/schema";

type Pair = { name: string; domain: readonly string[]; schema: readonly string[] };

const pairs: Pair[] = [
  { name: "MarketType", domain: MarketType.options, schema: marketTypeEnum.enumValues },
  { name: "SeriesType", domain: SeriesType.options, schema: seriesTypeEnum.enumValues },
  { name: "IndoorOutdoor", domain: IndoorOutdoor.options, schema: indoorOutdoorEnum.enumValues },
  { name: "WeatherExposure", domain: WeatherExposure.options, schema: weatherExposureEnum.enumValues },
  { name: "OccurrenceStatus", domain: OccurrenceStatus.options, schema: occurrenceStatusEnum.enumValues },
  { name: "FootTraffic", domain: FootTraffic.options, schema: footTrafficEnum.enumValues },
  { name: "SalesOutcome", domain: SalesOutcome.options, schema: salesOutcomeEnum.enumValues },
  { name: "OrganizerQuality", domain: OrganizerQuality.options, schema: organizerQualityEnum.enumValues },
  { name: "Advertising", domain: Advertising.options, schema: advertisingEnum.enumValues },
  { name: "WeatherImpact", domain: WeatherImpact.options, schema: weatherImpactEnum.enumValues },
  { name: "VendorCategory", domain: VendorCategory.options, schema: vendorCategoryEnum.enumValues },
  { name: "AppRole", domain: AppRole.options, schema: appRoleEnum.enumValues },
  { name: "SubscriptionStatus", domain: SubscriptionStatus.options, schema: subscriptionStatusEnum.enumValues },
  { name: "SubscriptionPlan", domain: SubscriptionPlan.options, schema: subscriptionPlanEnum.enumValues },
  { name: "ModerationState", domain: ModerationState.options, schema: moderationStateEnum.enumValues },
  { name: "MarketClaimStatus", domain: MarketClaimStatus.options, schema: marketClaimStatusEnum.enumValues },
];

const failures: string[] = [];
for (const p of pairs) {
  const d = [...p.domain];
  const s = [...p.schema];
  if (d.length !== s.length || d.some((v, i) => v !== s[i])) {
    failures.push(
      `  - ${p.name}\n      domain: [${d.join(", ")}]\n      schema: [${s.join(", ")}]`,
    );
  }
}

if (failures.length > 0) {
  // eslint-disable-next-line no-console
  console.error(
    `Domain / schema drift detected:\n${failures.join("\n")}\n\n` +
      "Update backend/src/adapters/outbound/postgres/schema.ts to match " +
      "@market-ledger/domain (or generate a migration if the domain changed).",
  );
  process.exit(1);
}

// eslint-disable-next-line no-console
console.log("Domain / schema enums match. OK.");
