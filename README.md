# VESPER S

VESPER S is a commercial SaaS platform by **HIMARK** for **mining service providers** — the
contractors, workshops and field teams that service equipment for mining operations. It manages
service requests, work orders, dispatch, field teams, equipment, quotations, agreements and
invoicing, from the workshop to the mine site.

VESPER S is a standalone product, separate from VESPER Mining Operations and VESPER Trade.

> **Status: development foundation.** This repository contains a verified scaffold — four
> running applications, shared packages and tooling. Business features are **not** built yet.
> See [Implemented vs planned](#implemented-vs-planned).

## Architecture

| Application                                                     | Path           | Stack                                         | Port             |
| --------------------------------------------------------------- | -------------- | --------------------------------------------- | ---------------- |
| **VESPER S Website** — marketing, pricing, 30-day trial journey | `apps/website` | Next.js 16 · Tailwind v4                      | 3000             |
| **VESPER S Web** — owners, administrators, operations managers  | `apps/web`     | Next.js 16 · Tailwind v4                      | 3001             |
| **VESPER S Mobile** — technicians and field teams               | `apps/mobile`  | Expo SDK 58 · Expo Router · React Native 0.88 | Metro 8081       |
| **VESPER S API** — shared backend for web and mobile            | `apps/api`     | NestJS 12 (ESM)                               | 4000 (`/api/v1`) |

Web and mobile share one API, one (planned) PostgreSQL database and one permission model.
Details: [docs/Architecture.md](docs/Architecture.md).

### Shared packages

| Package                   | Purpose                                                                    |
| ------------------------- | -------------------------------------------------------------------------- |
| `@vesper-s/design-tokens` | Brand colours, type, spacing, radii, shadows; generates the Tailwind theme |
| `@vesper-s/shared-types`  | Domain/API types and constants (roles, statuses, `TRIAL_LENGTH_DAYS`)      |
| `@vesper-s/validation`    | Zod schemas shared by clients and the API                                  |
| `@vesper-s/api-client`    | Typed client for `/api/v1`                                                 |
| `@vesper-s/ui-web`        | Minimal React/Tailwind UI foundation (web only)                            |
| `@vesper-s/ui-mobile`     | Minimal React Native UI foundation (mobile only)                           |
| `@vesper-s/config`        | Shared TypeScript, ESLint and Prettier configuration                       |

## Technology stack

Turborepo 2.11 · pnpm 10 workspaces (hoisted) · TypeScript 6.0 (strict) · Next.js 16.4 · React 19.3
· Tailwind CSS 4.3 · Expo SDK 58 / Expo Router · NestJS 12 · Zod 4 · Vitest 4 · ESLint 9 · Prettier 3.
PostgreSQL is the chosen database; integration follows. Version rationale: [docs/TRD.md](docs/TRD.md).

## Directory structure

```
vesper-s/
├── apps/
│   ├── website/      src/app: / · product · pricing · customers · resources
│   ├── web/          src/app: (auth) · (onboarding) · (dashboard) 17 modules · (account)
│   ├── mobile/       app/: (auth) · (tabs) Home/Jobs/Schedule/More · work-orders/[id]
│   └── api/          src/: main.ts · app.module.ts · health · modules (20) · common · config · integrations
├── packages/         design-tokens · shared-types · validation · api-client · ui-web · ui-mobile · config
├── database/         schema · migrations · seeds · policies   (planned)
├── integrations/     vesper/contracts · vesper/adapters      (future, out of scope)
├── docs/             PRD · TRD · App-Flow · Backend-Schema · Security-and-Access · Brand-Identity · Architecture · API-Contracts
├── tests/            cross-application tests (planned)
├── infrastructure/   deployment (planned)
├── scripts/          verify-routes.mjs
└── .github/workflows/ci.yml
```

## Installation

Requirements: **Node.js ≥ 22.12** (developed on 24), **pnpm 10** (`corepack enable` or
`npm i -g pnpm@10`). Mobile device testing needs Expo Go or a development build; native builds
need Android Studio / Xcode or EAS.

```bash
pnpm install
pnpm build          # builds shared packages and all apps
```

Create local env files from the examples (none are required for the defaults to work):

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/website/.env.example apps/website/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

## Running the applications

| What                         | Command            | URL                                                            |
| ---------------------------- | ------------------ | -------------------------------------------------------------- |
| Website + Web + API together | `pnpm dev`         | see below                                                      |
| Website                      | `pnpm dev:website` | http://localhost:3000                                          |
| Web app                      | `pnpm dev:web`     | http://localhost:3001 (→ `/sign-in`; dashboard at `/overview`) |
| API                          | `pnpm dev:api`     | http://localhost:4000/api/v1/health                            |
| Mobile (Expo dev server)     | `pnpm dev:mobile`  | press `a` / `i` / `w`, or scan with Expo Go                    |

Production-mode locally: `pnpm build`, then `pnpm --filter @vesper-s/<app> start`.

## Development commands

| Command                                 | Does                                                                 |
| --------------------------------------- | -------------------------------------------------------------------- |
| `pnpm build`                            | Build every package and app (Turborepo, cached)                      |
| `pnpm lint`                             | ESLint across all workspaces                                         |
| `pnpm typecheck`                        | `tsc --noEmit` across all workspaces                                 |
| `pnpm test`                             | Vitest unit tests + API e2e tests                                    |
| `pnpm format` / `pnpm format:check`     | Prettier                                                             |
| `pnpm verify:routes`                    | Smoke-check all website/web routes and API health on a running stack |
| `pnpm --filter @vesper-s/mobile doctor` | `expo-doctor` dependency/config check                                |

## Environment variables

Full reference: [.env.example](.env.example). Each app has its own `.env.example`.

| Variable                                         | App     | Required now        | Purpose                               |
| ------------------------------------------------ | ------- | ------------------- | ------------------------------------- |
| `API_PORT`                                       | api     | no (4000)           | API port                              |
| `API_CORS_ORIGINS`                               | api     | no (3000, 3001)     | Allowed browser origins               |
| `NODE_ENV`                                       | api     | no                  | `development` / `test` / `production` |
| `DATABASE_URL`                                   | api     | no — planned        | PostgreSQL connection                 |
| `AUTH_*`, `GOOGLE_*`, `APPLE_*`, `BILLING_*`     | api     | no — planned        | Auth and billing providers            |
| `NEXT_PUBLIC_WEB_APP_URL`                        | website | no (3001)           | Sign-in / trial links                 |
| `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WEBSITE_URL` | web     | no                  | API and website origins               |
| `EXPO_PUBLIC_API_URL`                            | mobile  | no (localhost:4000) | API origin (use LAN IP on devices)    |

Never commit real credentials: `.env*` files are git-ignored except `.env.example`.

## Implemented vs planned

### Implemented and verified

- Turborepo/pnpm monorepo with shared TypeScript, ESLint, Prettier config and CI workflow.
- Website: all seven approved pages (Home, Product, Pricing, Customers, Resources, Sign in,
  Create account) plus legal placeholders — see [docs/Website.md](docs/Website.md). Prices come from
  one config file and are **provisional pending business approval**; auth forms validate input but
  send nothing until the API auth module exists.
- Web: `(auth)`, `(onboarding)`, `(dashboard)` and `(account)` route groups; dashboard shell with
  floating top bar and grouped operational sidebar; all 17 module routes; account pages reached
  via the user menu with their own sidebar.
- Mobile: Expo Router with `(auth)` stack, Home/Jobs/Schedule/More tabs, `work-orders/[id]`
  detail route, shared tokens and `@vesper-s/ui-mobile` foundation.
- API: NestJS app, validated environment config, `/api/v1` URI versioning, CORS,
  `GET /api/v1/health`, 20 business module boundaries.
- Shared packages: design tokens (+ generated Tailwind theme), types, Zod validation, API client.
- Tests: 16 passing (tokens, validation, API client, API env/health unit + e2e).

### Planned — not implemented

- Authentication (email/password, Google, Apple), sessions and route protection. Auth forms are
  disabled scaffolds.
- PostgreSQL integration, schema, migrations, RLS policies, seeds.
- Multi-organisation tenancy enforcement, role/permission matrix and guards.
- 30-day trial logic, subscriptions and billing provider.
- Every business module (service requests, work orders, dispatch, quotations, invoicing, …).
- Mobile offline storage and synchronisation, photo/evidence capture, push notifications.
- Final brand assets (logo files, app icons, splash), deployment infrastructure, observability.
- VESPER Mining Operations / VESPER Trade integration (explicitly out of scope).

## Outstanding implementation work

See the "Planned" list above, the _To be specified_ sections in [docs/](docs/), and the decisions
table in [docs/TRD.md](docs/TRD.md#4-decisions-still-required-to-be-specified).
