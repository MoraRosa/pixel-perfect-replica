import type {
  AggregatedSignals,
  Market,
  MarketOccurrence,
  NewVendorReport,
  VendorReport,
} from "@market-ledger/domain";

/**
 * Wire shapes. JSON has no Date type, so every domain Date crosses the
 * transport boundary as an ISO-8601 string. Callers convert at the edge.
 */

type IsoDates<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Date | null
      ? string | null
      : T[K];
};

export type MarketDto = IsoDates<Market>;
export type OccurrenceDto = IsoDates<MarketOccurrence>;
export type VendorReportDto = IsoDates<VendorReport>;
export type SignalsDto = AggregatedSignals;
export type NewVendorReportInput = NewVendorReport;

/** Operational dashboard figures. Admin role required. */
export type AdminSummaryDto = {
  totalMarkets: number;
  upcomingOccurrences: number;
  recentReports: number;
  totalUsers: number;
};
