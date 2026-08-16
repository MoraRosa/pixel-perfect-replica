/**
 * Outbound email port. The application layer describes WHAT to send;
 * an adapter decides HOW it is delivered. No provider concept, no SDK
 * type, and no transport detail may appear in this file.
 */

export type EmailAddress = {
  email: string;
  name?: string;
};

export type EmailMessage = {
  to: EmailAddress[];
  subject: string;
  html: string;
  text: string;
  replyTo?: EmailAddress;
};

export type EmailDeliveryResult = {
  /** Opaque provider-side identifier, useful for support lookups. */
  id: string;
  /** True when the active adapter only records the message locally. */
  simulated: boolean;
};

export interface EmailSender {
  send(message: EmailMessage): Promise<EmailDeliveryResult>;
}
