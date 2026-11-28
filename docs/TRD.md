# VESPER S — Technical Requirements Document

Status: **Draft v0.1**.

## 1. Stack (implemented)

| Concern       | Choice                                               | Version at scaffold       |
| ------------- | ---------------------------------------------------- | ------------------------- |
| Monorepo      | Turborepo + pnpm workspaces (hoisted `node_modules`) | turbo 2.11, pnpm 10.33    |
| Language      | TypeScript (strict)                                  | 6.0.3                     |
| Website / Web | Next.js App Router, React, Tailwind CSS v4           | Next 16.4.6, React 19.3.0 |
| Mobile        | Expo + Expo Router, React Native                     | Expo SDK 58, RN 0.88.1    |
| API           | NestJS (ESM) on Express                              | Nest 12.6                 |
| Validation    | Zod (Standard Schema)                                | 4.6                       |
| Tests         | Vitest (+ Supertest for API e2e)                     | 4.1                       |
| Lint / format | ESLint 9 flat config, Prettier 3                     |                           |

TypeScript is pinned to 6.0.x because typescript-eslint, ts-based tooling and the Nest CLI do
not yet support TypeScript 7. ESLint is pinned to 9.x because the React lint plugins used by
`eslint-config-next` and `eslint-config-expo` do not yet support ESLint 10.

## 2. Ports

| App             | Port             |
| --------------- | ---------------- |
| Website         | 3000             |
| Web             | 3001             |
| API             | 4000 (`/api/v1`) |
| Expo dev server | 8081             |

## 3. Requirements

- **Single backend, single database.** One NestJS API and one PostgreSQL database serve all
  organisations. No microservices.
- **Multi-tenancy.** Every tenant-owned row carries `organisation_id`; enforcement in the API
  and via PostgreSQL RLS (see Security-and-Access.md).
- **API versioning.** URI versioning, default `v1`, global prefix `api`.
- **Configuration.** Environment variables validated at start-up (`apps/api/src/config/env.ts`);
  public client config via `NEXT_PUBLIC_*` / `EXPO_PUBLIC_*` only.
- **Shared code** flows through workspace packages compiled to ESM `dist/`.

## 4. Decisions still required (_To be specified_)

| Decision                 | Options to evaluate                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| ORM / migrations         | Drizzle (`@nestjs/drizzle`), Prisma, TypeORM                                                                       |
| Authentication           | Self-hosted with `@nestjs/authentication` vs managed identity provider; must support email/password, Google, Apple |
| Billing provider         | Must support organisation subscriptions, trials and ZAR                                                            |
| Offline storage (mobile) | `expo-sqlite` + outbox vs a sync framework                                                                         |
| Object storage           | S3-compatible provider                                                                                             |
| Hosting                  | Website/web hosting, API container platform, managed PostgreSQL                                                    |
| Observability            | Logging, tracing and error reporting                                                                               |

## 5. Non-functional requirements (_To be specified_)

Availability target, response-time budgets, data residency, backup/restore (RPO/RTO),
accessibility level (proposed WCAG 2.2 AA), supported mobile OS versions.
