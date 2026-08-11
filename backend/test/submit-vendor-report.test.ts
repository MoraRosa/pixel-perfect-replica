import { describe, expect, it } from "vitest";
import {
  MarketId,
  OccurrenceId,
  VendorReportId,
  type MarketOccurrence,
  type NewVendorReport,
  type UserId,
  type VendorReport,
} from "@market-ledger/domain";
import {
  OccurrenceNotFoundError,
  ReportingWindowClosedError,
  submitVendorReport,
} from "../src/application/submit-vendor-report";
import type {
  Clock,
  OccurrenceRepository,
  VendorReportRepository,
} from "../src/ports";

const marketId = MarketId.parse("11111111-1111-1111-1111-111111111111");
const occurrenceId = OccurrenceId.parse("22222222-2222-2222-2222-222222222222");

function makeOccurrence(open: Date, close: Date): MarketOccurrence {
  return {
    id: occurrenceId,
    marketId,
    startDatetime: new Date("2026-07-01T14:00:00Z"),
    endDatetime: new Date("2026-07-01T20:00:00Z"),
    indoorOutdoor: "outdoor",
    season: null,
    weatherExposure: "medium",
    status: "completed",
    vendorReportsOpenAt: open,
    vendorReportsCloseAt: close,
    cancelledAt: null,
    cancellationReason: null,
    createdAt: new Date("2026-06-01T00:00:00Z"),
  };
}

function makeDeps(occurrence: MarketOccurrence | null, now: Date) {
  const created: VendorReport[] = [];
  const occurrences: OccurrenceRepository = {
    async findById() {
      return occurrence;
    },
    async listByMarket() {
      return occurrence ? [occurrence] : [];
    },
    async create() {
      throw new Error("not used");
    },
  };
  const reports: VendorReportRepository = {
    async listByOccurrence() {
      return created;
    },
    async create(input) {
      const row: VendorReport = {
        id: VendorReportId.parse("33333333-3333-3333-3333-333333333333"),
        occurrenceId: input.occurrenceId,
        userId: input.userId,
        footTraffic: input.footTraffic,
        salesOutcome: input.salesOutcome,
        organizerQuality: input.organizerQuality,
        advertising: input.advertising,
        weatherImpact: input.weatherImpact,
        vendorCategory: input.vendorCategory,
        wouldAttendAgain: input.wouldAttendAgain,
        seasonalNotes: input.seasonalNotes,
        vendorNotes: input.vendorNotes,
        photos: input.photos ?? null,
        submittedFromIpHash: null,
        moderationState: "visible",
        submittedAt: now,
        isFlagged: false,
      };
      created.push(row);
      return row;
    },
  };
  const clock: Clock = { now: () => now };
  return { occurrences, reports, clock, created };
}

const validPayload: NewVendorReport = {
  occurrenceId,
  footTraffic: "busy",
  salesOutcome: "good",
  organizerQuality: "professional",
  advertising: "adequate",
  weatherImpact: "none",
  vendorCategory: "produce",
  wouldAttendAgain: true,
  seasonalNotes: null,
  vendorNotes: null,
  photos: null,
};

describe("submitVendorReport", () => {
  it("creates a report inside the reporting window", async () => {
    const now = new Date("2026-07-02T12:00:00Z");
    const deps = makeDeps(
      makeOccurrence(new Date("2026-07-01T20:00:00Z"), new Date("2026-07-08T20:00:00Z")),
      now,
    );
    const useCase = submitVendorReport(deps);
    const out = await useCase({ userId: null, payload: validPayload });
    expect(out.submittedAt).toEqual(now);
    expect(deps.created).toHaveLength(1);
  });

  it("rejects when the reporting window is closed", async () => {
    const now = new Date("2026-07-20T00:00:00Z");
    const deps = makeDeps(
      makeOccurrence(new Date("2026-07-01T20:00:00Z"), new Date("2026-07-08T20:00:00Z")),
      now,
    );
    await expect(
      submitVendorReport(deps)({ userId: null, payload: validPayload }),
    ).rejects.toBeInstanceOf(ReportingWindowClosedError);
  });

  it("rejects when the occurrence is missing", async () => {
    const deps = makeDeps(null, new Date("2026-07-02T12:00:00Z"));
    await expect(
      submitVendorReport(deps)({
        userId: "44444444-4444-4444-4444-444444444444" as UserId,
        payload: validPayload,
      }),
    ).rejects.toBeInstanceOf(OccurrenceNotFoundError);
  });
});
