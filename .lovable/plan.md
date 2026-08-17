# Phase 1: Admin Console + Shared UI Library

## Goal

Extract the shadcn/ui primitives from `apps/web` into a reusable `packages/ui` library, then scaffold the `apps/admin` TanStack Start admin console. This keeps the monorepo DRY and gives organizers the first admin tools.

## What We Build

### 1. Shared UI Library (`packages/ui/`)

Move every generic component from `apps/web/src/components/ui/` into `packages/ui/src/components/ui/` and export them from `packages/ui/src/index.ts`.

- Move `cn` utility to `packages/ui/src/lib/utils.ts` and expose it via `packages/ui` exports.
- Move all shadcn primitives (button, card, input, label, dialog, select, table, etc.) without changing their implementations.
- Update `packages/ui/package.json` to declare all required dependencies (Radix, CVA, clsx, tailwind-merge, lucide-react, react-hook-form, etc.) and peer dependencies (react, react-dom).
- Keep the library source-only; no build step needed.

### 2. Update `apps/web` to Consume the Shared Library

- Replace all `@/components/ui/*` imports with `@market-ledger/ui` imports.
- Remove UI-specific dependencies from `apps/web` that now belong to `packages/ui`.
- Re-run the gate scripts to confirm no copy-paste or vendor leakage remains.

### 3. Scaffold `apps/admin/` TanStack Start App

- Add the same Vite / TanStack Start / TypeScript setup used by `apps/web`.
- Add a styles.css file that imports the shared design tokens and Tailwind v4 setup.
- Add `apps/admin/tsconfig.json`, `apps/admin/vite.config.ts`, and a minimal `src/router.tsx`.
- Create `src/routes/__root.tsx` with a basic admin shell (skip navigation links for now; just render `<Outlet />`).
- Create a placeholder `src/routes/index.tsx` admin dashboard page.

### 4. Admin Auth Shell

- Create a thin `apps/admin/src/lib/auth.ts` client using the same Better Auth backend at `/api/auth/*`.
- Add a `useSession` hook and `PageShell` with a sign-in/out nav.
- Create `/auth/login` and `/auth/register` routes for admins, identical in behavior to the vendor app but using the admin layout.
- Create a `/me` route for admin profile.

### 5. Backend Admin Routes

- Add `GET /api/v1/admin/markets` — list all markets (admin role required).
- Add `GET /api/v1/admin/occurrences` — list all occurrences (admin role required).
- Add `GET /api/v1/admin/vendor-reports` — list recent vendor reports (admin role required).
- Add `GET /api/v1/admin/users` — list users with roles (admin role required).
- Use the existing `requireRole('admin')` guard in the Fastify session plugin.

### 6. Admin Dashboard UI

- On the admin index page, display summary cards: total markets, occurrences in the next 30 days, pending reports, and user count.
- Fetch the admin summaries from the new admin endpoints.
- Use the shared `Card`, `Button`, `Skeleton`, and `Table` components.

## Out of Scope

- Full admin CRUD forms (create/edit market, occurrence, user).
- Approval workflows for market claims.
- Real-time notifications.
- Admin role assignment UI.

## Acceptance Criteria

1. `pnpm check:all` passes (no Replit references, ASCII-only, clean copy, no vendor leaks).
2. `pnpm typecheck` passes in `apps/web`, `apps/admin`, `backend`, and `packages/*`.
3. `pnpm test` passes in `apps/web` and `backend`.
4. `pnpm build` passes for the web and admin apps and the backend.
5. No `@/components/ui` imports remain in `apps/web` or `apps/admin`.
6. No duplicated UI component code between `apps/web` and `packages/ui`.
