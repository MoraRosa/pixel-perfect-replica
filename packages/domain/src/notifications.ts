import { z } from "zod";
import { NotificationPreferencesId, UserId } from "./ids";

/**
 * Per-user notification preferences. Channel adapters (email, push)
 * live in the backend; this type only expresses user intent.
 */

export const NotificationPreferences = z.object({
  id: NotificationPreferencesId,
  userId: UserId,
  emailNotifications: z.boolean().default(true),
  reportWindowAlerts: z.boolean().default(true),
  weeklyDigest: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type NotificationPreferences = z.infer<typeof NotificationPreferences>;

export const NotificationPreferencesUpdate = z.object({
  emailNotifications: z.boolean().optional(),
  reportWindowAlerts: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
});
export type NotificationPreferencesUpdate = z.infer<
  typeof NotificationPreferencesUpdate
>;
