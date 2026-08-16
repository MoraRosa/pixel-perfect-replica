import type { SubscriptionPlan } from "@market-ledger/domain";
import type { PaymentProvider } from "../../../ports/payment-provider";
import { createSimulatedPaymentProvider } from "./simulated-provider";
import { createStripePaymentProvider } from "./stripe-provider";

/**
 * Selects the active payment adapter from configuration. Application
 * code depends on the port only; this factory is the single seam where
 * a provider is chosen.
 */

export type PaymentAdapterConfig = {
  provider: "simulated" | "hosted";
  apiKey: string;
  webhookSecret: string;
  priceIds: Record<SubscriptionPlan, string>;
};

export function createPaymentProvider(config: PaymentAdapterConfig): PaymentProvider {
  if (config.provider === "hosted" && config.apiKey && config.webhookSecret) {
    return createStripePaymentProvider({
      apiKey: config.apiKey,
      webhookSecret: config.webhookSecret,
      priceIds: config.priceIds,
    });
  }
  return createSimulatedPaymentProvider();
}

export { createSimulatedPaymentProvider } from "./simulated-provider";
