# VESPER S — API Contracts

Status: **v0.1**. Base URL: `{API_ORIGIN}/api/v1`. JSON over HTTPS.

## 1. Conventions (implemented)

- URI versioning: `/api/v1/...` (unversioned paths return 404).
- Errors: `{ statusCode, message, error? }` (`ApiErrorBody` in `@vesper-s/shared-types`).
- Clients use `@vesper-s/api-client`, which builds versioned URLs and attaches
  `Authorization: Bearer <token>` when a token is available.

## 2. Conventions (planned)

- Auth: bearer token (mobile) or session cookie (web). Organisation taken from the session, never
  from a path or body parameter.
- Pagination: cursor-based, `{ items, nextCursor }` (`Paginated<T>`).
- Request bodies validated with `@vesper-s/validation` Zod schemas.
- Idempotency keys on mobile write operations to support offline replay.
- OpenAPI document generated with `@nestjs/swagger` once endpoints exist.

## 3. Endpoints

### Implemented

#### `GET /api/v1/health`

Liveness check; no authentication; does not touch the database.

```json
{
  "status": "ok",
  "service": "vesper-s-api",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-11-28T12:00:00.000Z"
}
```

### Planned (_To be specified_)

| Module              | Indicative endpoints                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| auth                | `POST /auth/sign-up`, `POST /auth/sign-in`, `POST /auth/google`, `POST /auth/apple`, `POST /auth/verify-email`, `POST /auth/forgot-password` |
| organisations       | `GET/PATCH /organisations/current`, onboarding status                                                                                        |
| users / permissions | members, invitations, roles                                                                                                                  |
| subscriptions       | current subscription, trial status, checkout session                                                                                         |
| work-orders         | list (role-filtered: technicians see assigned), detail, status transitions, evidence                                                         |
| scheduling          | schedule entries, dispatch                                                                                                                   |
| other modules       | CRUD + domain actions per PRD                                                                                                                |
