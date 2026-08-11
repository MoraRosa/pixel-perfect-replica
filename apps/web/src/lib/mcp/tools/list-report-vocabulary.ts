import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import {
  Advertising,
  FootTraffic,
  IndoorOutdoor,
  MarketType,
  OccurrenceStatus,
  OrganizerQuality,
  SalesOutcome,
  SeriesType,
  VendorCategory,
  WeatherExposure,
  WeatherImpact,
} from "@market-ledger/domain";

const VOCABULARY = {
  marketType: MarketType.options,
  seriesType: SeriesType.options,
  indoorOutdoor: IndoorOutdoor.options,
  weatherExposure: WeatherExposure.options,
  occurrenceStatus: OccurrenceStatus.options,
  footTraffic: FootTraffic.options,
  salesOutcome: SalesOutcome.options,
  organizerQuality: OrganizerQuality.options,
  advertising: Advertising.options,
  weatherImpact: WeatherImpact.options,
  vendorCategory: VendorCategory.options,
} as const;

type Field = keyof typeof VOCABULARY;

export default defineTool({
  name: "list_report_vocabulary",
  title: "List report vocabulary",
  description:
    "List the controlled vocabulary (allowed values) for vendor report and market fields. Returns every field when no field is given.",
  inputSchema: {
    field: z
      .string()
      .optional()
      .describe(
        "Optional field name, e.g. footTraffic, salesOutcome, organizerQuality, advertising, weatherImpact, vendorCategory, marketType, seriesType, indoorOutdoor, weatherExposure, occurrenceStatus.",
      ),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ field }) => {
    if (field) {
      const key = field as Field;
      const values = VOCABULARY[key];
      if (!values) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Unknown field "${field}". Known fields: ${Object.keys(VOCABULARY).join(", ")}.`,
            },
          ],
          isError: true,
        };
      }
      return {
        content: [{ type: "text" as const, text: JSON.stringify({ [key]: values }, null, 2) }],
        structuredContent: { field: key, values: [...values] },
      };
    }
    return {
      content: [{ type: "text" as const, text: JSON.stringify(VOCABULARY, null, 2) }],
      structuredContent: { vocabulary: VOCABULARY },
    };
  },
});
