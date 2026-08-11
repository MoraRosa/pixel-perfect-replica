import { z } from "zod";
import { AuditLogId, UserId } from "./ids";

/**
 * Admin-visible audit trail for sensitive actions.
 */

export const AuditLog = z.object({
  id: AuditLogId,
  actorId: UserId.nullable(),
  action: z.string().trim().max(120),
  resourceType: z.string().trim().max(120),
  resourceId: z.string().trim().max(120).nullable().default(null),
  metadata: z.record(z.unknown()).nullable().default(null),
  createdAt: z.date(),
});
export type AuditLog = z.infer<typeof AuditLog>;
