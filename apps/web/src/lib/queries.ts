import { queryOptions } from "@tanstack/react-query";
import { authClient } from "./auth";
import { api } from "./api";

/**
 * Query definitions shared by loaders and components so prefetching and
 * rendering can never drift apart.
 */

export const marketsQuery = queryOptions({
  queryKey: ["markets"],
  queryFn: () => api.listMarkets({ limit: 50 }),
});

export const marketQuery = (marketId: string) =>
  queryOptions({
    queryKey: ["market", marketId],
    queryFn: () => api.getMarket(marketId),
  });

export const marketOccurrencesQuery = (marketId: string) =>
  queryOptions({
    queryKey: ["market", marketId, "occurrences"],
    queryFn: () => api.listMarketOccurrences(marketId),
  });

export const occurrenceQuery = (occurrenceId: string) =>
  queryOptions({
    queryKey: ["occurrence", occurrenceId],
    queryFn: () => api.getOccurrence(occurrenceId),
  });

export const occurrenceSignalsQuery = (occurrenceId: string) =>
  queryOptions({
    queryKey: ["occurrence", occurrenceId, "signals"],
    queryFn: () => api.getOccurrenceSignals(occurrenceId),
  });

export const sessionQuery = queryOptions({
  queryKey: ["auth", "session"],
  queryFn: async () => {
    const result = await authClient.getSession();
    if (result.error) throw new Error(result.error.message);
    return result.data ?? null;
  },
  enabled: typeof document !== "undefined",
  staleTime: 5 * 60 * 1000,
});
