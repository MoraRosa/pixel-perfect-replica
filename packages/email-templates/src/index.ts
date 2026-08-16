// @market-ledger/email-templates
//
// Pure rendering of transactional email content. Every template is a
// function from typed data to { subject, html, text }. No I/O, no
// provider SDK, no environment access. The backend email port accepts
// the rendered content; an outbound adapter delivers it.

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(heading: string, paragraphs: string[], action?: Action): string {
  const body = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  const button = action
    ? `<p><a href="${escapeHtml(action.url)}">${escapeHtml(action.label)}</a></p>`
    : "";
  return [
    "<!doctype html>",
    '<html lang="en"><body>',
    `<h1>${escapeHtml(heading)}</h1>`,
    body,
    button,
    "</body></html>",
  ].join("");
}

function plain(heading: string, paragraphs: string[], action?: Action): string {
  const lines = [heading, "", ...paragraphs];
  if (action) lines.push("", `${action.label}: ${action.url}`);
  return lines.join("\n");
}

type Action = { label: string; url: string };

function compose(
  subject: string,
  heading: string,
  paragraphs: string[],
  action?: Action,
): RenderedEmail {
  return {
    subject,
    html: layout(heading, paragraphs, action),
    text: plain(heading, paragraphs, action),
  };
}

export function renderWelcomeEmail(input: {
  displayName: string | null;
  marketsUrl: string;
}): RenderedEmail {
  const who = input.displayName ?? "vendor";
  return compose(
    "Welcome to Market Ledger",
    `Welcome, ${who}`,
    [
      "You can now see what other vendors reported about a market day before you commit your weekend.",
      "Every report you submit is aggregated anonymously and never attributed to your business publicly.",
    ],
    { label: "Browse markets", url: input.marketsUrl },
  );
}

export function renderReportReminderEmail(input: {
  marketName: string;
  occurrenceDate: string;
  reportUrl: string;
}): RenderedEmail {
  return compose(
    `How was ${input.marketName}?`,
    `Report on ${input.marketName}`,
    [
      `Reporting is open for the ${input.occurrenceDate} market day.`,
      "It takes about a minute and it is the only way other vendors get honest numbers.",
    ],
    { label: "Submit your report", url: input.reportUrl },
  );
}

export function renderSubscriptionReceiptEmail(input: {
  tierLabel: string;
  amountLabel: string;
  periodEndLabel: string;
  billingUrl: string;
}): RenderedEmail {
  return compose(
    "Your Market Ledger receipt",
    "Payment received",
    [
      `Plan: ${input.tierLabel}.`,
      `Amount: ${input.amountLabel}.`,
      `Your access continues through ${input.periodEndLabel}.`,
    ],
    { label: "Manage billing", url: input.billingUrl },
  );
}
