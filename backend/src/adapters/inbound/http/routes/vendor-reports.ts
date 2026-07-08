import type { FastifyInstance } from "fastify";
import type { AppContainer } from "../../../../composition";
import {
  OccurrenceNotFoundError,
  ReportingWindowClosedError,
} from "../../../../application/submit-vendor-report";

export async function registerVendorReportRoutes(
  api: FastifyInstance,
  app: AppContainer,
): Promise<void> {
  api.post("/vendor-reports", async (req, reply) => {
    try {
      // Auth wiring lands with Better Auth adapter; anonymous for now.
      const created = await app.useCases.submitVendorReport({
        userId: null,
        payload: req.body,
      });
      reply.code(201);
      return created;
    } catch (err) {
      if (err instanceof OccurrenceNotFoundError) return reply.notFound(err.message);
      if (err instanceof ReportingWindowClosedError) return reply.conflict(err.message);
      throw err;
    }
  });
}
