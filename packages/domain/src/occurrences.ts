import { z } from "zod";
import { MarketId, OccurrenceId } from "./ids";
import { IndoorOutdoor, OccurrenceStatus, WeatherExposure } from "./enums";
import { Market } from "./markets";

/**
 * A single dated instance of a Market. Vendors submit reports scoped
 * to an occurrence during the reporting window
 * [vendorReportsOpenAt, vendorReportsCloseAt].
 */

export const MarketOccurrence = z
  .object({
    id: OccurrenceId,
    marketId: MarketId,
    startDatetime: z.date(),
    endDatetime: z.date(),
    indoorOutdoor: IndoorOutdoor.default("mixed"),
    season: z.string().trim().max(60).nullable(),
    weatherExposure: WeatherExposure.default("medium"),
    status: OccurrenceStatus.default("upcoming"),
    vendorReportsOpenAt: z.date().nullable(),
    vendorReportsCloseAt: z.date().nullable(),
    cancelledAt: z.date().nullable().default(null),
    cancellationReason: z.string().trim().max(500).nullable().default(null),
    createdAt: z.date(),
  })
  .refine((o) => o.endDatetime > o.startDatetime, {
    message: "endDatetime must be after startDatetime",
    path: ["endDatetime"],
  })
  .refine(
    (o) =>
      o.vendorReportsOpenAt === null ||
      o.vendorReportsCloseAt === null ||
      o.vendorReportsCloseAt > o.vendorReportsOpenAt,
    {
      message: "vendorReportsCloseAt must be after vendorReportsOpenAt",
      path: ["vendorReportsCloseAt"],
    },
  );
export type MarketOccurrence = z.infer<typeof MarketOccurrence>;

export const NewOccurrence = z.object({
  marketId: MarketId,
  startDatetime: z.date(),
  endDatetime: z.date(),
  indoorOutdoor: IndoorOutdoor.default("mixed"),
  season: z.string().trim().max(60).nullable().default(null),
  weatherExposure: WeatherExposure.default("medium"),
  status: OccurrenceStatus.default("upcoming"),
  vendorReportsOpenAt: z.date().nullable().default(null),
  vendorReportsCloseAt: z.date().nullable().default(null),
});
export type NewOccurrence = z.infer<typeof NewOccurrence>;

export type MarketWithOccurrences = Market & {
  occurrences: MarketOccurrence[];
};

export type OccurrenceWithMarket = MarketOccurrence & {
  market: Market;
};

/**
 * Pure business rule: is the reporting window currently open for this
 * occurrence at the given instant? Deterministic and time-injected so
 * it is trivially testable.
 */
export function isReportingWindowOpen(
  occurrence: Pick<
    MarketOccurrence,
    "vendorReportsOpenAt" | "vendorReportsCloseAt"
  >,
  now: Date,
): boolean {
  const { vendorReportsOpenAt, vendorReportsCloseAt } = occurrence;
  if (vendorReportsOpenAt === null || vendorReportsCloseAt === null) {
    return false;
  }
  return now >= vendorReportsOpenAt && now <= vendorReportsCloseAt;
}
