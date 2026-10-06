import { describe, expect, it } from "vitest";
import type { AdminStatsReader } from "../src/ports/admin-stats-reader";

class StubAdminStatsReader implements AdminStatsReader {
  async readSummary() {
    return {
      activeMarkets: 12,
      occurrencesNext30Days: 34,
      reportsLast30Days: 56,
      registeredUsers: 78,
    };
  }
}

describe("AdminStatsReader port", () => {
  it("returns a summary with all four aggregate figures", async () => {
    const reader = new StubAdminStatsReader();
    const summary = await reader.readSummary();
    expect(summary.activeMarkets).toBe(12);
    expect(summary.occurrencesNext30Days).toBe(34);
    expect(summary.reportsLast30Days).toBe(56);
    expect(summary.registeredUsers).toBe(78);
  });

  it("returns non-negative integer counts", async () => {
    const reader = new StubAdminStatsReader();
    const summary = await reader.readSummary();
    for (const value of Object.values(summary)) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});
