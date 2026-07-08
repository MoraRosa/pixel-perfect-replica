import { desc, eq } from "drizzle-orm";
import {
  VendorReport,
  type NewVendorReport,
  type OccurrenceId,
  type UserId,
} from "@market-ledger/domain";
import type { VendorReportRepository } from "../../../ports";
import type { Db } from "./client";
import { vendorReports } from "./schema";

export function createVendorReportRepository(db: Db): VendorReportRepository {
  return {
    async listByOccurrence(occurrenceId: OccurrenceId) {
      const rows = await db
        .select()
        .from(vendorReports)
        .where(eq(vendorReports.occurrenceId, occurrenceId))
        .orderBy(desc(vendorReports.submittedAt));
      return rows.map((r) => VendorReport.parse(r));
    },
    async create(input: NewVendorReport & { userId: UserId | null }) {
      const [row] = await db.insert(vendorReports).values(input).returning();
      if (!row) throw new Error("Insert failed");
      return VendorReport.parse(row);
    },
  };
}
