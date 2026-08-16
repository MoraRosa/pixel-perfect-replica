import type { EmailSender } from "../../../ports/email-sender";
import { createRecordingEmailSender, type EmailLog } from "./recording-sender";
import { createHttpProviderEmailSender } from "./http-provider-sender";

/**
 * Selects the active email adapter from configuration. This factory is
 * the ONLY place that maps a provider name to an implementation, so
 * adding or removing a provider is an edit to one switch.
 */

export type EmailAdapterConfig = {
  provider: "simulated" | "http";
  endpoint: string;
  apiKey: string;
  fromEmail: string;
  fromName: string;
  log?: EmailLog;
};

export function createEmailSender(config: EmailAdapterConfig): EmailSender {
  if (config.provider === "http" && config.apiKey) {
    return createHttpProviderEmailSender({
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      from: { email: config.fromEmail, name: config.fromName },
    });
  }
  return createRecordingEmailSender(config.log);
}

export { createRecordingEmailSender } from "./recording-sender";
export { createHttpProviderEmailSender } from "./http-provider-sender";
