# TheMarketReport — V1 Specification

**Status:** Draft v0.2 — living document. We edit this together before we write app code.
**Owner:** Product (you) + Lovable agent
**Codename in repo:** Market-Ledger
**Public brand:** TheMarketReport

> **v0.2 changes:** Replaced Lovable Cloud with a vendor-agnostic stack (Postgres + Fastify on Fly.io + Better Auth + Cloudflare Pages). Added §0 Engineering Principles and §11 Monorepo & Ports-and-Adapters Architecture. Revised §5 (self-hosted Better Auth), §6 (Stripe behind PaymentPort adapter), §7 (Resend behind EmailPort adapter, pg-boss queue).

---

## Table of Contents

1. [Product Principles & Non-Goals](#1-product-principles--non-goals)
2. [User Personas](#2-user-personas)
3. [Data Model](#3-data-model)
4. [Page-by-Page UX Spec](#4-page-by-page-ux-spec)
5. [Auth, Roles & Security Model](#5-auth-roles--security-model)
6. [Pricing & Monetization](#6-pricing--monetization)
7. [Notification Pipeline](#7-notification-pipeline)
8. [Phased Roadmap](#8-phased-roadmap)
9. [Salvage vs Rebuild — Prototype Audit](#9-salvage-vs-rebuild--prototype-audit)
10. [Open Questions](#10-open-questions)

---

## 1. Product Principles & Non-Goals

### Principles

1. **Trust through structure, not moderation.** Every submission uses fixed enum choices, not free-form stars. This makes reports comparable and hard to game.
2. **Immutability.** A Vendor Report cannot be edited or deleted after submission. This is a feature, not a limitation.
3. **Time-awareness first.** Markets are recurring; the product treats every date instance ("occurrence") as a first-class object.
4. **Reporting windows.** Reports can only be submitted during a defined window after an occurrence ends (default 14 days). No drive-by rage posts weeks later.
5. **Vocabulary discipline.** We say *Vendor Report*, never *review*. We say *market* and *occurrence*, never *event*.
6. **Newspaper aesthetic.** Serif headlines, information density, subtle tone. Not gamified, not "social".
7. **Vendor-first, organizer-second.** Vendors are the primary user; organizers are a monetization surface in Phase 2.
8. **Canada-first, US-ready.** Ship for Canada. Do not bake Canadian assumptions into the schema.

### Non-Goals (V1)

- Not a marketplace. We do not process vendor sales or bookings.
- Not a booking platform. We do not sell booth space.
- Not a review site in the Yelp sense. No star ratings, no comments on other people's reports.
- No social graph. No following other vendors, no likes, no messaging.
- No gamification (badges beyond "Trusted Reporter" are out of scope).
- No public commenting on reports. Reports stand as-submitted.

---

## 2. User Personas

### Persona A — "Working Vendor" (primary)

- Sells at 5–40 markets per year (farmers, craft, artisan, food).
- Uses a phone for everything, laptop rarely.
- Pain: has to guess whether a new market is worth the booth fee + travel + setup time.
- Wants: signal from other vendors who have actually worked that market.
- Willingness to pay: yes, if it prevents one bad market or unlocks a grant.
- Success = "I stopped doing three markets that were wasting my Saturdays."

### Persona B — "Grant Applicant Vendor" (subset of A)

- Same as A, plus actively applying for arts / farm / small business grants.
- Needs written evidence of market activity, attendance history, sales trends.
- Willingness to pay: high, but tied to grant deadlines (spiky).
- Success = "I got the grant, and the reporting was already done."

### Persona C — "Market Organizer" (Phase 2)

- Runs 1–10 markets (or one market with many occurrences).
- Cares about their reputation on the platform.
- Wants to claim their listing, respond to signals, publish booth fees and application info.
- Willingness to pay: yes, on a per-market monthly subscription, if it fills booths.
- Success = "My market is fully booked and vendors trust the numbers."

### Persona D — "Curious Public" (unpaid, no account)

- New vendors researching whether to try selling at markets.
- Local shoppers wondering which markets are worth visiting.
- Municipal / tourism staff.
- Value delivered: public discovery + aggregated signals.
- Business value: SEO + funnel into Persona A.

### Persona E — "Admin" (us)

- Approves new markets, handles disputes, seeds data.
- Needs: bulk operations, moderation queue, CSV in/out.

---

## 3. Data Model

Ported from the prototype's Drizzle schema with additions marked **NEW**. Target: Postgres via Lovable Cloud, with enums, RLS, and per-table GRANTs.

### 3.1 Enums (unchanged from prototype unless noted)

- `market_type`: farmers, craft, trade, wholesale, mixed, other
- `series_type`: one_off, weekly, monthly, seasonal, annual
- `indoor_outdoor`: indoor, outdoor, mixed
- `weather_exposure`: low, medium, high
- `occurrence_status`: upcoming, active, completed, cancelled **NEW: cancelled**
- `foot_traffic`: dead, low, decent, busy, exceptional
- `sales_outcome`: very_poor, poor, average, good, excellent
- `organizer_quality`: unprepared, somewhat_prepared, professional, exceptionally_organized
- `advertising`: none, minimal, adequate, strong
- `weather_impact`: none, somewhat_impacted, severely_impacted
- `vendor_category`: food, produce, baked_goods, craft, artisan, clothing, jewelry, health_beauty, home_garden, services, other
- `app_role` **NEW**: vendor, organizer, admin
- `subscription_status` **NEW**: none, trialing, promo, active, past_due, cancelled

### 3.2 Core Tables

**`markets`** (kept + additions)
- `id` UUID PK
- `name`, `city`, `region` (renamed from `provinceState` — country-agnostic), `country` (default 'CA')
- `latitude`, `longitude` **NEW** (nullable while backfilling)
- `timezone` **NEW** IANA string, e.g. `America/Toronto`
- `currency` **NEW** ISO 4217, default 'CAD'
- `organizer_name`, `organizer_contact`
- `market_type`, `series_type`, `default_indoor_outdoor`
- `website_url`, `social_urls` (jsonb) **NEW**
- `cover_image_url` **NEW** (Lovable Storage)
- `claimed_by_user_id` **NEW** (nullable FK → users; Phase 2)
- `is_active`, `created_at`, `updated_at`

**`market_occurrences`** (unchanged)
- All fields as prototype.
- `cancelled_at`, `cancellation_reason` **NEW**.

**`vendor_reports`** (kept + additions)
- All fields as prototype.
- `photos` (jsonb array of storage URLs, max 3) **NEW**.
- `submitted_from_ip_hash` **NEW** (abuse detection, never displayed).
- `moderation_state` **NEW** enum: visible, flagged, hidden.

### 3.3 New Tables

**`user_profiles`** — one row per auth user, non-secret display info
- `user_id` PK/FK → auth.users
- `display_name`, `avatar_url`, `home_region`, `default_vendor_category`
- `trusted_reporter` bool (auto-flipped after N accepted reports)

**`user_roles`** — separate table per Lovable rules (no roles on profile)
- `user_id` FK, `role` app_role, unique(user_id, role)

**`market_follows`** — vendors following markets for alerts
- `user_id`, `market_id`, `created_at`
- Free tier: max 3 follows enforced at RPC layer.

**`notification_preferences`** — kept from prototype.

**`subscriptions`** — Stripe mirror
- `user_id`, `stripe_customer_id`, `stripe_subscription_id`
- `plan` enum: monthly, annual, season_pass
- `status` subscription_status
- `trial_ends_at`, `promo_ends_at`, `current_period_end`

**`grant_packs`** — generated PDF exports for audit trail
- `user_id`, `generated_at`, `date_range`, `storage_url`, `report_count`

**`market_claims`** (Phase 2) — organizer claim requests
- `market_id`, `user_id`, `evidence_url`, `status` (pending/approved/rejected), `reviewed_by`, `reviewed_at`

**`audit_log`** — admin-visible history for sensitive actions.

### 3.4 What the schema does NOT have (deliberate)

- No `reviews` table (never).
- No `comments` on reports.
- No `likes` / `reactions`.
- No direct-message table.
- No role column on `user_profiles` (security anti-pattern).

---

## 4. Page-by-Page UX Spec

Free vs Pro is annotated per page. "Public" = no account required.

### 4.1 `/` — Home (Public)

- Time-aware hero: "This weekend near [region]".
- Grouped upcoming occurrences: This Weekend / Next Weekend / This Month.
- Compact signal snapshot per market (foot traffic + sales outcome as small bars).
- CTA: "See all markets" + "Report on a market you attended".
- SEO-critical: real content, semantic H1, JSON-LD `Event` schema per occurrence.

### 4.2 `/markets` — Browse & Search (Public)

- Map + list split view.
- Filters: region, market type, indoor/outdoor, has-upcoming, radius (Pro).
- Free: basic filters, 30-day forward window.
- Pro: radius search, saved searches, "notify me if a new market appears here".

### 4.3 `/markets/:slug` — Market Detail (Public)

- Header: name, cover image, city/region, organizer, next occurrence.
- Tabs: Overview / Occurrences / Signals / Reports.
- Signals tab: aggregated enum distributions + trend charts.
  - Free: last 90 days.
  - Pro: full history + weighted-by-category view.
- Reports tab: paginated list of individual reports (structured only, no names shown by default).
- Sticky CTA: "Report on this market" (auth-gated, window-gated).

### 4.4 `/markets/:slug/report` — Submit Vendor Report (Auth required)

- Multi-step form (currently one 595-line page — will split into 4 steps).
  1. Which occurrence + your vendor category
  2. Signals (5 enum questions, radio grids)
  3. Attendance again? + optional photos (Pro can attach 3, Free 0)
  4. Free-text notes (max 2000 chars) + confirm-immutable checkbox
- Rate limit: 1 report per (user, occurrence).
- Window enforcement: server-side check on submit.

### 4.5 `/compare` (Free 2 markets, Pro up to 6)

- Side-by-side signal comparison, export to CSV/PDF (Pro).

### 4.6 `/dashboard` — Vendor Home (Auth)

- Followed markets, upcoming reporting windows, my report history.
- Notification prefs.
- Subscription status + upgrade CTA.
- "Generate Grant Pack" button (Pro).

### 4.7 `/grant-pack` — Grant Application Pack (Pro)

- Pick date range + which markets to include.
- Generate PDF: cover page + vendor profile + attendance table + signal summary + individual reports appendix.
- Save to `grant_packs` table for re-download.

### 4.8 `/should-i-do-this-market` — Recommendation Tool (Pro)

- Input: market + your vendor category.
- Output: 0–100 score, weighted by category-specific reports, with explanation:
  - "Foot traffic peers report is BUSY (weight 40%)"
  - "Sales outcome for food vendors averages GOOD (weight 30%)"
  - "Organizer quality PROFESSIONAL (weight 15%)"
  - "3 vendors in your category say they'd attend again (weight 15%)"
- Cache result per market+category+week.

### 4.9 `/archive` — Historical Search (Public)

- Search past occurrences, filter by outcome signals.

### 4.10 `/about` — Landing (Public)

- Investor-friendly explainer, demo credentials, roadmap teaser.

### 4.11 `/auth/*` — Login, Register, Forgot Password (Public → Auth)

- Managed by Supabase auth. Email + password, email verification required.

### 4.12 `/organizer/*` (Phase 2) — Claim, Manage

- Claim flow with evidence upload.
- Dashboard: my markets, upcoming occurrences, incoming signals, respond publicly.

### 4.13 `/admin` (Admin only)

- Split the current 1,251-line page into:
  - `/admin/markets` — CRUD + inline edit
  - `/admin/occurrences` — bulk generator (weekly/biweekly/monthly)
  - `/admin/moderation` — flagged reports queue
  - `/admin/claims` — organizer claim review
  - `/admin/users` — role management

---

## 5. Auth, Roles & Security Model

- **Auth provider:** Supabase Auth (via Lovable Cloud). Email/password + verify.
- **Roles:** stored in `user_roles` table, checked via `has_role(user_id, role)` security-definer function.
  - `vendor` — default on signup
  - `organizer` — granted after approved claim
  - `admin` — assigned manually
- **RLS everywhere:**
  - `markets`: public SELECT of active rows; INSERT/UPDATE by admin or claiming organizer.
  - `vendor_reports`: public SELECT of `visible` rows; INSERT by authenticated user during window; no UPDATE / DELETE for anyone (immutability).
  - `user_profiles`: SELECT public; UPDATE by self.
  - `subscriptions`: SELECT by self; write only by webhook (service role).
  - `notification_preferences`: SELECT/UPDATE by self.
- **Webhook endpoints** under `/api/public/*` with HMAC verification (Stripe, email provider).
- **Rate limits:** report submissions, grant pack generations, search queries — via a `rate_limits` table + RPC.

---

## 6. Pricing & Monetization

### 6.1 Tiers

**Public (no account)**
- Browse markets, view aggregated signals (last 90 days), view occurrences.
- No submissions, no follows.

**Free (email-verified account)**
- Everything public, plus:
- Submit vendor reports (contribution is a feature, not a cost).
- Follow up to 3 markets, in-app alerts only.
- Compare up to 2 markets.
- CSV export of your own reports.
- **30-day free trial of Pro on signup.**

**Pro — 3 price paths, user picks**
- **Introductory: $0.99 CAD/mo for first 3 months, then $4.99/mo** (default)
- **Annual: $39 CAD/yr** (33% off effective)
- **Season Pass: $19 CAD** (April 1 – October 31, unlocks Pro for that season)

Pro unlocks:
- Unlimited follows + email alerts (new report, window opens, cancellation).
- Full signal history + category-weighted view.
- Compare up to 6 markets.
- Radius scanner + saved searches + weekly digest.
- Photos on reports (up to 3).
- Grant Application Pack (PDF).
- "Should I do this market?" recommendation tool.
- CSV/PDF export on any market page.
- Trusted Reporter badge eligibility.
- Early access to newly listed markets (24h before public).

**Organizer (Phase 2)** — per claimed market
- **$29 CAD/mo per market** or **$249/yr per market**.
- Claim + verify, publish booth fees / application info, respond publicly to signals, upload photos, occurrence-level analytics, "Official" badge.

### 6.2 Why these prices work

| Path | Stripe fee | Net per user | Break-even at $500/mo hosting |
|---|---|---|---|
| $0.99 promo | ~$0.33 | $0.66 | 758 users (promo phase only) |
| $4.99/mo | ~$0.44 | $4.55 | 110 users |
| $39/yr | ~$1.43 | $37.57 | 14 users |
| $19 Season Pass | ~$0.85 | $18.15 | 28 users |
| $29/mo organizer | ~$1.14 | $27.86 | 18 markets |

At break-even we're only sustaining infrastructure. Real business at 300+ Pro + 30+ organizer markets ~ $2K CAD/mo net.

### 6.3 Payment stack

- **Lovable Payments (built-in Stripe).** No BYOK Stripe.
- Stripe subscriptions with trial + coupon (`INTRO3MO` for the $0.99 phase).
- Webhook mirrors state into `subscriptions` table.

---

## 7. Notification Pipeline

- **Provider:** Lovable Email (or Resend as fallback).
- **Triggers:**
  - Occurrence reporting window opens (T-0)
  - Followed market has new report (throttled: max 1 email/day/user)
  - Weekly digest (Sundays) — Pro only
  - Trial ending in 3 days
  - Subscription payment failed
- **Sender:** cron via `pg_cron` calling `/api/public/cron/*` with HMAC secret.
- **Preferences:** respected per user; unsubscribe link in every email.
- **Logs:** `email_log` table with delivery status from webhook.

---

## 8. Phased Roadmap

### Phase 0 — Foundation (this project, immediately after spec approval)
- Enable Lovable Cloud + Supabase Auth.
- SQL migrations: enums, tables, RLS, GRANTs, `has_role()`.
- Scaffold TanStack routes shell + design system (serif/sans/mono, B&W palette).
- Basic layout + nav + auth pages.
- **Exit criteria:** clean signup/login, empty pages render, DB seeded with 5 test markets.

### Phase 1 — Vendor V1 (Canada, Pro tier live)
- All pages in section 4.1–4.11 shipped.
- Real lat/lng + map (Mapbox or MapLibre with OSM).
- Photos on reports (Storage bucket + moderation state).
- Notification pipeline live (windows + digest).
- Stripe wired: trial → promo → active flow.
- Grant Pack PDF (weasyprint via server function OR client-side jsPDF).
- "Should I do this market?" scorer.
- Admin split into sub-pages.
- **Exit criteria:** 10 real vendors + 25 real markets + 1 paying subscriber.

### Phase 2 — Organizers
- Claim flow + verification.
- Organizer dashboard + subscription.
- Booth fees / application data schema.
- Public "responded" indicator on markets.
- **Exit criteria:** 5 claimed markets, 3 paying organizers.

### Phase 3 — US Expansion + Growth
- US states, USD default, timezone handling per market.
- Referral loop (1 free month for referrer + referee).
- SEO landing pages per city ("Best farmers markets in Portland").
- **Exit criteria:** 50 US markets seeded, first US Pro user.

### Phase 4 — Data Product
- Read-only API for organizers to embed their upcoming-occurrence widget.
- Aggregated regional reports (potential B2B / municipal offering).
- Grant / municipal partnerships.

---

## 9. Salvage vs Rebuild — Prototype Audit

Concrete file-by-file plan for the migration from the uploaded `Market-Ledger.zip` prototype into this TanStack Start project.

| Prototype file | Action | Notes |
|---|---|---|
| `shared/schema.ts` | **Salvage as reference** | Rewrite as SQL migrations. Add geo, currency, timezone, subscriptions. |
| `shared/models/auth.ts` | **Discard** | Replaced by Supabase Auth + `user_profiles` + `user_roles`. |
| `server/routes.ts` (526 lines) | **Rebuild** as `createServerFn` per resource | Logic ports directly: window checks, aggregation, CSV. |
| `server/storage.ts` (370 lines) | **Discard** | Drizzle-specific; queries move into server functions using Supabase client. |
| `server/auth.ts` | **Discard** | Sessions incompatible with edge runtime. |
| `server/seed.ts` | **Salvage as SQL seed migration** | Convert to a `_seed.sql` file. |
| `server/index.ts`, `server/vite.ts`, `server/static.ts`, `script/build.ts` | **Discard** | TanStack Start handles all of this. |
| `client/src/App.tsx` (Wouter routes) | **Discard** | Replaced by TanStack file routes. |
| `client/src/components/layout.tsx` | **Refactor + port** | Becomes root layout. |
| `client/src/components/theme-provider.tsx` + `theme-toggle.tsx` | **Salvage** | Dark mode requirement. |
| `client/src/pages/home.tsx` (256 lines) | **Port** as `/routes/index.tsx` | Add SEO + JSON-LD. |
| `client/src/pages/market.tsx` (522 lines) | **Split** into route + Signals/Reports subcomponents | Add Pro-gated full history. |
| `client/src/pages/archive.tsx` (248 lines) | **Port** as `/routes/archive.tsx` | |
| `client/src/pages/submit.tsx` (595 lines) | **Refactor** into 4-step wizard | Add photo upload for Pro. |
| `client/src/pages/dashboard.tsx` (388 lines) | **Refactor + port** | Add subscription section + Grant Pack CTA. |
| `client/src/pages/compare.tsx` (384 lines) | **Port** | Bump limit to 6 for Pro. |
| `client/src/pages/map-view.tsx` (166 lines) | **Rebuild** with real lat/lng + Mapbox/MapLibre | Province-bucket map is a placeholder. |
| `client/src/pages/about.tsx` (331 lines) | **Port + refresh copy** | |
| `client/src/pages/admin.tsx` (1,251 lines) | **Split** into 5 sub-routes | Biggest refactor. |
| `client/src/pages/login.tsx` + `register.tsx` | **Rebuild** on Supabase Auth | |
| `client/src/hooks/use-auth.ts` | **Discard** | Replaced by Supabase hook. |
| `client/src/lib/queryClient.ts` | **Merged** into TanStack router context | |
| `client/src/components/ui/*` (shadcn) | **Already in this repo** | Compare and keep newer versions. |
| `client/src/index.css` | **Port design tokens** into `src/styles.css` | Serif/sans/mono, B&W oklch palette. |
| `attached_assets/` | **Review** for cover images / logos worth keeping | |
| Any `.replit`, `replit.nix`, `replit.md`, `.upm/`, Replit banner scripts in `index.html` | **Discard on sight** | See 9.1. |

**Net effect:** ~40% of prototype code lives on in some form; 60% is either framework-specific plumbing or scales into new architecture.

### 9.1 Replit Purge Rule (mandatory)

The uploaded prototype was built on Replit. **Zero Replit references may cross into this project.** Applies to every port operation.

Purge on the way in:

- **Files:** `.replit`, `replit.nix`, `replit.md`, `.upm/`, `.config/`, `.breakpoints`, Replit-specific screenshots in `attached_assets/`.
- **Package deps:** `@replit/vite-plugin-*`, `@replit/database`, `@replit/object-storage`, any package scoped `@replit/*`. Remove from `package.json`, do not carry over.
- **HTML:** the Replit dev banner script tag in `index.html` (`https://replit.com/public/js/replit-dev-banner.js`) and any Replit meta tags.
- **Env vars:** `REPL_ID`, `REPL_SLUG`, `REPL_OWNER`, `REPLIT_DB_URL`, `REPLIT_DOMAINS`, references to `process.env.REPL_*`.
- **Config:** any `vite.config.ts` plugin block referencing Replit; Replit-specific paths in `tsconfig.json`.
- **Comments and copy:** grep for `replit` (case-insensitive) in every ported file. Rename, rewrite, or delete.
- **Git history / commit messages:** not a concern (fresh repo).

Enforcement:

- Add `scripts/check-no-replit.sh` to the CI pipeline (§13.7). Greps the whole repo for `replit` (case-insensitive) with an allow-list of exactly zero files. Any hit fails the build.
- The port checklist for each salvaged file includes "grep -i replit" as the final step before commit.



---

## 10. Open Questions

Please answer these inline (add "→ ANSWER:" under each) before we start Phase 0.

1. **Brand name confirmation.** "TheMarketReport" everywhere, one word, capital T-M-R? Or "The Market Report" (three words)? Domain to publish under?
2. **Region terminology.** OK to rename `provinceState` → `region` in the DB (breaks nothing, cleaner for US)?
3. **Map provider.** Mapbox (paid, ~$0.50/1k map loads after 50k free) or MapLibre + OpenStreetMap tiles (free, less polished)? V1 recommendation: MapLibre.
4. **PDF generation for Grant Pack.** Server-side (weasyprint via a Python microservice — complicates our edge deployment) or client-side (jsPDF/react-pdf — simpler, less polished)? V1 recommendation: client-side, upgrade later.
5. **Photo moderation.** Auto-approve or admin-approve-first? V1 recommendation: auto-approve, with easy "hide" from admin.
6. **Trusted Reporter threshold.** How many accepted reports before badge? V1 recommendation: 5.
7. **Season Pass season length.** April 1 – October 31 (Canadian outdoor market season)? Different for indoor-heavy regions?
8. **Free-tier follow cap.** 3 markets — right number, or 1, or 5?
9. **Introductory pricing legal.** Are we OK with auto-renew from $0.99 → $4.99 (with the required Canadian consumer-protection notice + reminder email)?
10. **Data sourcing for Canadian markets seed.** Do you have a list, or do we scrape/seed manually? Impacts Phase 1 timeline.
11. **Contact / support email domain.** Do you own a domain yet?
12. **Legal.** Terms of Service, Privacy Policy — draft ourselves, use a generator, or hire? Required before payments go live.

---

---

## 0. Engineering Principles (project law)

Non-negotiable. Every PR is judged against these. Adapted from the user's own architecture rules.

### 0.1 Vendor Independence — Ports & Adapters (Hexagonal)

- Business logic depends ONLY on **ports** (TypeScript interfaces).
- Vendor SDKs (`stripe`, `resend`, `@aws-sdk/client-s3`, `better-auth`, `pg`) are imported ONLY inside **adapters**.
- Composition root (`backend/src/server.ts`) is the ONLY file that wires adapters to ports.
- Swapping a vendor = writing a new adapter + one line change in the composition root. Zero touches to features.
- **User-facing copy never names a vendor.** "Payment method" not "Stripe". "Email" not "Resend". Legal ToS links + non-removable vendor iframes are the only exceptions.

### 0.2 Modularity & Deletability

- Each backend feature lives in `backend/src/features/<name>/` with its own routes, service, repository, tests, schema.
- **The delete test:** `rm -rf backend/src/features/grant-packs && pnpm build` → still passes. Enforced by a lint rule `no-cross-feature-imports`.
- Shared infrastructure (auth middleware, tenant resolution, logger, error handler) lives in `backend/src/shared/`. Nothing else is shared code.
- Frontend features mirror the same structure under `apps/web/src/features/<name>/`.

### 0.3 No Redundancy

- Any function used by 2+ files must be extracted to a shared module. Zero copy-paste.
- Every utility exists in exactly one place. Others import from it.

### 0.4 Scalability

- Written for a team of 10, not a solo dev.
- Assume 10x codebase growth in 12 months. Abstractions now prevent rewrites later.
- Every file ≤ 200 lines. Larger = split.

### 0.5 Portability Test

Two commands, always passing:

```bash
# 1. Move DB: dump from provider A, restore to provider B. Change DATABASE_URL. App works.
pg_dump $OLD_URL | psql $NEW_URL

# 2. Move backend host: build container, deploy anywhere with Node 22 + Postgres access. App works.
docker build -t tmr-backend backend/ && fly deploy   # or railway up, or docker run
```

If either breaks, we've violated a principle.

---

## 11. Monorepo & Ports-and-Adapters Architecture

### 11.1 Stack (revised)

| Layer | Choice | Rationale |
|---|---|---|
| **DB** | Postgres (Neon dev, self-hosted Postgres on Fly for prod option) | Universal wire protocol. No vendor extensions. |
| **DB access** | Drizzle ORM + plain SQL migrations | Drizzle is thin, portable; migrations are `.sql` files. |
| **Backend** | Fastify (Node 22, TypeScript) on Fly.io | Faster + more modular than Express. Fly = long-lived processes for queues/cron. |
| **Web app** | TanStack Start on Cloudflare Pages | SSR + edge. `apps/web/`. |
| **Admin app** | TanStack Start on Cloudflare Pages | Separate app, shares `packages/ui` + `packages/api-client`. `apps/admin/`. |
| **Mobile (Phase 3+)** | Expo / React Native | Shares `packages/api-client` + `packages/domain`. |
| **Auth** | Better Auth (self-hostable, TypeScript) behind `AuthPort` | Zero vendor lock-in. Email/password + Google + Apple + sessions + password reset built-in. |
| **Email** | Resend (default adapter) behind `EmailPort`. Postmark + SES + SMTP adapters standby. | React Email templates are provider-agnostic. |
| **Payments** | Stripe (default adapter) behind `PaymentPort`. Paddle adapter possible later. | Only real choice for CA+US SaaS. |
| **Storage** | S3 API via `@aws-sdk/client-s3` behind `StoragePort`. Default adapter targets Cloudflare R2. | S3 API works with R2, B2, MinIO, Wasabi, AWS. |
| **Queue/Cron** | `pg-boss` (Postgres-native jobs) | No Redis. Moves with the DB. |
| **Logs/Metrics** | Pino → stdout → Fly logs → Better Stack (optional adapter) | Structured logs are portable. |

### 11.2 Monorepo layout

pnpm workspaces + Turborepo.

```
themarketreport/
├── apps/
│   ├── web/                          # TanStack Start (public + vendor app)
│   ├── admin/                        # TanStack Start (internal admin console)
│   └── mobile/                       # Expo (Phase 3+, empty for now)
│
├── packages/
│   ├── api-client/                   # Typed HTTP client. ZERO vendor imports.
│   ├── domain/                       # Zod schemas + TS types (Report, Market, Occurrence, User)
│   ├── ui/                           # Shadcn primitives + brand components
│   ├── email-templates/              # React Email components (framework-agnostic)
│   └── config/                       # Shared tsconfig, eslint, tailwind, prettier presets
│
├── backend/
│   ├── src/
│   │   ├── ports/                    # Interfaces ONLY. No implementations.
│   │   │   ├── AuthPort.ts
│   │   │   ├── EmailPort.ts
│   │   │   ├── PaymentPort.ts
│   │   │   ├── StoragePort.ts
│   │   │   ├── QueuePort.ts
│   │   │   └── DbPort.ts
│   │   ├── adapters/                 # Vendor SDK imports live ONLY here.
│   │   │   ├── auth/betterAuth/
│   │   │   ├── email/resend/         email/postmark/  email/ses/  email/smtp/
│   │   │   ├── payments/stripe/
│   │   │   ├── storage/s3/
│   │   │   ├── queue/pgBoss/
│   │   │   └── db/postgres/          # Drizzle client + repos
│   │   ├── features/                 # ← deletable slices
│   │   │   ├── markets/              # routes.ts, service.ts, repo.ts, schema.ts, *.test.ts
│   │   │   ├── occurrences/
│   │   │   ├── reports/
│   │   │   ├── subscriptions/
│   │   │   ├── grant-packs/
│   │   │   ├── notifications/
│   │   │   └── admin/
│   │   ├── shared/                   # auth middleware, error handler, logger, tenant ctx
│   │   └── server.ts                 # COMPOSITION ROOT: wires ports → adapters
│   ├── migrations/                   # plain .sql, checked in, ordered
│   ├── drizzle.config.ts
│   ├── fly.toml
│   └── Dockerfile
│
├── infra/
│   ├── docker-compose.yml            # local Postgres + Mailhog for dev
│   └── github-actions/               # CI: lint, typecheck, test, migrate-check, deploy
│
├── docs/
│   ├── vision.md                     # this file
│   ├── architecture.md               # ports & adapters diagrams
│   └── runbook.md                    # ops: migrate, rollback, rotate keys
│
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

### 11.3 Port contract example

```ts
// backend/src/ports/EmailPort.ts
export interface EmailAddress { email: string; name?: string }

export interface SendEmailInput {
  to: EmailAddress | EmailAddress[];
  templateId: string;                // e.g. 'report-window-opens'
  data: Record<string, unknown>;
  idempotencyKey: string;
  replyTo?: EmailAddress;
}

export interface EmailPort {
  send(input: SendEmailInput): Promise<{ providerMessageId: string }>;
  sendBatch(inputs: SendEmailInput[]): Promise<{ providerMessageId: string }[]>;
}
```

```ts
// backend/src/adapters/email/resend/ResendEmailAdapter.ts
import { Resend } from 'resend';                 // ← the ONLY file importing 'resend'
import type { EmailPort, SendEmailInput } from '@/ports/EmailPort';
import { renderTemplate } from '@packages/email-templates';

export class ResendEmailAdapter implements EmailPort { /* ... */ }
```

```ts
// backend/src/server.ts (composition root — the ONLY wiring file)
const email: EmailPort = process.env.EMAIL_PROVIDER === 'postmark'
  ? new PostmarkEmailAdapter(env.POSTMARK_KEY)
  : new ResendEmailAdapter(env.RESEND_KEY);

const payments: PaymentPort = new StripePaymentAdapter(env.STRIPE_KEY);
const auth: AuthPort = new BetterAuthAdapter({ db, secret: env.AUTH_SECRET });
// ...
const app = buildApp({ email, payments, auth, /* ... */ });
```

Features receive ports via DI:

```ts
// backend/src/features/reports/service.ts
export class ReportsService {
  constructor(
    private readonly repo: ReportsRepo,
    private readonly email: EmailPort,      // ← port, not adapter
    private readonly queue: QueuePort,
  ) {}
  // ... business logic. Zero vendor imports.
}
```

### 11.4 Enforcement

- **ESLint `no-restricted-imports`:** features cannot import from `adapters/*` or vendor packages (`stripe`, `resend`, etc.). Only `ports/*` and `shared/*` allowed.
- **ESLint `boundaries` plugin:** features cannot import from other features.
- **CI check:** `pnpm test:delete-feature grant-packs` — script that copies the repo to tmp, deletes the feature dir, runs typecheck + build. Must pass.
- **Copy audit:** grep CI job fails the build if user-facing files (`.tsx`, `email-templates/`) contain "Stripe", "Resend", "Supabase", "Better Auth", etc. outside allowlisted legal-copy files.

### 11.5 Auth via Better Auth

- `BetterAuthAdapter` implements our `AuthPort` (`signUp`, `signIn`, `signOut`, `getSession`, `sendPasswordReset`, `verifyEmail`, `oauth`).
- Session tokens: JWT access (15min) + opaque refresh token in Postgres. `sessions` table is ours; we own the schema.
- OAuth: Google + Apple. Config lives in env vars, adapter registers them with Better Auth.
- `apps/web` and `apps/admin` talk to `/api/auth/*` on the backend via `@packages/api-client`. No Better Auth code in the frontend — only its cookie/token contract.
- If we ever leave Better Auth: write a new `AuthPort` adapter (e.g. Lucia, custom). Frontend + features untouched.

### 11.6 Email pipeline (revised §7)

- Cron job (`pg-boss` scheduled) checks for occurrences that ended and enqueues `report-window-opens` emails per followed user.
- Worker consumes queue, calls `emailPort.send()`.
- `EmailPort` default adapter = Resend. Idempotency key prevents dupes on retry.
- Templates in `packages/email-templates/` — React Email → HTML string. Provider-agnostic.
- Bounce/complaint webhook → `POST /api/public/email/webhook` → verifies signature → writes to `suppressed_emails` table (ours).
- Unsubscribe: `/unsubscribe?token=…` → hits backend → updates `notification_preferences`.

### 11.7 Payments pipeline (revised §6)

- `PaymentPort` methods: `createCheckoutSession`, `createPortalSession`, `cancelSubscription`, `getSubscription`, `handleWebhookEvent(rawBody, signature)`.
- `StripePaymentAdapter` translates Stripe webhook events → domain events (`SubscriptionActivated`, `SubscriptionCancelled`, `PaymentFailed`, `TrialEnding`).
- `subscriptions` table is ours (mirror of Stripe state). Features read from our table, never from Stripe API in hot paths.
- Frontend uses hosted Checkout (redirect) — no Stripe Elements to avoid PCI scope creep. UI copy: "Payment", never "Stripe".

### 11.8 Deployment topology

```
                        Cloudflare Pages (edge)
                        ┌─────────────────────┐
   users ─── HTTPS ──►  │  apps/web (SSR)     │──┐
                        │  apps/admin (SSR)   │  │
                        └─────────────────────┘  │  fetch /api/*
                                                 ▼
                                    ┌────────────────────────┐
                                    │  Fastify on Fly.io     │
                                    │  backend/  (Node 22)   │
                                    │  pg-boss worker + web  │
                                    └───────────┬────────────┘
                                                │
                        ┌───────────────────────┼───────────────────────┐
                        ▼                       ▼                       ▼
                  Postgres (Neon)         R2 (S3 API)              Resend / Stripe
                  own schema           storage adapter          via ports+adapters
```

Everything above the dashed line (adapters) is swappable. Anything below is a standard interface (S3, SMTP, Postgres wire protocol, HTTPS).

---

## 12. Revised Roadmap (supersedes §8 Phase 0)

**Phase 0a — Monorepo scaffold** (this project, next 1-2 sessions)
1. Convert current TanStack app into `apps/web/`.
2. Create `pnpm-workspace.yaml`, `turbo.json`, root `package.json`.
3. Scaffold `packages/{api-client,domain,ui,email-templates,config}` (empty but wired).
4. Scaffold `backend/` skeleton: Fastify server, health route, port interfaces, empty adapters, one feature (`markets`) as reference pattern.
5. `docker-compose.yml` for local Postgres.
6. First SQL migration: `users`, `sessions`, `user_profiles`, `user_roles`, `markets`, `market_occurrences`.
7. Better Auth adapter + email/password sign-up working end-to-end (`apps/web` → `@packages/api-client` → backend `/api/auth/*` → Better Auth → Postgres).
8. CI: lint + typecheck + test + delete-feature test.
- **Exit criteria:** `pnpm dev` runs web + admin + backend + Postgres locally. Signup + login work. A test market renders on `/markets/:slug`.

**Phase 0b — Ports coverage**
- Email adapter (Resend) + one test email flow (welcome email on signup).
- Storage adapter (R2) + presigned upload URL endpoint.
- Payment adapter (Stripe) + Checkout redirect + webhook receiver + subscriptions table.
- Queue adapter (pg-boss) + one scheduled job (cleanup expired sessions).

**Phase 1+** — as in §8, now built on the vendor-agnostic base.

---

---

## 13. Non-Negotiable Cross-Cutting Standards

These apply to every file, every PR, every feature. CI enforces them where possible; code review enforces the rest.

### 13.1 Accessibility (WCAG 2.1 AA baseline, AAA target)

- **AA is the minimum floor.** AAA (7:1 contrast normal text, 4.5:1 large text) is the aspiration and the default for new work.
- Semantic HTML first: `<button>`, `<nav>`, `<main>`, `<header>`, `<section>`, `<table>`. No `<div onClick>`.
- Every page: exactly one `<main>`, logical `h1 -> h2 -> h3` (no skipped levels), skip-to-content link as the first focusable element, landmark roles present.
- Every interactive element: keyboard-accessible (Tab / Enter / Escape / Arrow keys), visible focus ring (minimum 2px, 3:1 contrast), touch target min 44x44 with 8px spacing.
- Every image: meaningful `alt`, or `alt=""` + `aria-hidden="true"` if decorative. Photo upload forms REQUIRE alt text (or an explicit "decorative" checkbox).
- Every form input: associated `<label>` or `aria-label`. Errors programmatically linked via `aria-describedby` and announced via `aria-live`.
- **Never color-only signals.** Error/success/status = color + icon + text.
- **Reduced motion:** root layout injects a global rule honoring `prefers-reduced-motion` — animations and parallax off, no auto-playing carousels.
- **Flash rule:** nothing flashes more than 3x/second.
- shadcn/Radix primitives preferred over hand-rolled widgets — they get ARIA right by default.
- CI: `axe-core` runs against every route in a headless browser as part of `pnpm test`. Any AA violation fails the build.

### 13.2 Input Validation & Sanitization (defense in depth)

- **Every backend route validates its input with Zod** at the boundary. No exceptions. Bodies, queries, params, headers.
- **Every user-generated string that will be rendered as HTML** (report notes, market descriptions, profile bios) is sanitized on write with `sanitize-html` (server-side), using a strict allow-list. Never with regex. Never with client-only sanitization.
- **Fastify `bodyLimit`** set per-route: default 100kb, uploads route dedicated.
- **`@fastify/helmet`** with a strict Content-Security-Policy: `default-src 'self'`, no `unsafe-inline` in production. Split policy: strict for `/api/*`, relaxed only where documented (map tiles, image CDN).
- **CSRF:** SameSite=Lax cookies + origin check on state-changing routes (Better Auth handles the session side; we add the origin check middleware).
- **Rate limits** on: auth endpoints (5/min/IP), report submission (10/day/user), grant-pack generation (5/day/user), search (60/min/IP). Backed by `@fastify/rate-limit` with pg-boss/Postgres store (portable, not Redis).
- **No `dangerouslySetInnerHTML`** with user data anywhere. If we ever need it, DOMPurify + audit comment explaining why.
- **URL construction for external calls:** always `encodeURIComponent`, never string concat.
- **PII in logs:** never. Pino redact list covers `email`, `password`, `token`, `authorization`, `stripe_customer_id`, etc.

### 13.3 Configuration & Secrets

- **Every environment value comes from env vars.** Zero hardcoded URLs, keys, or environment-specific paths.
- **Startup validation with Zod:** `backend/src/config/env.ts` parses `process.env` against a schema on boot. Missing/invalid = process exits with a clear message. No lazy `process.env.X ?? "default"` scattered around code.
- **Frontend config:** `apps/web/src/config/env.ts` parses `import.meta.env.VITE_*` the same way at module load.
- **Secrets never in source, never in the repo, never in logs.** Local dev uses `.env.local` (git-ignored). Production uses Fly secrets / Cloudflare secrets.
- **Rotation-ready:** every secret has a documented rotation procedure in `docs/runbook.md`. Adapters read from env each request where cheap; expensive clients (Stripe SDK) are re-instantiated on SIGHUP.

### 13.4 ASCII-Only Source Code

- **Codepoints 0x00-0x7F only** in all `.ts`, `.tsx`, `.js`, `.jsx`, `.sql`, `.sh`, `.toml`, `.yaml`, `.json` files. This includes comments, string literals, log output, commit messages.
- **Prohibited:** emojis, pictographs, box-drawing characters (U+2500-U+257F), smart punctuation (`— – " " ' ' …`), unicode bullets (`• ▪ ▫`).
- **Use ASCII:** `-`, `--`, `"`, `'`, `...`, `-` or `*` for bullets, `// --- Section ---` or `// === Section ===` for dividers.
- **User-facing copy is exempt** but lives in the copy layer (see 13.5), not scattered as literals in components. Copy files are UTF-8 and may contain punctuation appropriate to the target locale.
- CI: `scripts/check-ascii.sh` greps for non-ASCII in enforced file globs; fails the build on any hit outside the copy allow-list.

### 13.5 Separation of Layers (adapted "themes are pure render layers")

We only have one visual identity, but the principle still applies: **the UI layer never invents strings, features, business rules, defaults, or vocabulary.** This keeps us ready for a second theme (native mobile), a rebrand, or a white-label offering without a rewrite.

Layers, top to bottom:

1. **UI (`apps/*/src/features/*/ui/`, `packages/ui/`)** — JSX, layout, design tokens, motion, iconography. Reads copy via `useCopy("<module>.*")`. Reads data via feature hooks. Zero literals, zero business logic, zero fetch calls.
2. **Feature hooks (`apps/*/src/features/*/hooks/`)** — orchestration: which server function to call, when to invalidate, loading/error state shape. Pure composition of shared primitives.
3. **Copy (`apps/*/src/shared/copy/<module>.ts`)** — every user-facing string. Function-shaped keys for dynamic content (`items.itemsInSection(name)`, not template literals in JSX). Locale-ready even if we ship English only.
4. **API client (`packages/api-client`)** — typed fetch wrappers. Zero vendor imports. Auth token injected via `setAuthToken()`.
5. **Domain (`packages/domain`)** — Zod schemas + TS types. Shared by web, admin, backend, mobile. Zero runtime dependencies except Zod.
6. **Backend features (`backend/src/features/*`)** — routes -> service -> repo. Depends on ports only.
7. **Ports & adapters (`backend/src/{ports,adapters}`)** — see section 11.

**Zero-tolerance rules for the UI layer:**

- No hardcoded English fragments in JSX, aria-labels, alt text, placeholders, template literals (```aria-label={`Hide ${x}`}```). All strings go through `useCopy`.
- No hardcoded hex colors, spacing values, font sizes in components. Use design tokens from `src/styles.css` (`var(--color-primary)`, `var(--spacing-md)`, etc.).
- No CSS fallbacks (`var(--x, #fff)`) — masks missing tokens. Missing token = add to the design system, don't paper over.
- No business rules in components (`if (report.age > 14) hide()`). Business logic lives in feature hooks or backend services.
- No `fetch()` in components. Use hooks that wrap `@packages/api-client`.

**The delete-and-rebrand test:** delete `apps/web/src/styles.css` + swap all components in `apps/web/src/features/*/ui/` with a new visual system. Every feature, every string, every keyboard shortcut, every validation message still works — because none of them lived in the UI layer.

### 13.6 Legal & Compliance

- **GDPR + PIPEDA** compliant from day one: right to access, right to erasure (hard delete, not soft), data export in JSON, consent tracking for marketing emails (transactional don't require it).
- **Cookie banner** for EU visitors (geo-detected; no banner shown to non-EU).
- **Audit log** table records: role grants, report moderation, market claim decisions, subscription changes, admin overrides. Immutable, actor + timestamp + before/after.
- **Data retention:** soft-deleted user data purged after 30 days. Session tokens expire and auto-delete. Grant packs retained for 2 years (grant application audit windows).
- **Vendor names hidden** in user-facing copy (per §11.4). Legal exceptions: ToS link at checkout (Stripe's contract), privacy policy sub-processor disclosure, non-removable vendor iframes.

### 13.7 Enforcement summary

CI pipeline runs on every PR:

```text
1. pnpm lint                    # eslint + boundaries + no-restricted-imports
2. pnpm typecheck               # tsgo across all packages
3. pnpm test                    # vitest unit + integration
4. pnpm test:a11y               # axe-core against every route
5. pnpm test:delete-feature     # verify each feature is deletable
6. scripts/check-ascii.sh       # ASCII-only source
7. scripts/check-copy-audit.sh  # no bare strings in UI files
8. scripts/check-vendor-names.sh # no "Stripe"/"Resend"/etc in user-facing files
9. pnpm build                   # all apps + backend build cleanly
10. pnpm migrate:check          # migrations are ordered, reversible where possible
```

Any failure blocks merge. No exceptions, no "we'll fix it next sprint".

---

## 14. CI/CD Pipeline

One commit triggers the full enterprise-grade flow. No manual steps between "code merged" and "code live in production".

### 14.1 Platform

- **GitHub Actions.** Free for public repos, cheap for private, YAML is portable to GitLab CI / Woodpecker / self-hosted runners - consistent with our no-vendor-lock rule.
- All workflows live under `.github/workflows/`.
- All scripts referenced by workflows live under `scripts/` and are runnable locally by any dev (no CI-only magic).

### 14.2 Pull Request Pipeline (`.github/workflows/ci.yml`)

Runs on every PR and every push to a non-`main` branch. Every step is a hard gate - one failure blocks merge.

```text
push / pull_request
  |-- setup           pnpm install --frozen-lockfile, cache node_modules
  |-- lint            eslint + prettier --check
  |-- typecheck       tsgo across all packages (apps, backend, packages/*)
  |-- ascii-check     scripts/check-ascii.sh  (source is 0x00-0x7F only)
  |-- replit-purge    scripts/check-no-replit.sh  (zero references, ever)
  |-- copy-audit      scripts/check-copy-audit.sh  (no hardcoded strings in UI)
  |-- vendor-mask     scripts/check-vendor-names.sh  (no "Stripe"/"Resend"/etc in UI)
  |-- unit            vitest run  (per package, parallel)
  |-- integration     backend + ephemeral Postgres via docker-compose
  |-- a11y            axe-core against every built route
  |-- e2e             Playwright smoke suite against built preview
  |-- build           all apps + backend build cleanly
  |-- migrate-check   drizzle-kit check (migrations ordered, no drift)
  |-- deps-scan       pnpm audit + secret scan (gitleaks)
```

Concurrency: cancel in-progress runs on the same branch when a new commit lands. PR cannot merge without all green checks and one review approval.

### 14.3 Main Branch Pipeline (`.github/workflows/deploy.yml`)

Runs on push to `main` (i.e., after PR merge). Deploys backend, web, admin, and DB atomically. Rolls back on any smoke-test failure.

```text
push to main
  |-- rerun full ci.yml as a gate (belt and suspenders)
  |
  |-- db-migrate         drizzle-kit push against prod Postgres
  |                        - forward-only, wrapped in a transaction
  |                        - fails deploy if any migration errors
  |
  |-- deploy-backend     flyctl deploy backend/
  |                        - blue/green: new machine boots, passes health check,
  |                          traffic shifts, old machine drains
  |                        - health check hits GET /health (checks DB, queue, storage)
  |
  |-- deploy-web         wrangler pages deploy apps/web/dist
  |-- deploy-admin       wrangler pages deploy apps/admin/dist
  |
  |-- smoke              Playwright smoke against production URLs
  |                        - homepage 200, signup works, login works,
  |                          one authenticated read works
  |                        - failure triggers rollback job
  |
  |-- rollback (on smoke fail)
  |                        - flyctl releases rollback
  |                        - wrangler pages rollback
  |                        - drizzle-kit does NOT auto-revert (migrations are
  |                          forward-only); a revert migration must ship
  |                          as a follow-up PR
  |
  |-- notify             post deploy summary to team channel
```

### 14.4 Environments

| Environment | Trigger        | Backend            | Web/Admin                | DB                      |
| ----------- | -------------- | ------------------ | ------------------------ | ----------------------- |
| local       | dev machine    | `pnpm dev`         | `pnpm dev`               | docker-compose Postgres |
| preview     | every PR       | Fly.io preview app | Cloudflare Pages preview | ephemeral Neon branch   |
| production  | push to main   | Fly.io prod        | Cloudflare Pages prod    | Neon prod               |

Preview environments are torn down when the PR closes. Every PR gets a shareable preview URL for review + a11y + copy checks.

### 14.5 Secrets in CI

- GitHub Actions secrets store deploy tokens only (FLY_API_TOKEN, CLOUDFLARE_API_TOKEN, NEON_API_KEY).
- Application secrets (DATABASE_URL, STRIPE_SECRET_KEY, RESEND_API_KEY, etc.) live in Fly.io / Cloudflare Pages env stores, never in the repo, never in CI logs.
- Zod env validation at startup means a missing secret crashes the boot with a clear message - no silent misconfig.

### 14.6 Non-negotiable Gates

Merge is impossible if any of these fail:
1. Any typecheck error.
2. Any ESLint error.
3. Any accessibility violation (axe-core serious/critical).
4. Any non-ASCII byte in source.
5. Any Replit reference.
6. Any vendor name leak in UI copy.
7. Any hardcoded string in a UI component (must go through `useCopy`).
8. Any migration drift.
9. Any failing test at any level.

Green CI is the definition of "done". Not "works on my machine", not "will fix in follow-up".

---

## 15. Prototype Migration Protocol

We are building from scratch. The Replit prototype is a **reference for UX flows, copy, and domain logic** - not code to salvage wholesale.

### 15.1 Location

- User drops the prototype into `_prototype/` at the repo root.
- `_prototype/` is listed in:
  - `.gitignore` (never committed)
  - root `tsconfig.json` `exclude`
  - ESLint `ignores`
  - Vite / build `exclude`
  - CI path filters (workflows skip it entirely)
- Nothing under `_prototype/` can be imported by anything under `apps/`, `backend/`, or `packages/`. A CI check enforces this.

### 15.2 Migration Flow (per feature)

For each feature we port, in order:

1. **Read** the prototype's implementation as reference - screens, copy, business rules, edge cases.
2. **Extract** domain rules into a spec bullet in `docs/vision.md` if not already there.
3. **Design** the port in our architecture: domain types in `packages/domain/`, port interfaces in `backend/src/ports/`, adapter in `backend/src/adapters/`, feature module in `backend/src/features/<name>/`, UI in `apps/web/`.
4. **Write** the code fresh, applying every §13 standard (ASCII, WCAG AAA, `useCopy`, no vendor names, Zod validation, tests, a11y).
5. **Purge check** every file before commit:
   - `grep -i replit` returns nothing
   - `scripts/check-ascii.sh` passes on the new files
   - `scripts/check-vendor-names.sh` passes on the new UI files
6. **Test** - unit + integration + a11y + e2e for the ported feature.
7. **Merge** through the normal PR pipeline (§14.2).

### 15.3 What We Never Copy Verbatim

- Package dependencies (audit each one; many prototype deps will be Replit-specific or Node-only).
- Config files (`.replit`, `replit.nix`, `replit.md`, `.upm/`, `.config/`, Replit vite plugins, Replit-flavored tsconfig).
- HTML shells (Replit dev banner script must not survive).
- Env var names starting with `REPL_`.
- Vendor names in copy (`Stripe`, `Resend`, `Postmark`, `Twilio`, etc. - replace with capability language per §5.1.5).

### 15.4 Deletion

When Phase 1 ships and every prototype feature is either ported or explicitly deprecated:

- Delete `_prototype/` in a single PR titled `chore: remove prototype reference`.
- Run `scripts/check-no-replit.sh` across the whole repo one final time. Zero hits.
- Tag the release `v1.0.0-prototype-free`.

---

*End of v0.3 spec. Edit freely; every change here saves us from doing rework in code.*

