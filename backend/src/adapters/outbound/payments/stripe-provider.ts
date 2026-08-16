import { createHmac, timingSafeEqual } from "node:crypto";
import type { SubscriptionPlan } from "@market-ledger/domain";
import type {
  BillingPortalRequest,
  BillingPortalSession,
  CheckoutRequest,
  CheckoutSession,
  PaymentProvider,
  SubscriptionEvent,
  SubscriptionEventType,
} from "../../../ports/payment-provider";

/**
 * Stripe adapter. The vendor SDK is deliberately not used: the REST
 * API over fetch keeps the deployment target free of native modules.
 * Nothing outside this directory may import or mention this provider.
 */

export type StripeConfig = {
  apiKey: string;
  webhookSecret: string;
  /** Provider price identifier per domain plan. */
  priceIds: Record<SubscriptionPlan, string>;
  apiBase?: string;
  fetchImpl?: typeof fetch;
  /** Tolerance for webhook timestamp skew, in seconds. */
  toleranceSeconds?: number;
};

const DEFAULT_API_BASE = "https://api.stripe.com/v1";

const EVENT_MAP: Record<string, SubscriptionEventType> = {
  "checkout.session.completed": "subscription_activated",
  "customer.subscription.created": "subscription_activated",
  "customer.subscription.updated": "subscription_renewed",
  "customer.subscription.deleted": "subscription_canceled",
  "invoice.payment_failed": "payment_failed",
};

function encodeForm(values: Record<string, string>): string {
  return new URLSearchParams(values).toString();
}

export function createStripePaymentProvider(config: StripeConfig): PaymentProvider {
  const doFetch = config.fetchImpl ?? fetch;
  const apiBase = config.apiBase ?? DEFAULT_API_BASE;
  const tolerance = config.toleranceSeconds ?? 300;

  async function post(path: string, form: Record<string, string>): Promise<unknown> {
    const response = await doFetch(`${apiBase}${path}`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: encodeForm(form),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `Payment provider request failed with status ${response.status}: ${detail.slice(0, 200)}`,
      );
    }
    return response.json();
  }

  return {
    async createCheckoutSession(request: CheckoutRequest): Promise<CheckoutSession> {
      const payload = (await post("/checkout/sessions", {
        mode: "subscription",
        "line_items[0][price]": config.priceIds[request.plan],
        "line_items[0][quantity]": "1",
        customer_email: request.email,
        client_reference_id: request.userId,
        success_url: request.successUrl,
        cancel_url: request.cancelUrl,
      })) as { id?: string; url?: string };

      if (!payload.id || !payload.url) {
        throw new Error("Payment provider returned an incomplete checkout session");
      }
      return { id: payload.id, redirectUrl: payload.url, simulated: false };
    },

    async createBillingPortalSession(
      request: BillingPortalRequest,
    ): Promise<BillingPortalSession> {
      const payload = (await post("/billing_portal/sessions", {
        customer: request.providerCustomerId,
        return_url: request.returnUrl,
      })) as { url?: string };
      if (!payload.url) {
        throw new Error("Payment provider returned an incomplete portal session");
      }
      return { redirectUrl: payload.url, simulated: false };
    },

    async parseWebhook(
      rawBody: string,
      signature: string,
    ): Promise<SubscriptionEvent | null> {
      verifySignature(rawBody, signature, config.webhookSecret, tolerance);
      const event = JSON.parse(rawBody) as {
        type?: string;
        data?: { object?: Record<string, unknown> };
      };
      const mapped = event.type ? EVENT_MAP[event.type] : undefined;
      if (!mapped || !event.data?.object) return null;
      return toSubscriptionEvent(mapped, event.data.object, config.priceIds);
    },
  };
}

function verifySignature(
  rawBody: string,
  header: string,
  secret: string,
  toleranceSeconds: number,
): void {
  const parts = new Map(
    header
      .split(",")
      .map((part) => part.split("=", 2))
      .filter((pair): pair is [string, string] => pair.length === 2)
      .map(([k, v]) => [k.trim(), v.trim()]),
  );
  const timestamp = parts.get("t");
  const provided = parts.get("v1");
  if (!timestamp || !provided) {
    throw new Error("Webhook signature header is malformed");
  }

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) {
    throw new Error("Webhook signature timestamp is outside the allowed window");
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("Webhook signature verification failed");
  }
}

function toSubscriptionEvent(
  type: SubscriptionEventType,
  object: Record<string, unknown>,
  priceIds: Record<SubscriptionPlan, string>,
): SubscriptionEvent {
  const customer = typeof object["customer"] === "string" ? object["customer"] : "";
  const subscription =
    typeof object["subscription"] === "string"
      ? object["subscription"]
      : typeof object["id"] === "string"
        ? object["id"]
        : "";
  const periodEnd = object["current_period_end"];
  return {
    type,
    providerCustomerId: customer,
    providerSubscriptionId: subscription,
    plan: readPlan(object, priceIds),
    currentPeriodEnd:
      typeof periodEnd === "number" ? new Date(periodEnd * 1000) : null,
  };
}

function readPlan(
  object: Record<string, unknown>,
  priceIds: Record<SubscriptionPlan, string>,
): SubscriptionPlan | null {
  const items = object["items"] as { data?: Array<{ price?: { id?: string } }> } | undefined;
  const priceId = items?.data?.[0]?.price?.id;
  if (!priceId) return null;
  const match = Object.entries(priceIds).find(([, id]) => id === priceId);
  return match ? (match[0] as SubscriptionPlan) : null;
}
