import { defineMcp } from "@lovable.dev/mcp-js";
import listReportVocabularyTool from "./tools/list-report-vocabulary";
import aggregateReportsTool from "./tools/aggregate-reports";

export default defineMcp({
  name: "pixel-perfect-replica",
  title: "Pixel Perfect Replica",
  version: "0.1.0",
  instructions:
    "Tools for the market-ledger vendor reporting domain. Use list_report_vocabulary to discover allowed field values, and aggregate_reports to turn a set of vendor reports into anonymized signal tallies. No account data is exposed.",
  tools: [listReportVocabularyTool, aggregateReportsTool],
});
