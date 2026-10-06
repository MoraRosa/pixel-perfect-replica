import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppContainer } from "../../../../composition";

const DEFAULT_WINDOW_DAYS = 30;
const MAX_WINDOW_DAYS = 365;

/** Admin-only operational endpoints. Every handler requires the admin role. */
export async function registerAdminRoutes(
  api: FastifyInstance,
  app: AppContainer,
): Promise<void> {
  api.get(
    "/admin/summary",
    { preHandler: api.requireRole("admin") },
    async (req) => {
      const { windowDays } = z
        .object({
          windowDays: z.coerce
            .number()
            .int()
            .min(1)
            .max(MAX_WINDOW_DAYS)
            .default(DEFAULT_WINDOW_DAYS),
        })
        .parse(req.query);
      return app.readers.adminStats.summary({ now: app.clock.now(), windowDays });
    },
  );
}
