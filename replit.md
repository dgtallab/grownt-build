# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/grownt-build` (`@workspace/grownt-build`)

React + Vite web application for the Grownt Build construction project management platform. Portuguese (pt-BR) UI.

- **Entry**: `src/main.tsx` → BrowserRouter > AuthProvider > QueryClientProvider > App
- **Routing**: react-router-dom (NOT wouter)
- **Auth**: Keycloak SSO via `src/providers/AuthProvider.tsx` — role-based (OBRAS_ADMIN, OBRAS_USUARIO), auto-syncs `perfis_usuario` table in Supabase, token refresh every 20s
- **Keycloak config**: `src/lib/keycloak.ts` — singleton keycloak-js instance
- **Supabase**: `src/lib/supabase.ts` — factory function `getSupabaseClient(token)` that injects Keycloak JWT as Bearer token. NO supabase.auth usage.
- **Types**: `src/lib/types.ts` — all entity types (PerfilUsuario, Obra, ObraMembro, Fornecedor, CategoriaDespesa, Etapa, AvancoFisico, AvancoFoto, LancamentoFinanceiro, SolicitacaoCompra, ItemSolicitacao, ResumoObra) and enums (RoleObra, StatusObra, TipoObra, StatusEtapa, StatusSolicitacao, TipoLancamento)
- **Hooks**: `src/hooks/useSupabase.ts` (auth client), `useObras.ts`, `useEtapas.ts`, `useAvancos.ts`, `useLancamentos.ts`, `useSolicitacoes.ts`, `useFornecedores.ts`, `useCategorias.ts`, `useMembros.ts` — all use TanStack Query + useSupabase(), mutations use perfilId from AuthContext for registrado_por/criado_por
- **Providers**: `src/providers/ObraContext.tsx` — stores selected obra + user's role in that obra (from obra_membros)
- **Components**: `src/components/ProtectedRoute.tsx` (role-based route guard), `src/components/LoadingScreen.tsx` (sand bg + pulsing logo), `src/components/layout/AppShell.tsx` (desktop sidebar 280px navy + mobile bottom nav glass-solid), `src/components/layout/PageHeader.tsx` (H1 uppercase + breadcrumbs), `src/components/ui/KpiCard.tsx` (glass-solid + font-kpi + optional progress ring), `src/components/ui/StatusBadge.tsx` (9 status variants with semantic colors)
- **Dashboard hooks**: `src/hooks/useDashboard.ts` — useDashboardResumo (vw_resumo_obra), useDashboardEtapas (vw_detalhe_etapas sorted by desvio), useDashboardTimeline (avancos_fisicos JOIN etapas+perfis LIMIT 5), useDashboardSolicitacoesPendentes (count pending)
- **Templates**: `src/lib/templates-etapas.ts` — Vertical Comercial (17 root etapas) and Horizontal Residencial (10 root etapas) templates with full hierarchy
- **Utilities**: `src/lib/cnpj.ts` — CNPJ/CPF formatting, check-digit validation, phone formatting
- **Pages**: `src/pages/ObraSelecao.tsx` (obra grid), `src/pages/ObraDashboard.tsx` (full dashboard + Curva S chart), `src/pages/Etapas.tsx` (hierarchical etapas with edit/create/import-template), `src/pages/Fornecedores.tsx` (CRUD table with search, CNPJ validation, bank data), `src/pages/Financeiro.tsx` (lancamentos table with filters/pagination/totals, recurrence, inline fornecedor), `src/pages/Gantt.tsx` (frappe-gantt Gantt chart, read-only, color-coded by status/delay), `src/pages/Welcome.tsx`, `src/pages/Unauthorized.tsx`
- **Routes**: `/` → redirect `/obras`, `/obras` → ObraSelecao, `/obras/:id/dashboard` → ObraDashboard, `/obras/:id/etapas` → Etapas, `/obras/:id/financeiro` → Financeiro (hidden if FISCAL role), `/obras/:id/compras` → Compras (solicitações), `/obras/:id/gantt` → Gantt (cronograma), `/fornecedores` → Fornecedores, `/design-preview` → DesignPreview (all components), `/unauthorized` → Unauthorized
- **Components**: `src/components/GanttChart.tsx` (React wrapper for frappe-gantt, read-only, zoom Day/Week/Month)
- **Hooks**: `src/hooks/useCurvaS.ts` (monthly accumulated % fisico + % financeiro for Curva S chart)
- **Enums added**: TipoFornecedor, FormaPagamento, StatusPagamento, RoleObra.FISCAL, Urgencia, StatusSolicitacao (RASCUNHO→PENDENTE_FINANCEIRO→PENDENTE_GESTOR→APROVADA|RECUSADA_FINANCEIRO|RECUSADA_GESTOR|COMPRADA)
- **Design System**: Navy #1a2437, Orange #f15f38, Sand #dfdecb, Slate #697480, Silver #b8c9d3, Ice #99c5c8. Gradient: #ef4130→#faa634. Fonts: DM Sans (everything) + Bricolage Grotesque (.font-kpi, KPI values). Glassmorphism: `.glass` (20% white blur) + `.glass-solid` (80% white blur). Pill buttons (rounded-full), rounded-3xl cards. Status colors: success #22c55e, warning #f59e0b, danger #ef4444. Tailwind custom colors: `grownt-orange`, `grownt-navy`, `grownt-sand`, `grownt-slate`, `grownt-silver`, `grownt-ice`, `status-success`, `status-warning`, `status-danger`.
- Does NOT use Replit Auth, Replit Database, Supabase Auth, or the shared API server/generated hooks
- Environment variables (VITE_ prefixed, shared): VITE_KEYCLOAK_URL, VITE_KEYCLOAK_REALM, VITE_KEYCLOAK_CLIENT_ID, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
- Dependencies: `keycloak-js`, `@supabase/supabase-js`, `react-router-dom`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `recharts`, `lucide-react`, `date-fns`, `frappe-gantt`
- `pnpm --filter @workspace/grownt-build run dev` — run the dev server

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
