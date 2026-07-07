import { z } from "zod";
import { OccurrenceId, UserId, VendorReportId } from "./ids";
import {
  Advertising,
  FootTraffic,
  OrganizerQuality,
  SalesOutcome,
  VendorCategory,
  WeatherImpact,
} from "./enums";
import { MarketOccurrence } from "./occurrences";
import { Market } from "./markets";

/**
 * A vendor's post-market report for a single occurrence. Reports are
 * append-only from the vendor's perspective; the isFlagged bit is an
 * admin/moderation signal set by the application layer.
 */

export const VendorReport = z.object({
  id: VendorReportId,
  occurrenceId: OccurrenceId,
  userId: UserId.nullable(),
  footTraffic: FootTraffic,
  salesOutcome: SalesOutcome,
  organizerQuality: OrganizerQuality,
  advertising: Advertising,
  weatherImpact: WeatherImpact,
  vendorCategory: VendorCategory.nullable(),
  wouldAttendAgain: z.boolean().nullable(),
  seasonalNotes: z.string().trim().max(2000).nullable(),
  vendorNotes: z.string().trim().max(2000).nullable(),
  submittedAt: z.date(),
  isFlagged: z.boolean().default(false),
});
export type VendorReport = z.infer<typeof VendorReport>;

/**
 * Payload a vendor submits. Server assigns id, userId (from session),
 * submittedAt, and isFlagged=false.
 */
export const NewVendorReport = z.object({
  occurrenceId: OccurrenceId,
  footTraffic: FootTraffic,
  salesOutcome: SalesOutcome,
  organizerQuality: OrganizerQuality,
  advertising: Advertising,
  weatherImpact: WeatherImpact,
  vendorCategory: VendorCategory.nullable().default(null),
  wouldAttendAgain: z.boolean().nullable().default(null),
  seasonalNotes: z.string().trim().max(2000).nullable().default(null),
  vendorNotes: z.string().trim().max(2000).nullable().default(null),
});
export type NewVendorReport = z.infer<typeof NewVendorReport>;

export type OccurrenceWithReports = MarketOccurrence & {
  market: Market;
  reports: VendorReport[];
};
