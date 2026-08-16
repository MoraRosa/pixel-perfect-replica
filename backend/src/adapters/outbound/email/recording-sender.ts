import type {
  EmailDeliveryResult,
  EmailMessage,
  EmailSender,
} from "../../../ports/email-sender";

/**
 * Default adapter for local development and tests. It delivers
 * nothing: it records the message and logs a single line so flows can
 * be exercised without an external account or network egress.
 */

export type EmailLog = (line: string, message: EmailMessage) => void;

export function createRecordingEmailSender(
  log: EmailLog = () => {},
): EmailSender & { sent: EmailMessage[] } {
  const sent: EmailMessage[] = [];
  return {
    sent,
    async send(message: EmailMessage): Promise<EmailDeliveryResult> {
      sent.push(message);
      const recipients = message.to.map((t) => t.email).join(", ");
      log(`email simulated -> ${recipients}: ${message.subject}`, message);
      return { id: `simulated-${sent.length}`, simulated: true };
    },
  };
}
