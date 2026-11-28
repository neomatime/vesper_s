# infrastructure

Deployment and environment infrastructure for VESPER S. **Nothing is provisioned yet.**

Target topology (to be confirmed in docs/TRD.md):

| Component                | Runtime                         | Notes                                                               |
| ------------------------ | ------------------------------- | ------------------------------------------------------------------- |
| Website (`apps/website`) | Static/edge hosting for Next.js | Public, indexable                                                   |
| Web app (`apps/web`)     | Next.js hosting                 | Not indexed; talks only to the API                                  |
| API (`apps/api`)         | Node.js container/service       | Single service — no microservices                                   |
| Database                 | Managed PostgreSQL              | **One** database for all of VESPER S, isolated by `organisation_id` |
| Object storage           | S3-compatible bucket            | Photos and completion evidence                                      |
| Mobile (`apps/mobile`)   | EAS Build / app stores          | Android and iOS                                                     |

Environments: `development` (local), `staging`, `production`. Secrets are held in the
hosting provider's secret store, never in this repository.

Planned contents of this folder: infrastructure-as-code, container definitions for the API,
and a local `docker-compose` for PostgreSQL.
