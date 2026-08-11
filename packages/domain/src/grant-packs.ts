import { z } from "zod";
import { UserId, GrantPackId } from "./ids";

/**
 * Generated evidence pack for grant applications. The actual PDF lives
 * in storage; this row is the audit trail.
 */

export const GrantPack = z.object({
  id: GrantPackId,
  userId: UserId,
  generatedAt: z.date(),
  dateRangeStart: z.date(),
  dateRangeEnd: z.date(),
  storageUrl: z.string().url().max(500),
  reportCount: z.number().int().nonnegative(),
});
export type GrantPack = z.infer<typeof GrantPack>;
