import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { OccurrenceId } from "@market-ledger/domain";
import type { AppContainer } from "../../../../composition";

export async function registerOccurrenceRoutes(
  api: FastifyInstance,
  app: AppContainer,
): Promise<void> {
  api.get("/occurrences/:id", async (req, reply) => {
    const { id } = z.object({ id: OccurrenceId }).parse(req.params);
    const occ = await app.repositories.occurrences.findById(id);
    if (!occ) return reply.notFound("Occurrence not found");
    return occ;
  });

  api.get("/occurrences/:id/signals", async (req, reply) => {
    const { id } = z.object({ id: OccurrenceId }).parse(req.params);
    try {
      return await app.useCases.getOccurrenceSignals(id);
    } catch (err) {
      if (err instanceof Error && err.name === "OccurrenceNotFoundError") {
        return reply.notFound(err.message);
      }
      throw err;
    }
  });
}
