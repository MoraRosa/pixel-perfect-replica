import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createEmailSender } from "../src/adapters/outbound/email";
import { createRecordingEmailSender } from "../src/adapters/outbound/email/recording-sender";
import { createHttpProviderEmailSender } from "../src/adapters/outbound/email/http-provider-sender";
import { createPaymentProvider } from "../src/adapters/outbound/payments";
import { createStripePaymentProvider } from "../src/adapters/outbound/payments/stripe-provider";
import { renderWelcomeEmail } from "@market-ledger/email-templates";

const priceIds = { monthly: "p_m", annual: "p_a", season_pass: "p_s" };

function message() {
  const rendered = renderWelcomeEmail({
    displayName: "Ada",
    marketsUrl: "https://example.test/markets",
  });
  return { to: [{ email: "vendor@example.test" }], ...rendered };
}

describe("email adapters", () => {
  it("falls back to the simulated sender when no API key is configured", async () => {
    const sender = createEmailSender({
      provider: "http",
      endpoint: "https://example.test/send",
      apiKey: "",
      fromEmail: "no-reply@example.test",
      fromName: "Market Ledger",
    });
    const result = await sender.send(message());
    expect(result.simulated).toBe(true);
  });

  it("records simulated messages for assertions", async () => {
    const sender = createRecordingEmailSender();
    await sender.send(message());
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0]?.subject).toContain("Welcome");
  });

  it("posts rendered content to the configured provider endpoint", async () => {
    type Captured = { url: string; body: unknown };
    const captured: Captured[] = [];
    const sender = createHttpProviderEmailSender({
      endpoint: "https://example.test/send",
      apiKey: "key",
      from: { email: "no-reply@example.test", name: "Market Ledger" },
      fetchImpl: (async (url: string, init: RequestInit) => {
        captured.push({ url, body: JSON.parse(String(init.body)) });
        return new Response(JSON.stringify({ id: "msg_1" }), { status: 200 });
      }) as unknown as typeof fetch,
    });

    const result = await sender.send(message());
    expect(result).toEqual({ id: "msg_1", simulated: false });
    expect(captured[0]?.url).toBe("https://example.test/send");
  });

  it("escapes untrusted values in rendered HTML", () => {
    const rendered = renderWelcomeEmail({
      displayName: "<script>x</script>",
      marketsUrl: "https://example.test/markets",
    });
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;");
  });
});

describe("payment adapters", () => {
  it("uses the simulated provider unless fully configured", async () => {
    const provider = createPaymentProvider({
      provider: "hosted",
      apiKey: "",
      webhookSecret: "",
      priceIds,
    });
    const session = await provider.createCheckoutSession({
      userId: "11111111-1111-4111-8111-111111111111" as never,
      email: "vendor@example.test",
      plan: "monthly",
      successUrl: "https://example.test/ok",
      cancelUrl: "https://example.test/no",
    });
    expect(session.simulated).toBe(true);
    expect(session.redirectUrl).toContain("https://example.test/ok");
  });

  it("rejects a webhook with an invalid signature", async () => {
    const provider = createStripePaymentProvider({
      apiKey: "k",
      webhookSecret: "secret",
      priceIds,
    });
    await expect(
      provider.parseWebhook("{}", "t=1,v1=deadbeef"),
    ).rejects.toThrow();
  });

  it("maps a verified provider event onto the domain event", async () => {
    const provider = createStripePaymentProvider({
      apiKey: "k",
      webhookSecret: "secret",
      priceIds,
    });
    const body = JSON.stringify({
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_1",
          customer: "cus_1",
          current_period_end: 1700000000,
          items: { data: [{ price: { id: "p_a" } }] },
        },
      },
    });
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createHmac("sha256", "secret")
      .update(`${timestamp}.${body}`)
      .digest("hex");

    const event = await provider.parseWebhook(body, `t=${timestamp},v1=${signature}`);
    expect(event).toMatchObject({
      type: "subscription_renewed",
      providerCustomerId: "cus_1",
      providerSubscriptionId: "sub_1",
      plan: "annual",
    });
  });
});
