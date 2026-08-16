import type {
  EmailAddress,
  EmailDeliveryResult,
  EmailMessage,
  EmailSender,
} from "../../../ports/email-sender";

/**
 * Adapter for HTTP JSON email providers (Resend, and SendGrid-style
 * APIs via a compatible endpoint). Vendor specifics stop at this file:
 * base URL, auth header, and payload shape are all configuration.
 */

export type HttpProviderEmailConfig = {
  endpoint: string;
  apiKey: string;
  from: EmailAddress;
  fetchImpl?: typeof fetch;
};

function formatAddress(address: EmailAddress): string {
  return address.name ? `${address.name} <${address.email}>` : address.email;
}

export function createHttpProviderEmailSender(
  config: HttpProviderEmailConfig,
): EmailSender {
  const doFetch = config.fetchImpl ?? fetch;
  return {
    async send(message: EmailMessage): Promise<EmailDeliveryResult> {
      const response = await doFetch(config.endpoint, {
        method: "POST",
        headers: {
          authorization: `Bearer ${config.apiKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from: formatAddress(config.from),
          to: message.to.map(formatAddress),
          subject: message.subject,
          html: message.html,
          text: message.text,
          reply_to: message.replyTo ? formatAddress(message.replyTo) : undefined,
        }),
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(
          `Email delivery failed with status ${response.status}: ${detail.slice(0, 200)}`,
        );
      }

      const payload = (await response.json().catch(() => ({}))) as { id?: unknown };
      return {
        id: typeof payload.id === "string" ? payload.id : "unknown",
        simulated: false,
      };
    },
  };
}
