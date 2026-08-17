import { createAuthClient } from "better-auth/client";

/**
 * Thin frontend adapter for the self-hosted auth server. All auth calls
 * go through this client so the transport URL is configured in one place
 * and the rest of the app only uses domain verbs (sign in, sign out, etc.).
 */

const baseURL = import.meta.env["VITE_AUTH_BASE_URL"] ?? "http://localhost:3001";

export const authClient = createAuthClient({
  baseURL,
});

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof authClient.getSession>>["data"]
>;

export type AuthUser = AuthSession["user"];
