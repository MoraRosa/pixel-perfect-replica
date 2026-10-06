import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import sensible from "@fastify/sensible";
import type { Env } from "../../../config/env";
import type { AppContainer } from "../../../composition";
import { authPlugin } from "./plugins/auth";
import { sessionPlugin } from "./plugins/session";
import { registerHealthRoutes } from "./routes/health";
import { registerMarketRoutes } from "./routes/markets";
import { registerOccurrenceRoutes } from "./routes/occurrences";
import { registerAdminRoutes } from "./routes/admin";
import { registerVendorReportRoutes } from "./routes/vendor-reports";

export async function buildHttpServer(
  env: Env,
  app: AppContainer,
): Promise<FastifyInstance> {
  const server = Fastify({
    logger: { level: env.LOG_LEVEL },
    trustProxy: true,
    disableRequestLogging: false,
    bodyLimit: 1024 * 1024,
  });

  await server.register(helmet, { global: true });
  await server.register(cors, {
    origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
    credentials: true,
  });
  await server.register(sensible);
  await server.register(authPlugin, { auth: app.auth });
  await server.register(sessionPlugin, {
    auth: app.auth,
    users: app.repositories.users,
  });

  await server.register(async (api) => {
    await registerHealthRoutes(api);
    await registerMarketRoutes(api, app);
    await registerOccurrenceRoutes(api, app);
    await registerVendorReportRoutes(api, app);
    await registerAdminRoutes(api, app);
  }, { prefix: "/api/v1" });

  server.setErrorHandler((err, req, reply) => {
    req.log.error({ err }, "Unhandled error");
    if (reply.sent) return;
    reply.status(500).send({ error: "internal_error" });
  });

  return server;
}
