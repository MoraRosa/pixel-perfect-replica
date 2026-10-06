/**
 * Read-only port for operational dashboard figures. Kept separate from
 * the domain repositories so aggregate reporting never widens the
 * write-side interfaces.
 */
export type AdminSummary = {
  totalMarkets: number;
  upcomingOccurrences: number;
  recentReports: number;
  totalUsers: number;
};

export type AdminSummaryWindow = {
  now: Date;
  windowDays: number;
};

export interface AdminStatsReader {
  summary(window: AdminSummaryWindow): Promise<AdminSummary>;
}
