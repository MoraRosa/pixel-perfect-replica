import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { aggregateReports, type VendorReport } from "@market-ledger/domain";

const ReportInput = z.object({
  footTraffic: z.string(),
  salesOutcome: z.string(),
  organizerQuality: z.string(),
  advertising: z.string(),
  weatherImpact: z.string(),
  vendorCategory: z.string().nullable().default(null),
  wouldAttendAgain: z.boolean().nullable().default(null),
});

export default defineTool({
  name: "aggregate_reports",
  title: "Aggregate vendor reports",
  description:
    "Aggregate a set of vendor market reports into anonymized signal tallies (foot traffic, sales outcome, organizer quality, advertising, weather impact, vendor category, would-attend-again). Use list_report_vocabulary for allowed values.",
  inputSchema: {
    reports: z
      .array(ReportInput)
      .describe("Vendor reports to aggregate. Each field uses the controlled vocabulary values."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ reports }) => {
    try {
      const signals = aggregateReports(reports as unknown as VendorReport[]);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(signals, null, 2) }],
        structuredContent: { signals },
      };
    } catch {
      return {
        content: [
          {
            type: "text" as const,
            text: "One or more reports used a value outside the controlled vocabulary. Call list_report_vocabulary first.",
          },
        ],
        isError: true,
      };
    }
  },
});
