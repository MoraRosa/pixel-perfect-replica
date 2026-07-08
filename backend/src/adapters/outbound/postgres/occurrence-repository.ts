import { asc, eq } from "drizzle-orm";
import {
  MarketOccurrence,
  type MarketId,
  type NewOccurrence,
  type OccurrenceId,
} from "@market-ledger/domain";
import type { OccurrenceRepository } from "../../../ports";
import type { Db } from "./client";
import { marketOccurrences } from "./schema";

export function createOccurrenceRepository(db: Db): OccurrenceRepository {
  return {
    async findById(id: OccurrenceId) {
      const [row] = await db
        .select()
        .from(marketOccurrences)
        .where(eq(marketOccurrences.id, id))
        .limit(1);
      return row ? MarketOccurrence.parse(row) : null;
    },
    async listByMarket(marketId: MarketId) {
      const rows = await db
        .select()
        .from(marketOccurrences)
        .where(eq(marketOccurrences.marketId, marketId))
        .orderBy(asc(marketOccurrences.startDatetime));
      return rows.map((r) => MarketOccurrence.parse(r));
    },
    async create(input: NewOccurrence) {
      const [row] = await db.insert(marketOccurrences).values(input).returning();
      if (!row) throw new Error("Insert failed");
      return MarketOccurrence.parse(row);
    },
  };
}
