import { z } from "zod";
import { UserId, SubscriptionId } from "./ids";
import { SubscriptionPlan, SubscriptionStatus } from "./enums";

/**
 * Mirror of a payment-provider subscription. The adapter keeps this
 * row in sync with provider webhooks; the domain layer only reads it.
 */

export const Subscription = z.object({
  id: SubscriptionId,
  userId: UserId,
  paymentProviderCustomerId: z.string().trim().max(120).nullable().default(null),
  paymentProviderSubscriptionId: z.string().trim().max(120).nullable().default(null),
  plan: SubscriptionPlan,
  status: SubscriptionStatus,
  trialEndsAt: z.date().nullable().default(null),
  promoEndsAt: z.date().nullable().default(null),
  currentPeriodEnd: z.date().nullable().default(null),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Subscription = z.infer<typeof Subscription>;
