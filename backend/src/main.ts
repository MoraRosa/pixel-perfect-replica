import { loadEnv } from "./config/env";
import { buildAppContainer } from "./composition";
import { buildHttpServer } from "./adapters/inbound/http/server";

async function main() {
  const env = loadEnv();
  const container = buildAppContainer(env);
  const server = await buildHttpServer(env, container);

  const shutdown = async (signal: string) => {
    server.log.info({ signal }, "Shutting down");
    try {
      await server.close();
      await container.shutdown();
      process.exit(0);
    } catch (err) {
      server.log.error({ err }, "Shutdown error");
      process.exit(1);
    }
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));

  await server.listen({ port: env.PORT, host: env.HOST });
}

void main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Fatal boot error:", err);
  process.exit(1);
});
