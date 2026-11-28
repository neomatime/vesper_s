# VESPER S — Application Flow

Status: **Draft v0.1**. Routes below exist as scaffolds; behaviour is planned unless stated.

## 1. Acquisition → trial (website → web)

```
Website (/)  ──Start free trial──▶  Web /sign-up
                                       │ (email/password, Google or Apple)
                                       ▼
                                Web /verify-email
                                       ▼
            Onboarding: /organisation → /business-details → /invite-team → /getting-started
                                       ▼
                                Web /overview  (30-day trial running)
```

- The trial starts when the organisation is created (organisation-level, not per user).
- Website "Sign in" links to Web `/sign-in`.

## 2. Web application

| Route group    | Routes                                                                   | Notes                                   |
| -------------- | ------------------------------------------------------------------------ | --------------------------------------- |
| `(auth)`       | `/sign-in`, `/sign-up`, `/forgot-password`, `/verify-email`              | Split-screen layout                     |
| `(onboarding)` | `/organisation`, `/business-details`, `/invite-team`, `/getting-started` | Stepper layout                          |
| `(dashboard)`  | 17 module routes (see PRD §4)                                            | Floating top bar + operational sidebar  |
| `(account)`    | `/my-profile`, `/settings`, `/activity-history`, `/billing`              | Reached from user menu; account sidebar |

`/` redirects to `/sign-in` (will route signed-in members to `/overview`, or to onboarding if
incomplete, once sessions exist).

## 3. Mobile application

```
_layout (Stack)
├── (auth)/sign-in
├── (tabs)  Home · Jobs · Schedule · More
└── work-orders/[id]   (pushed from Jobs)
```

Planned technician flow: sign in → Jobs (assigned work orders, available offline) → work-order
detail → inspections / time / parts / photos → complete job → sync → supervisor/office approval.

## 4. Shared work-order lifecycle

`new → scheduled → in_progress ⇄ awaiting_parts → awaiting_approval → completed → closed`

_To be specified:_ allowed transitions per role, who can reopen, SLA clock rules.

## 5. Trial and subscription states

`trialing → active` (payment added) · `trialing → expired` (no payment) · `active → past_due →
cancelled`. _To be specified:_ what each state permits in web and mobile.
