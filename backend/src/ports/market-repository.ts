import type {
  Market,
  MarketId,
  MarketUpdate,
  NewMarket,
} from "@market-ledger/domain";

export interface MarketRepository {
  findById(id: MarketId): Promise<Market | null>;
  list(params: { limit: number; offset: number }): Promise<Market[]>;
  create(input: NewMarket): Promise<Market>;
  update(id: MarketId, patch: MarketUpdate): Promise<Market>;
  softDelete(id: MarketId): Promise<void>;
}
