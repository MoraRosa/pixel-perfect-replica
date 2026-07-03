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

**Net effect:** ~40% of prototype code lives on in some form; 60% is either framework-specific plumbing or scales into new architecture.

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

*End of v0.1 spec. Edit freely; every change here saves us from doing rework in code.*
