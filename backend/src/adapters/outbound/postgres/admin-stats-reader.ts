import { and, count, eq, gte, lte } from "drizzle-orm";
import type { AdminStatsReader } from "../../../ports";
import type { Db } from "./client";
import { marketOccurrences, markets, userProfiles, vendorReports } from "./schema";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function createAdminStatsReader(db: Db): AdminStatsReader {
  return {
    async summary({ now, windowDays }) {
      const span = windowDays * MS_PER_DAY;
      const ahead = new Date(now.getTime() + span);
      const behind = new Date(now.getTime() - span);
      const [m, o, r, u] = await Promise.all([
        db.select({ n: count() }).from(markets).where(eq(markets.isActive, true)),
        db
          .select({ n: count() })
          .from(marketOccurrences)
          .where(
            and(
              gte(marketOccurrences.startDatetime, now),
              lte(marketOccurrences.startDatetime, ahead),
            ),
          ),
        db
          .select({ n: count() })
          .from(vendorReports)
          .where(gte(vendorReports.submittedAt, behind)),
        db.select({ n: count() }).from(userProfiles),
      ]);
      return {
        totalMarkets: m[0]?.n ?? 0,
        upcomingOccurrences: o[0]?.n ?? 0,
        recentReports: r[0]?.n ?? 0,
        totalUsers: u[0]?.n ?? 0,
      };
    },
  };
}
