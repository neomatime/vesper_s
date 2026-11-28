# database

VESPER S uses **one PostgreSQL database** shared by the API for every organisation. Database
integration has **not** been implemented yet — there is no schema, migration tool or seed data.

| Folder        | Will contain                                                                     |
| ------------- | -------------------------------------------------------------------------------- |
| `schema/`     | Table definitions (source of truth for the data model in docs/Backend-Schema.md) |
| `migrations/` | Ordered, forward-only migrations generated from `schema/`                        |
| `seeds/`      | Development-only seed data (never production customer data)                      |
| `policies/`   | Row-level security (RLS) policies enforcing organisation isolation               |

Ground rules for the implementation phase:

1. Every tenant-owned table has a non-null `organisation_id` foreign key.
2. Organisation isolation is enforced twice: in the API query layer **and** by PostgreSQL RLS.
3. The ORM / migration tool is to be selected and recorded in docs/TRD.md before work starts.
4. No separate databases per app or per module.
