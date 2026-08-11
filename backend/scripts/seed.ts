/**
 * Idempotent local seed script. Safe to run against a fresh migration
 * or an existing database: it INSERTs ... ON CONFLICT DO NOTHING for
 * every reference row.
 *
 * Run with: pnpm seed
 */
import postgres from "postgres";
import { loadEnv } from "../src/config/env";

async function main() {
  const env = loadEnv();
  const sql = postgres(env.DATABASE_URL, { max: 1 });

  // Canadian reference markets. Coordinates are approximate public
  // centroids; exact booth locations are not relevant at this stage.
  await sql`
    INSERT INTO markets (
      id, name, city, province_state, country, latitude, longitude,
      timezone, currency, organizer_name, market_type, series_type,
      default_indoor_outdoor, website_url, is_active
    ) VALUES
      (
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'St. Lawrence Farmers Market',
        'Toronto', 'ON', 'CA', 43.6500, -79.3700,
        'America/Toronto', 'CAD', 'St. Lawrence Market Authority',
        'farmers', 'weekly', 'mixed',
        'https://stlawrencemarket.com', true
      ),
      (
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
        'ByWard Market',
        'Ottawa', 'ON', 'CA', 45.4290, -75.6900,
        'America/Toronto', 'CAD', 'ByWard Market District',
        'mixed', 'weekly', 'outdoor',
        'https://byward-market.com', true
      ),
      (
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
        'Granville Island Public Market',
        'Vancouver', 'BC', 'CA', 49.2710, -123.1350,
        'America/Vancouver', 'CAD', 'CMHC Granville Island',
        'mixed', 'weekly', 'indoor',
        'https://granvilleisland.com', true
      ),
      (
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
        'Jean-Talon Market',
        'Montreal', 'QC', 'CA', 45.5360, -73.6140,
        'America/Toronto', 'CAD', 'Marche Jean-Talon',
        'farmers', 'weekly', 'outdoor',
        'https://marchespublics-mtl.com', true
      ),
      (
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
        'Old Strathcona Farmers Market',
        'Edmonton', 'AB', 'CA', 53.5200, -113.5000,
        'America/Edmonton', 'CAD', 'Old Strathcona Market Association',
        'farmers', 'weekly', 'indoor',
        'https://osfm.ca', true
      )
    ON CONFLICT (id) DO NOTHING;
  `;

  // One upcoming occurrence per market with an open reporting window.
  await sql`
    INSERT INTO market_occurrences (
      id, market_id, start_datetime, end_datetime, indoor_outdoor,
      season, weather_exposure, status,
      vendor_reports_open_at, vendor_reports_close_at
    ) VALUES
      (
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        '2026-07-04T14:00:00Z', '2026-07-04T20:00:00Z',
        'mixed', 'summer', 'medium', 'upcoming',
        '2026-07-04T20:00:00Z', '2026-07-11T20:00:00Z'
      ),
      (
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
        '2026-07-05T12:00:00Z', '2026-07-05T18:00:00Z',
        'outdoor', 'summer', 'medium', 'upcoming',
        '2026-07-05T18:00:00Z', '2026-07-12T18:00:00Z'
      ),
      (
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
        '2026-07-04T09:00:00Z', '2026-07-04T17:00:00Z',
        'indoor', 'summer', 'low', 'upcoming',
        '2026-07-04T17:00:00Z', '2026-07-11T17:00:00Z'
      ),
      (
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
        '2026-07-05T08:00:00Z', '2026-07-05T14:00:00Z',
        'outdoor', 'summer', 'medium', 'upcoming',
        '2026-07-05T14:00:00Z', '2026-07-12T14:00:00Z'
      ),
      (
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
        '2026-07-04T10:00:00Z', '2026-07-04T14:00:00Z',
        'indoor', 'summer', 'low', 'upcoming',
        '2026-07-04T14:00:00Z', '2026-07-11T14:00:00Z'
      )
    ON CONFLICT (id) DO NOTHING;
  `;

  // eslint-disable-next-line no-console
  console.log("Seed complete.");
  await sql.end({ timeout: 5 });
}

void main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", err);
  process.exit(1);
});
