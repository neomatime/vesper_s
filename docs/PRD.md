# VESPER S — Product Requirements Document

Status: **Draft v0.1** — scaffold phase. Sections marked _To be specified_ need product input.

## 1. Product summary

VESPER S is a commercial SaaS platform from HIMARK for **mining service providers** — the
contractors, workshops and field-service businesses that maintain and repair equipment for
mining operations. It manages the full service lifecycle, from the workshop to the mine site.

VESPER S is a standalone product, separate from **VESPER Mining Operations** and **VESPER Trade**.

## 2. Products in scope

| Product          | Audience                                    | Purpose                                                       |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------- |
| VESPER S Website | Prospects                                   | Product information, pricing, registration, 30-day free trial |
| VESPER S Web     | Owners, administrators, operations managers | Business management                                           |
| VESPER S Mobile  | Technicians, supervisors, field teams       | Job execution in the field                                    |
| VESPER S API     | Web and mobile apps                         | Shared business data, services and permissions                |

Web and mobile share the same business data, backend services and organisation permissions.

## 3. Users and roles

| Role               | Primary app  | Summary                                            |
| ------------------ | ------------ | -------------------------------------------------- |
| Owner              | Web          | Creates the organisation, owns the subscription    |
| Administrator      | Web          | Manages users, roles and settings                  |
| Operations manager | Web          | Runs requests, work orders, dispatch and reporting |
| Supervisor         | Mobile + Web | Oversees field teams, approves completions         |
| Technician         | Mobile       | Executes assigned jobs and captures evidence       |

_To be specified:_ detailed permission matrix per role and module (see Security-and-Access.md).

## 4. Web modules (operational sidebar)

- **Overview** — Overview
- **Operations** — Service Requests, Work Orders, Dispatch & Scheduling, Field Teams, Equipment & Repairs
- **Business** — Quotations, Service Agreements, Invoices & Payments, Customers
- **Resources** — Technicians, Inventory & Spare Parts, Workshops, Service Providers
- **Intelligence** — Performance, SLA & Compliance, Reports

Account pages — **My Profile, Settings, Activity History, Billing** — are reached through the
user menu, not the operational sidebar.

## 5. Mobile capabilities

Home, Jobs, Schedule and More tabs; work-order detail; inspections; time tracking; parts and
materials; photos and evidence; job completion; notifications; supervisor views; offline capture
with synchronisation.

## 6. Commercial model

- Organisation-level **30-day free trial**, starting when the organisation is created.
- Subscription plans (working names: Starter, Team, Business, Enterprise). **Prices are held in
  billing-provider configuration and are never hardcoded.**
- _To be specified:_ trial-expiry behaviour (read-only vs locked), plan limits, payment provider,
  currency/VAT handling.

## 7. Non-goals for this phase

- Integration with VESPER Mining Operations or VESPER Trade.
- Microservices or multiple databases.

## 8. Implemented vs planned

Implemented: project scaffolding, route structures, design tokens, health endpoint.
Planned: every business capability above. See README → "Outstanding implementation work".

## 9. Open questions

- _To be specified:_ success metrics, launch markets, localisation, data-retention requirements.
