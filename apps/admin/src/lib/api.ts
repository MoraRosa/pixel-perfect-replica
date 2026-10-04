import { createApiClient } from "@market-ledger/api-client";

/**
 * Single place the admin app learns where the backend lives. Changing the
 * host, prefix, or deployment target is a config change, never a code
 * change in feature modules.
 */
const baseUrl = import.meta.env["VITE_API_URL"] ?? "http://localhost:3001/api/v1";

export const api = createApiClient({ baseUrl });
