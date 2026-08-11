import { z } from "zod";
import { MarketId, UserId } from "./ids";
import { AppRole, VendorCategory } from "./enums";

/**
 * User-facing profile data. Auth credentials and sessions live in the
 * auth adapter; this table holds only display and preference fields.
 */

export const UserProfile = z.object({
  userId: UserId,
  displayName: z.string().trim().max(120).nullable().default(null),
  avatarUrl: z.string().url().max(500).nullable().default(null),
  homeRegion: z.string().trim().max(120).nullable().default(null),
  defaultVendorCategory: VendorCategory.nullable().default(null),
  trustedReporter: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type UserProfile = z.infer<typeof UserProfile>;

export const UserProfileUpdate = z.object({
  displayName: z.string().trim().max(120).nullable().optional(),
  avatarUrl: z.string().url().max(500).nullable().optional(),
  homeRegion: z.string().trim().max(120).nullable().optional(),
  defaultVendorCategory: VendorCategory.nullable().optional(),
});
export type UserProfileUpdate = z.infer<typeof UserProfileUpdate>;

export const UserRole = z.object({
  userId: UserId,
  role: AppRole,
  createdAt: z.date(),
});
export type UserRole = z.infer<typeof UserRole>;

export const MarketFollow = z.object({
  userId: UserId,
  marketId: MarketId,
  createdAt: z.date(),
});
export type MarketFollow = z.infer<typeof MarketFollow>;
