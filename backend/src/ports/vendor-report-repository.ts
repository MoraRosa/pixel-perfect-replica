import type {
  NewVendorReport,
  OccurrenceId,
  UserId,
  VendorReport,
} from "@market-ledger/domain";

export interface VendorReportRepository {
  listByOccurrence(occurrenceId: OccurrenceId): Promise<VendorReport[]>;
  create(input: NewVendorReport & { userId: UserId | null }): Promise<VendorReport>;
}
