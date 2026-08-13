import {
  Advertising,
  FootTraffic,
  OrganizerQuality,
  SalesOutcome,
  VendorCategory,
  WeatherImpact,
} from "@market-ledger/domain";

/**
 * Display labels for domain enums. Wire values stay stable in the domain
 * package; every human-readable rendering resolves here.
 */

export const footTrafficLabels: Record<FootTraffic, string> = {
  dead: "Dead",
  low: "Low",
  decent: "Decent",
  busy: "Busy",
  exceptional: "Exceptional",
};

export const salesOutcomeLabels: Record<SalesOutcome, string> = {
  very_poor: "Very poor",
  poor: "Poor",
  average: "Average",
  good: "Good",
  excellent: "Excellent",
};

export const organizerQualityLabels: Record<OrganizerQuality, string> = {
  unprepared: "Unprepared",
  somewhat_prepared: "Somewhat prepared",
  professional: "Professional",
  exceptionally_organized: "Exceptionally organized",
};

export const advertisingLabels: Record<Advertising, string> = {
  none: "None",
  minimal: "Minimal",
  adequate: "Adequate",
  strong: "Strong",
};

export const weatherImpactLabels: Record<WeatherImpact, string> = {
  none: "No impact",
  somewhat_impacted: "Somewhat impacted",
  severely_impacted: "Severely impacted",
};

export const vendorCategoryLabels: Record<VendorCategory, string> = {
  food: "Prepared food",
  produce: "Produce",
  baked_goods: "Baked goods",
  craft: "Craft",
  artisan: "Artisan",
  clothing: "Clothing",
  jewelry: "Jewelry",
  health_beauty: "Health and beauty",
  home_garden: "Home and garden",
  services: "Services",
  other: "Other",
};

export const enumOptions = {
  footTraffic: FootTraffic.options,
  salesOutcome: SalesOutcome.options,
  organizerQuality: OrganizerQuality.options,
  advertising: Advertising.options,
  weatherImpact: WeatherImpact.options,
  vendorCategory: VendorCategory.options,
} as const;

export const enumLabels = {
  footTraffic: footTrafficLabels,
  salesOutcome: salesOutcomeLabels,
  organizerQuality: organizerQualityLabels,
  advertising: advertisingLabels,
  weatherImpact: weatherImpactLabels,
  vendorCategory: vendorCategoryLabels,
} as const;

export function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const date = new Intl.DateTimeFormat("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(start);
  const time = new Intl.DateTimeFormat("en-CA", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date}, ${time.format(start)} to ${time.format(end)}`;
}
