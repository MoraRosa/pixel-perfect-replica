import { useQuery } from "@tanstack/react-query";
import { sessionQuery } from "@/lib/queries";

/**
 * React hook for the current auth session. Safe in SSR: the query is
 * disabled on the server, so it only fetches in the browser after hydration.
 */
export function useSession() {
  return useQuery(sessionQuery);
}
