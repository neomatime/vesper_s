# API — integrations

Adapters for external services. Each integration is wrapped behind an interface owned by
the consuming module so providers can be swapped and faked in tests.

| Integration                                                 | Consumer module         | Status                                                          |
| ----------------------------------------------------------- | ----------------------- | --------------------------------------------------------------- |
| PostgreSQL (single shared database)                         | all                     | Planned — ORM/query layer not yet selected                      |
| Google sign-in (OAuth 2.0 / OIDC)                           | `auth`                  | Planned                                                         |
| Sign in with Apple                                          | `auth`                  | Planned                                                         |
| Transactional email (verification, password reset, invites) | `auth`, `notifications` | Planned — provider not selected                                 |
| Subscription billing provider                               | `subscriptions`         | Planned — provider not selected; prices live in provider config |
| Object storage for photos and evidence                      | `work-orders`           | Planned                                                         |
| Mobile push notifications                                   | `notifications`         | Planned                                                         |

Integration with VESPER Mining Operations and VESPER Trade is out of scope for this phase;
see `integrations/vesper/` at the repository root.
