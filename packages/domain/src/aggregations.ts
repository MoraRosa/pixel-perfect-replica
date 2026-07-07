import {
  Advertising,
  FootTraffic,
  OrganizerQuality,
  SalesOutcome,
  VendorCategory,
  WeatherImpact,
} from "./enums";
import type { VendorReport } from "./reports";

/**
 * Anonymized signal aggregation across a set of vendor reports.
 * Pure, deterministic, framework-free. This is the shape the read
 * side of the API returns for occurrence signal views.
 */

export type EnumTally<E extends string> = Record<E, number>;

export type AggregatedSignals = {
  footTraffic: EnumTally<FootTraffic>;
  salesOutcome: EnumTally<SalesOutcome>;
  organizerQuality: EnumTally<OrganizerQuality>;
  advertising: EnumTally<Advertising>;
  weatherImpact: EnumTally<WeatherImpact>;
  vendorCategory: EnumTally<VendorCategory>;
  wouldAttendAgain: { yes: number; no: number; unspecified: number };
  totalReports: number;
};

function emptyTally<E extends string>(values: readonly E[]): EnumTally<E> {
  const out = {} as EnumTally<E>;
  for (const v of values) out[v] = 0;
  return out;
}

export function aggregateReports(reports: readonly VendorReport[]): AggregatedSignals {
  const footTraffic = emptyTally(FootTraffic.options);
  const salesOutcome = emptyTally(SalesOutcome.options);
  const organizerQuality = emptyTally(OrganizerQuality.options);
  const advertising = emptyTally(Advertising.options);
  const weatherImpact = emptyTally(WeatherImpact.options);
  const vendorCategory = emptyTally(VendorCategory.options);
  const wouldAttendAgain = { yes: 0, no: 0, unspecified: 0 };

  for (const r of reports) {
    footTraffic[r.footTraffic] += 1;
    salesOutcome[r.salesOutcome] += 1;
    organizerQuality[r.organizerQuality] += 1;
    advertising[r.advertising] += 1;
    weatherImpact[r.weatherImpact] += 1;
    if (r.vendorCategory !== null) vendorCategory[r.vendorCategory] += 1;
    if (r.wouldAttendAgain === true) wouldAttendAgain.yes += 1;
    else if (r.wouldAttendAgain === false) wouldAttendAgain.no += 1;
    else wouldAttendAgain.unspecified += 1;
  }

  return {
    footTraffic,
    salesOutcome,
    organizerQuality,
    advertising,
    weatherImpact,
    vendorCategory,
    wouldAttendAgain,
    totalReports: reports.length,
  };
}
