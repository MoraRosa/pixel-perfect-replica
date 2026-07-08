import type {
  MarketId,
  MarketOccurrence,
  NewOccurrence,
  OccurrenceId,
} from "@market-ledger/domain";

export interface OccurrenceRepository {
  findById(id: OccurrenceId): Promise<MarketOccurrence | null>;
  listByMarket(marketId: MarketId): Promise<MarketOccurrence[]>;
  create(input: NewOccurrence): Promise<MarketOccurrence>;
}
