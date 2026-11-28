# VESPER S — Backend Schema (proposed)

Status: **Proposal** — no database exists yet. This is the starting point for `database/schema`.

## 1. Conventions

- PostgreSQL, single database. `snake_case` tables and columns, UUID primary keys.
- Every tenant-owned table: `organisation_id uuid not null references organisations(id)`,
  indexed, and covered by an RLS policy.
- `created_at`, `updated_at` (timestamptz) on all tables; soft-delete only where auditing needs it.
- Money stored as integer minor units plus ISO currency code.

## 2. Core entities

| Table                      | Key columns                                                                     | Notes                                 |
| -------------------------- | ------------------------------------------------------------------------------- | ------------------------------------- |
| `organisations`            | `name`, `slug`                                                                  | Tenant root                           |
| `users`                    | `email` (unique), `full_name`, `email_verified_at`                              | Global identity                       |
| `auth_identities`          | `user_id`, `provider` (`email_password`/`google`/`apple`), `provider_subject`   | One user, many sign-in methods        |
| `organisation_memberships` | `organisation_id`, `user_id`, `role`                                            | Unique (`organisation_id`, `user_id`) |
| `invitations`              | `organisation_id`, `email`, `role`, `expires_at`                                |                                       |
| `subscriptions`            | `organisation_id`, `plan_id`, `status`, `trial_ends_at`, `provider_ref`         | Prices live in billing provider       |
| `audit_logs`               | `organisation_id`, `actor_user_id`, `action`, `entity`, `entity_id`, `metadata` | Append-only                           |

## 3. Operational entities (all organisation-scoped)

| Table                                                          | Purpose                                                                                          |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `customers`, `customer_sites`, `customer_contacts`             | Who and where the provider services                                                              |
| `equipment`                                                    | Customer equipment register                                                                      |
| `service_requests`                                             | Incoming requests                                                                                |
| `work_orders`                                                  | Shared web/mobile work; `status`, `priority`, `due_at`, links to request/customer/site/equipment |
| `work_order_assignments`                                       | Technicians/teams per work order                                                                 |
| `field_teams`, `technicians`                                   | People and teams                                                                                 |
| `schedule_entries`                                             | Dispatch/scheduling                                                                              |
| `inspections`, `time_entries`, `parts_usage`, `evidence_files` | Mobile capture against a work order                                                              |
| `inventory_items`, `stock_movements`                           | Spare parts                                                                                      |
| `workshops`                                                    | Workshop locations                                                                               |
| `service_providers`                                            | Subcontractors                                                                                   |
| `quotations`, `quotation_lines`                                | Quotes                                                                                           |
| `service_agreements`                                           | Contracts and SLA terms                                                                          |
| `invoices`, `invoice_lines`, `payments`                        | Customer billing (separate from VESPER S subscriptions)                                          |

## 4. Offline sync support

`work_orders` and mobile-captured tables carry a `version` (optimistic concurrency) and accept
client-generated UUIDs so offline writes are idempotent. _To be specified:_ change-feed cursor design.

## 5. To be specified

Full column lists, constraints, indexes, retention, reporting views/materialised views.
