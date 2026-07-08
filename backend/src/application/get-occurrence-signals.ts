import {
  aggregateReports,
  type AggregatedSignals,
  type OccurrenceId,
} from "@market-ledger/domain";
import type { OccurrenceRepository, VendorReportRepository } from "../ports";
import { OccurrenceNotFoundError } from "./submit-vendor-report";

export type GetOccurrenceSignalsDeps = {
  occurrences: OccurrenceRepository;
  reports: VendorReportRepository;
};

export function getOccurrenceSignals(deps: GetOccurrenceSignalsDeps) {
  return async (occurrenceId: OccurrenceId): Promise<AggregatedSignals> => {
    const occurrence = await deps.occurrences.findById(occurrenceId);
    if (!occurrence) throw new OccurrenceNotFoundError();
    const reports = await deps.reports.listByOccurrence(occurrenceId);
    return aggregateReports(reports);
  };
}
