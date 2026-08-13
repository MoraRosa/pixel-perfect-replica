import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { MarketId, NewMarket } from "@market-ledger/domain";
import type { AppContainer } from "../../../../composition";

export async function registerMarketRoutes(
  api: FastifyInstance,
  app: AppContainer,
): Promise<void> {
  api.get("/markets", async (req) => {
    const q = z
      .object({
        limit: z.coerce.number().int().min(1).max(100).default(50),
        offset: z.coerce.number().int().min(0).default(0),
      })
      .parse(req.query);
    return app.repositories.markets.list(q);
  });

  api.get("/markets/:id", async (req, reply) => {
    const { id } = z.object({ id: MarketId }).parse(req.params);
    const market = await app.repositories.markets.findById(id);
    if (!market) return reply.notFound("Market not found");
    return market;
  });

  api.get("/markets/:id/occurrences", async (req, reply) => {
    const { id } = z.object({ id: MarketId }).parse(req.params);
    const market = await app.repositories.markets.findById(id);
    if (!market) return reply.notFound("Market not found");
    return app.repositories.occurrences.listByMarket(id);
  });

  api.post("/markets", { preHandler: api.requireRole("admin") }, async (req, reply) => {
    const payload = NewMarket.parse(req.body);
    const created = await app.repositories.markets.create(payload);
    reply.code(201);
    return created;
  });
}
