import type {
  BillingPortalRequest,
  BillingPortalSession,
  CheckoutRequest,
  CheckoutSession,
  PaymentProvider,
  SubscriptionEvent,
} from "../../../ports/payment-provider";

/**
 * Default adapter for local development and tests. No money moves and
 * no network call is made: checkout resolves straight back to the
 * caller's success URL so the full subscription flow stays testable.
 */

export function createSimulatedPaymentProvider(): PaymentProvider {
  let counter = 0;
  return {
    async createCheckoutSession(request: CheckoutRequest): Promise<CheckoutSession> {
      counter += 1;
      const id = `simulated-checkout-${counter}`;
      const url = new URL(request.successUrl);
      url.searchParams.set("session", id);
      return { id, redirectUrl: url.toString(), simulated: true };
    },
    async createBillingPortalSession(
      request: BillingPortalRequest,
    ): Promise<BillingPortalSession> {
      return { redirectUrl: request.returnUrl, simulated: true };
    },
    async parseWebhook(): Promise<SubscriptionEvent | null> {
      return null;
    },
  };
}
