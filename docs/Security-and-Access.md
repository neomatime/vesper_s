# VESPER S — Security and Access

Status: **Draft v0.1**. Nothing in this document is implemented yet unless marked.

## 1. Authentication (planned)

- Methods: **email + password**, **Google**, **Sign in with Apple** (required on iOS when other
  social sign-in is offered).
- Email verification before an organisation becomes active.
- Password policy: minimum 12 characters (encoded in `@vesper-s/validation`); breached-password
  screening _to be specified_.
- Sessions: web via HttpOnly, Secure, SameSite cookies; mobile via short-lived access token plus
  refresh token in secure storage. _To be specified:_ token lifetimes, MFA.
- Implemented today: forms and buttons are **disabled scaffolds** — no credentials are sent.

## 2. Multi-organisation access

- A user may belong to several organisations; every request acts in exactly one organisation
  (`RequestContext { userId, organisationId, role }` in `@vesper-s/shared-types`).
- Organisation switching re-scopes the session.

## 3. Organisation-level data isolation (defence in depth)

1. **API layer** — every repository query is filtered by the request's `organisationId`; IDs
   from clients are never trusted to imply tenancy.
2. **Database layer** — PostgreSQL row-level security on every tenant table, keyed on a
   per-transaction `app.organisation_id` setting (policies in `database/policies/`).
3. **Tests** — cross-tenant access tests are mandatory for each module.

## 4. Role-based access

Roles: `owner`, `administrator`, `operations_manager`, `supervisor`, `technician`.
Only one owner per organisation (enforced in the invite schema).

_To be specified:_ permission matrix (module × action × role). Proposed starting point:

| Capability             | Owner | Admin | Ops manager | Supervisor | Technician    |
| ---------------------- | ----- | ----- | ----------- | ---------- | ------------- |
| Billing & subscription | ✓     | —     | —           | —          | —             |
| Users & roles          | ✓     | ✓     | —           | —          | —             |
| Work orders (all)      | ✓     | ✓     | ✓           | team       | assigned only |

## 5. Other controls (planned)

Audit logging of security-relevant actions; rate limiting (`@nestjs/throttler`) on auth endpoints;
CORS restricted to known origins (**implemented** via `API_CORS_ORIGINS`); secrets only in
environment/secret stores (**implemented**: `.env*` git-ignored, `.env.example` holds no secrets);
encrypted evidence storage with signed URLs; POPIA compliance review.
