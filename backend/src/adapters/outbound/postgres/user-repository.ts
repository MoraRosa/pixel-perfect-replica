import { and, eq } from "drizzle-orm";
import { AppRole, type UserId } from "@market-ledger/domain";
import type { UserRepository } from "../../../ports";
import type { Db } from "./client";
import { userRoles } from "./schema";

export function createUserRepository(db: Db): UserRepository {
  return {
    async findRoles(userId: UserId) {
      const rows = await db
        .select({ role: userRoles.role })
        .from(userRoles)
        .where(eq(userRoles.userId, userId));
      return rows.map((r) => AppRole.parse(r.role));
    },
    async hasRole(userId: UserId, role: AppRole) {
      const [row] = await db
        .select({ role: userRoles.role })
        .from(userRoles)
        .where(and(eq(userRoles.userId, userId), eq(userRoles.role, role)))
        .limit(1);
      return Boolean(row);
    },
  };
}
