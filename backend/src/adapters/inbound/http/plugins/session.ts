import fp from "fastify-plugin";
import type {
  FastifyInstance,
  FastifyPluginOptions,
  FastifyReply,
  FastifyRequest,
  preHandlerHookHandler,
} from "fastify";
import type { AppRole, UserId } from "@market-ledger/domain";
import type { Auth } from "../../../outbound/auth/better-auth";
import type { UserRepository } from "../../../../ports";

/**
 * Resolves the Better Auth session for every request and exposes
 * guards used by protected routes. The transport layer only knows
 * about the auth port surface, never about session storage details.
 */

export type SessionUser = {
  id: UserId;
  email: string;
};

declare module "fastify" {
  interface FastifyRequest {
    sessionUser: SessionUser | null;
  }
  interface FastifyInstance {
    requireAuth: preHandlerHookHandler;
    requireRole: (role: AppRole) => preHandlerHookHandler;
  }
}

function toHeaders(request: FastifyRequest): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) headers.append(key, v);
    } else {
      headers.append(key, String(value));
    }
  }
  return headers;
}

export const sessionPlugin = fp(
  async (
    fastify: FastifyInstance,
    opts: FastifyPluginOptions & { auth: Auth; users: UserRepository },
  ) => {
    const { auth, users } = opts;

    fastify.decorateRequest("sessionUser", null);

    fastify.addHook("preHandler", async (request) => {
      if (request.url.startsWith("/api/auth/")) return;
      const session = await auth.api.getSession({ headers: toHeaders(request) });
      request.sessionUser = session?.user
        ? { id: session.user.id as UserId, email: session.user.email }
        : null;
    });

    const requireAuth: preHandlerHookHandler = async (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => {
      if (!request.sessionUser) {
        return reply.unauthorized("Authentication required");
      }
    };

    fastify.decorate("requireAuth", requireAuth);

    fastify.decorate("requireRole", (role: AppRole): preHandlerHookHandler => {
      return async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.sessionUser;
        if (!user) return reply.unauthorized("Authentication required");
        const allowed = await users.hasRole(user.id, role);
        if (!allowed) return reply.forbidden("Insufficient permissions");
      };
    });
  },
  { name: "session-plugin", dependencies: ["auth-plugin"] },
);
