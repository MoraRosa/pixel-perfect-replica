import fp from "fastify-plugin";
import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { toNodeHandler } from "better-auth/node";
import type { Auth } from "../../../outbound/auth/better-auth";

/**
 * Mounts the Better Auth request handler under /api/auth/*.
 * Better Auth owns its own route table (sign-up, sign-in, sign-out,
 * session, etc.); the Fastify app only needs to forward traffic.
 */

export const authPlugin = fp(
  async (
    fastify: FastifyInstance,
    opts: FastifyPluginOptions & { auth: Auth },
  ) => {
    const { auth } = opts;
    const handler = toNodeHandler(auth);

    fastify.addHook("onRequest", async (request, reply) => {
      const url = request.url;
      if (!url.startsWith("/api/auth/")) {
        return;
      }

      await handler(request.raw, reply.raw);
      reply.hijack();
    });
  },
  { name: "auth-plugin" },
);
