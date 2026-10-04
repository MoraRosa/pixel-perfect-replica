/**
 * Single source of truth for all user-facing copy in the admin console.
 * No component may hardcode a user-visible string (enforced by check-copy).
 */
export const copy = {
  app: {
    name: "Market Ledger Admin",
    tagline: "Operations console for markets, vendors, and reports.",
  },
  nav: {
    dashboard: "Dashboard",
    markets: "Markets",
    occurrences: "Occurrences",
    reports: "Vendor reports",
    users: "Users",
  },
  dashboard: {
    title: "Dashboard",
    description: "A snapshot of platform activity.",
    totalMarkets: "Total markets",
    upcomingOccurrences: "Occurrences in the next 30 days",
    pendingReports: "Recent vendor reports",
    totalUsers: "Registered users",
    loading: "Loading summary...",
    loadError: "The dashboard summary could not be loaded. Is the backend running?",
  },
  auth: {
    signIn: "Sign in",
    signOut: "Sign out",
  },
} as const;
