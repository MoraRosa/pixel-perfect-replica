import { z } from "zod";
import { MarketClaimId, MarketId, UserId } from "./ids";
import { MarketClaimStatus } from "./enums";

/**
 * Organizer claim request for a market listing. Phase 2 feature.
 */

export const MarketClaim = z.object({
  id: MarketClaimId,
  marketId: MarketId,
  userId: UserId,
  evidenceUrl: z.string().url().max(500).nullable().default(null),
  status: MarketClaimStatus.default("pending"),
  reviewedBy: UserId.nullable().default(null),
  reviewedAt: z.date().nullable().default(null),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type MarketClaim = z.infer<typeof MarketClaim>;
