import { and, eq } from "drizzle-orm";
import { Market, type MarketId, type MarketUpdate, type NewMarket } from "@market-ledger/domain";
import type { MarketRepository } from "../../../ports";
import type { Db } from "./client";
import { markets } from "./schema";

export function createMarketRepository(db: Db): MarketRepository {
  return {
    async findById(id) {
      const [row] = await db.select().from(markets).where(eq(markets.id, id)).limit(1);
      return row ? Market.parse(row) : null;
    },
    async list({ limit, offset }) {
      const rows = await db
        .select()
        .from(markets)
        .where(eq(markets.isActive, true))
        .limit(limit)
        .offset(offset);
      return rows.map((r) => Market.parse(r));
    },
    async create(input: NewMarket) {
      const [row] = await db.insert(markets).values(input).returning();
      if (!row) throw new Error("Insert failed");
      return Market.parse(row);
    },
    async update(id: MarketId, patch: MarketUpdate) {
      const values: Record<string, unknown> = { updatedAt: new Date() };
      for (const [k, v] of Object.entries(patch)) {
        if (v !== undefined) values[k] = v;
      }
      const [row] = await db
        .update(markets)
        .set(values)
        .where(eq(markets.id, id))
        .returning();
      if (!row) throw new Error(`Market ${id} not found`);
      return Market.parse(row);
    },
    async softDelete(id: MarketId) {
      await db
        .update(markets)
        .set({ isActive: false, updatedAt: new Date() })
        .where(and(eq(markets.id, id), eq(markets.isActive, true)));
    },
  };
}
