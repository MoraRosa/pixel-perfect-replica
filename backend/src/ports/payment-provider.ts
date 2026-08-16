/**
 * Outbound payment port. Expressed entirely in domain vocabulary:
 * a customer, a plan, a checkout session, a subscription state, and a
 * verified provider event. Swapping providers means adding a sibling
 * adapter, never touching the application layer.
 */

import type { SubscriptionPlan, UserId } from "@market-ledger/domain";

export type CheckoutRequest = {
  userId: UserId;
  email: string;
  plan: SubscriptionPlan;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutSession = {
  /** Opaque provider-side session identifier. */
  id: string;
  /** Where the caller must send the customer to complete payment. */
  redirectUrl: string;
  simulated: boolean;
};

export type BillingPortalRequest = {
  providerCustomerId: string;
  returnUrl: string;
};

export type BillingPortalSession = {
  redirectUrl: string;
  simulated: boolean;
};

export type SubscriptionEventType =
  | "subscription_activated"
  | "subscription_renewed"
  | "subscription_canceled"
  | "payment_failed";

export type SubscriptionEvent = {
  type: SubscriptionEventType;
  providerCustomerId: string;
  providerSubscriptionId: string;
  plan: SubscriptionPlan | null;
  currentPeriodEnd: Date | null;
};

export interface PaymentProvider {
  createCheckoutSession(request: CheckoutRequest): Promise<CheckoutSession>;
  createBillingPortalSession(
    request: BillingPortalRequest,
  ): Promise<BillingPortalSession>;
  /**
   * Verifies an inbound provider callback and translates it into a
   * domain event. Returns null for events the application ignores.
   */
  parseWebhook(rawBody: string, signature: string): Promise<SubscriptionEvent | null>;
}
