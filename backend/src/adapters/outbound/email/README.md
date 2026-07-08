# adapters/outbound/email/

Vendor-neutral email port lives in `src/ports/`. Concrete adapters
(Resend, SendGrid, local SMTP -> MailHog) live here. Vendor names
appear ONLY inside this directory.
