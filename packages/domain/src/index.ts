/**
 * @market-ledger/domain
 *
 * Pure, vendor-neutral domain layer. No framework, no ORM, no HTTP,
 * no I/O. Every value is a plain object; every schema is Zod. Shared
 * unchanged by web, admin, and backend.
 *
 * Persistence (Drizzle tables), transport (Fastify routes), and
 * vendor integrations (Stripe, Resend, etc.) live in the backend's
 * adapter layer and depend on this package -- never the other way
 * around.
 */

export * from "./ids";
export * from "./enums";
export * from "./markets";
export * from "./occurrences";
export * from "./reports";
export * from "./aggregations";
export * from "./notifications";
