/**
 * All user-facing copy for the vendor web app. The render layer never
 * hardcodes strings, so themes and translations can be swapped without
 * touching feature logic.
 */

export const copy = {
  app: {
    name: "Market Ledger",
    tagline: "Vendor-reported signals for every market day.",
  },
  markets: {
    title: "Markets",
    description:
      "Browse markets and see what vendors reported about each market day before you commit your weekend.",
    empty: "No markets are available yet.",
    loading: "Loading markets",
    error: "Markets could not be loaded right now.",
    viewDates: "View market days",
  },
  market: {
    backToMarkets: "Back to markets",
    occurrencesTitle: "Market days",
    occurrencesEmpty: "No market days are scheduled yet.",
    organizer: "Organizer",
    website: "Website",
  },
  occurrence: {
    backToMarket: "Back to market",
    signalsTitle: "Vendor signals",
    signalsEmpty: "No vendor reports yet for this market day.",
    reportCount: (n: number) => (n === 1 ? "1 vendor report" : `${n} vendor reports`),
    windowOpen: "Reporting is open for this market day.",
    windowClosed: "Reporting is closed for this market day.",
  },
  report: {
    title: "Submit your report",
    description:
      "Your answers are aggregated anonymously. Nothing you write is attributed to your business publicly.",
    submit: "Submit report",
    submitting: "Submitting",
    success: "Report submitted. Thank you for helping other vendors.",
    error: "Your report could not be submitted.",
    optional: "Optional",
    notesLabel: "Notes for other vendors",
    notesPlaceholder: "What should another vendor know before booking this day?",
    wouldAttendAgain: "Would you do this market again?",
    yes: "Yes",
    no: "No",
    unspecified: "Not sure",
  },
  fields: {
    footTraffic: "Foot traffic",
    salesOutcome: "Sales outcome",
    organizerQuality: "Organizer quality",
    advertising: "Advertising by the organizer",
    weatherImpact: "Weather impact",
    vendorCategory: "Your category",
  },
} as const;
