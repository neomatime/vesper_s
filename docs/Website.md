# VESPER S — Marketing Website

Status: **v0.2 — implemented from the approved designs; content and integrations pending approval.**
Code: `apps/website` (Next.js App Router, Tailwind v4, Lucide). Design references: `public/ui-reference/`.

## 1. Routes

| Route                            | Reference design                         | Notes                                                      |
| -------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| `/`                              | VESPER S Mining Management Landing Page  | Pricing preview reads the central pricing config           |
| `/product`                       | VESPER S Mining Operations Platform      | Six approved modules; Request → Close workflow             |
| `/pricing`                       | VESPER S Mining Pricing Page             | Monthly/annual toggle, FAQ accordion, sales note           |
| `/customers`                     | Trusted by Mining Service Providers      | Adapted — no fictional logos, stats or testimonials        |
| `/resources`                     | VESPER S Mining Resources Hub            | Typed content; unwritten items show "Coming soon"          |
| `/sign-in`                       | Vesper Mining Service Login Split-Screen | Honest not-connected state                                 |
| `/sign-up`                       | VESPER Mining Service Account Creation   | Organisation sign-up, consent required, no payment details |
| `/legal/terms`, `/legal/privacy` | —                                        | Placeholders so consent links resolve; not indexed         |

## 2. Where things live

| Concern                  | File                                                                  |
| ------------------------ | --------------------------------------------------------------------- |
| Plan prices and features | `src/config/pricing.ts` (**single source**)                           |
| Navigation, URLs, sales  | `src/config/site.ts`                                                  |
| Resource library         | `src/content/resources.ts`                                            |
| Auth integration         | `src/lib/auth-client.ts`                                              |
| Images                   | `src/lib/images.ts` ← `scripts/prepare-images.mjs` ← `/public/assets` |

## 3. Requiring business / legal approval before public release

- **Prices.** The homepage design (R349 / R999 / R2,499) and pricing design (R1,499 / R3,999 /
  R7,999) conflict. The preview uses R349 / R999 / R2,499 / Custom, marked **provisional**
  (an on-page notice shows until `pricingConfig.status = 'approved'`). Also confirm: 10% annual
  discount, user limits, plan features, VAT treatment, and the plan name "Business" (the pricing
  design calls it "Growth").
- **Pricing FAQ answers** (plan changes, trial support).
- **Marketing claims:** "No credit card required", "Full access", "Set up in minutes", "Fast setup",
  "Secure cloud platform", "Dedicated success support", support levels per plan.
- **Terms of Service and Privacy Policy** (POPIA) — placeholders only.
- **Customers page** — publish logos, statistics or testimonials only with customer consent.

## 4. Integrations still required

| Capability             | Needed                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| Email/password sign-in | API `POST /api/v1/auth/sign-in`, session cookie, then `NEXT_PUBLIC_AUTH_ENABLED=true`            |
| Organisation sign-up   | API `POST /api/v1/auth/sign-up` creating organisation + administrator + organisation-level trial |
| Google / Apple         | Official OAuth/OIDC via API `GET /api/v1/auth/{google,apple}`, provider credentials, flags       |
| Demo / sales enquiries | No enquiry mechanism exists; set `NEXT_PUBLIC_SALES_EMAIL` or build an enquiry form              |
| Resources              | Write content, add `href`/files, set `status: 'published'`                                       |
| Product overview video | None exists; "Product overview" links to `/product`                                              |

## 5. Missing image assets

- Technician working on machinery (Customers "stories" image in the design) — service-vehicle
  photo used instead.
- Article thumbnails for the resources list.
- Final logo files and favicon (wordmark is rendered in type; icon is an interim SVG).
