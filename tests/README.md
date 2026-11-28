# tests — cross-application tests

Unit and integration tests live beside the code they cover:

| Workspace    | Runner             | Location                                 |
| ------------ | ------------------ | ---------------------------------------- |
| `apps/api`   | Vitest + Supertest | `src/**/*.spec.ts`, `test/*.e2e-spec.ts` |
| `packages/*` | Vitest             | `src/**/*.test.ts`                       |

This folder is reserved for tests that span applications, which are **not yet implemented**:

- Browser end-to-end journeys (website → sign-up → onboarding → dashboard), e.g. Playwright.
- Web ↔ API ↔ mobile contract tests for shared work orders.
- Mobile end-to-end tests (e.g. Maestro) once native builds are available.

Until then, `pnpm verify:routes` provides a route/health smoke check against a running stack.
