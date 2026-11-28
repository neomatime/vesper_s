# VESPER S — Architecture

Status: **v0.1** — reflects the implemented scaffold.

## 1. System overview

```
 ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
 │  Website     │   │  Web app     │   │  Mobile app  │
 │  Next.js     │   │  Next.js     │   │  Expo / RN   │
 │  :3000       │   │  :3001       │   │  (Metro 8081)│
 └──────┬───────┘   └──────┬───────┘   └──────┬───────┘
        │ links to sign-up │ HTTPS /api/v1     │ HTTPS /api/v1 (+ offline outbox)
        └─────────────────▶└─────────┬─────────┘
                                     ▼
                          ┌─────────────────────┐
                          │  VESPER S API        │
                          │  NestJS modular      │
                          │  monolith  :4000     │
                          └──────────┬──────────┘
                                     ▼
                          ┌─────────────────────┐
                          │ PostgreSQL (single)  │  ← planned
                          └─────────────────────┘
```

A **modular monolith**: one deployable API with one module per business capability. Modules
communicate in-process; no microservices.

## 2. Repository layout

| Path                                     | Role                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `apps/website`                           | Public marketing site                                                     |
| `apps/web`                               | Business web application                                                  |
| `apps/mobile`                            | Field mobile application                                                  |
| `apps/api`                               | Shared backend                                                            |
| `packages/design-tokens`                 | Brand tokens + generated Tailwind theme                                   |
| `packages/shared-types`                  | Domain/API types, enums, constants (`TRIAL_LENGTH_DAYS`, roles, statuses) |
| `packages/validation`                    | Zod schemas shared by clients and API                                     |
| `packages/api-client`                    | Typed fetch client for `/api/v1`                                          |
| `packages/ui-web` / `packages/ui-mobile` | Platform-specific UI foundations                                          |
| `packages/config`                        | Shared TypeScript, ESLint, Prettier config                                |
| `database/`                              | Schema, migrations, seeds, RLS policies (planned)                         |
| `integrations/vesper`                    | Future VESPER-family contracts (out of scope now)                         |

## 3. Package build model

Shared packages compile `src/` → `dist/` (ESM + `.d.ts`) with `tsc`. Turborepo runs `^build`
before `dev`, `lint`, `typecheck`, `test` and `build`, so apps always consume built packages.
The pnpm workspace uses a hoisted `node_modules` so Metro, Next.js and Node resolve a single
React instance.

## 4. API structure

`main.ts` → `AppModule` (`ConfigModule` with validated env, `HealthModule`, 20 business module
boundaries in `src/modules`). `common/configure-app.ts` sets `/api` prefix, URI versioning
(default v1), CORS and shutdown hooks — shared by the server and e2e tests.

## 5. Planned cross-cutting architecture

- Request pipeline: auth guard → `RequestContext` → organisation scope → role guard → Zod validation.
- Subscription gate: middleware checks trial/subscription status per organisation.
- Mobile offline: local store + idempotent outbox + server change feed (see `apps/mobile/src/sync`).
- Evidence uploads: direct-to-object-storage via signed URLs.
