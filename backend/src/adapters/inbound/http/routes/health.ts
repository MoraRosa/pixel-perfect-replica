import type { FastifyInstance } from "fastify";

export async function registerHealthRoutes(api: FastifyInstance): Promise<void> {
  api.get("/health", async () => ({ status: "ok", ts: new Date().toISOString() }));
  api.get("/health/ready", async () => ({ status: "ready" }));
}
