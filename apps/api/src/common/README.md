# API — common

Cross-cutting HTTP concerns shared by every module.

**Implemented**

- `configure-app.ts` — global `/api` prefix, URI versioning (`/api/v1`), CORS and shutdown hooks.
  Used by `main.ts` and the e2e tests so both run with identical conventions.

**Planned (implementation phase)**

- Authentication guard resolving the session into a `RequestContext`
  (`userId`, `organisationId`, `role` — see `@vesper-s/shared-types`).
- Organisation-scope enforcement so every query is filtered by `organisationId`.
- Role/permission guard and decorators backed by the `permissions` module.
- Global exception filter returning `ApiErrorBody`, request logging and correlation IDs.
- Zod request validation via NestJS `StandardSchemaValidationPipe` and `@vesper-s/validation`.
