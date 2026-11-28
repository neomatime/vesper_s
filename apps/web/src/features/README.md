# Web — features

One folder per business capability (for example `work-orders/`, `quotations/`), holding
that capability's components, data hooks and API calls. Route files in `src/app` stay thin
and compose features.

Conventions:

- Data access goes through `src/services/api.ts` (`@vesper-s/api-client`), never `fetch` directly.
- Input validation uses `@vesper-s/validation` so web, mobile and API agree.
- Shared domain types come from `@vesper-s/shared-types`.

No features are implemented yet; see the README "Outstanding implementation work".
