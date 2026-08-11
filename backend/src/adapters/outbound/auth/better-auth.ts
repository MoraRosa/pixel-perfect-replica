import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { Db } from "../postgres/client";
import { userProfiles, userRoles } from "../postgres/schema";

export type AuthConfig = {
  secret: string;
  baseURL: string;
};

export function createAuth(db: Db, config: AuthConfig) {
  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg" }),
    secret: config.secret,
    baseURL: config.baseURL,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      autoSignInAfterRegistration: true,
    },
    socialProviders: {},
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await db.insert(userProfiles).values({
              userId: user.id,
              displayName: user.name,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            await db.insert(userRoles).values({
              userId: user.id,
              role: "vendor",
              createdAt: new Date(),
            });
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
