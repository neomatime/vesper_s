# Web — features

One folder per business capability (`work-orders/`, `quotations/`, `inventory/`, …), each
exporting a client page component. Route files in `src/app` stay thin: they set metadata
and render the feature page inside `<Suspense>`.

## Data

The API does not expose these resources yet, so the app runs on a **demonstration data
service** in `src/data/`:

- `types.ts` — the domain model (the contract the API will return).
- `seed.ts` — clearly fictional sample organisations, people and records.
- `store.ts` — one immutable snapshot persisted to `localStorage`
  (`vesper-s:demo:v1`), read with `useDatabase()`; every write goes through `commit()`,
  which also records an Activity entry.
- `actions.ts` — every create/update/workflow action, with business rules (lifecycles,
  void-only invoices and payments, append-only stock ledger, no self role changes).
- `selectors.ts` — derived values (totals, stock on hand, SLA state, alerts). Derived
  values are never stored.

To connect the backend, replace the bodies in `actions.ts` with `@vesper-s/api-client`
calls and back `useDatabase()` with a query cache; pages only depend on those two.

Permissions checked in the browser are a usability aid only — the API must enforce
authorisation.

## Conventions

- Detail and create panels are URL-driven: `?open=<id>`, `?new=1`, `?tab=edit`
  (`usePanelParams()`), so any page can deep-link into a record.
- Use `useNow()` for the current time inside components (keeps renders pure).
- Use the shared UI kit in `src/components/ui` (VESPER-styled `Select` and `DatePicker`,
  never native dropdowns or date inputs).
