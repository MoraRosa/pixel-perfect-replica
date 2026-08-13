import type { AppRole, UserId } from "@market-ledger/domain";

export interface UserRepository {
  findRoles(userId: UserId): Promise<AppRole[]>;
  hasRole(userId: UserId, role: AppRole): Promise<boolean>;
}
