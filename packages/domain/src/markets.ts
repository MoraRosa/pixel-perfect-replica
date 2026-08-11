import { z } from "zod";
import { MarketId, UserId } from "./ids";
import { IndoorOutdoor, MarketType, SeriesType } from "./enums";

/**
 * Market aggregate. A market is a recurring or one-off event series
 * (e.g. a weekly farmers market). Individual dates are modeled as
 * MarketOccurrence.
 */

const nonEmpty = z.string().trim().min(1);

export const Market = z.object({
  id: MarketId,
  name: nonEmpty.max(200),
  city: nonEmpty.max(120),
  provinceState: nonEmpty.max(120),
  country: nonEmpty.max(2).default("CA"),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  timezone: z.string().trim().max(64).nullable().default(null),
  currency: z.string().trim().max(3).default("CAD"),
  organizerName: z.string().trim().max(200).nullable(),
  organizerContact: z.string().trim().max(320).nullable(),
  marketType: MarketType.default("mixed"),
  seriesType: SeriesType.default("weekly"),
  defaultIndoorOutdoor: IndoorOutdoor.default("mixed"),
  websiteUrl: z.string().url().max(500).nullable().default(null),
  socialUrls: z.record(z.string().url().max(500)).nullable().default(null),
  coverImageUrl: z.string().url().max(500).nullable().default(null),
  claimedByUserId: UserId.nullable().default(null),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Market = z.infer<typeof Market>;

export const NewMarket = Market.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type NewMarket = z.infer<typeof NewMarket>;

export const MarketUpdate = NewMarket.partial();
export type MarketUpdate = z.infer<typeof MarketUpdate>;
