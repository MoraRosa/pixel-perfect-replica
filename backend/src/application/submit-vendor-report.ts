import {
  NewVendorReport,
  isReportingWindowOpen,
  type UserId,
  type VendorReport,
} from "@market-ledger/domain";
import type {
  Clock,
  OccurrenceRepository,
  VendorReportRepository,
} from "../ports";

export class ReportingWindowClosedError extends Error {
  constructor() {
    super("Reporting window is closed for this occurrence.");
    this.name = "ReportingWindowClosedError";
  }
}

export class OccurrenceNotFoundError extends Error {
  constructor() {
    super("Occurrence not found.");
    this.name = "OccurrenceNotFoundError";
  }
}

export type SubmitVendorReportDeps = {
  occurrences: OccurrenceRepository;
  reports: VendorReportRepository;
  clock: Clock;
};

export function submitVendorReport(deps: SubmitVendorReportDeps) {
  return async (input: {
    userId: UserId | null;
    payload: unknown;
  }): Promise<VendorReport> => {
    const payload = NewVendorReport.parse(input.payload);
    const occurrence = await deps.occurrences.findById(payload.occurrenceId);
    if (!occurrence) throw new OccurrenceNotFoundError();
    if (!isReportingWindowOpen(occurrence, deps.clock.now())) {
      throw new ReportingWindowClosedError();
    }
    return deps.reports.create({ ...payload, userId: input.userId });
  };
}
