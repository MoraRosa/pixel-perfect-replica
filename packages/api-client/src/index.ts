// @market-ledger/api-client
//
// Typed client for the backend HTTP API. Web and admin never handcraft
// request bodies or URLs - they go through this client, so the transport
// (host, prefix, auth scheme) can change in one place.

import { request, type ApiClientConfig } from "./http";
import type {
  MarketDto,
  NewVendorReportInput,
  OccurrenceDto,
  SignalsDto,
  VendorReportDto,
  AdminSummaryDto,
} from "./dto";

export { ApiError, type ApiClientConfig } from "./http";
export type {
  MarketDto,
  OccurrenceDto,
  SignalsDto,
  VendorReportDto,
  NewVendorReportInput,
  AdminSummaryDto,
} from "./dto";

export type ApiClient = ReturnType<typeof createApiClient>;

export function createApiClient(config: ApiClientConfig) {
  return {
    listMarkets(params: { limit?: number; offset?: number } = {}) {
      return request<MarketDto[]>(config, "/markets", {
        query: { limit: params.limit, offset: params.offset },
      });
    },
    getMarket(marketId: string) {
      return request<MarketDto>(config, `/markets/${marketId}`);
    },
    listMarketOccurrences(marketId: string) {
      return request<OccurrenceDto[]>(config, `/markets/${marketId}/occurrences`);
    },
    getOccurrence(occurrenceId: string) {
      return request<OccurrenceDto>(config, `/occurrences/${occurrenceId}`);
    },
    getOccurrenceSignals(occurrenceId: string) {
      return request<SignalsDto>(config, `/occurrences/${occurrenceId}/signals`);
    },
    submitVendorReport(payload: NewVendorReportInput) {
      return request<VendorReportDto>(config, "/vendor-reports", {
        method: "POST",
        body: payload,
      });
    },
    getAdminSummary(params: { windowDays?: number } = {}) {
      return request<AdminSummaryDto>(config, "/admin/summary", {
        query: { windowDays: params.windowDays },
      });
    },
  };
}
