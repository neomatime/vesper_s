# VESPER S — Marketing Website

Status: **v0.2 — implemented from the approved designs; content and integrations pending approval.**
Code: `apps/website` (Next.js App Router, Tailwind v4, Lucide). Design references: `public/ui-reference/`.

## 1. Routes

| Route                            | Reference design                                             | Notes                                                                                   |
| -------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `/`                              | VESPER S Mining Management Landing Page                      | Pricing preview reads the central pricing config                                        |
| `/product`                       | VESPER S Mining Operations Platform                          | Six approved modules; Request → Close workflow                                          |
| `/pricing`                       | VESPER S Mining Pricing Page                                 | Monthly/annual toggle, FAQ accordion, sales note                                        |
| `/customers`                     | Trusted by Mining Service Providers                          | Adapted — no fictional logos, stats or testimonials                                     |
| `/resources`                     | VESPER S Mining Resources Hub                                | Typed content; unwritten items show "Coming soon"                                       |
| `/sign-in`                       | Vesper Mining Service Login Split-Screen                     | Honest not-connected state                                                              |
| `/sign-up`                       | VESPER Mining Service Account Creation                       | Organisation sign-up, consent required, no payment details                              |
| `/demo`                          | VESPER Trade "Request a demo" layout, rebranded for VESPER S | Form opens the visitor's email app addressed to the sales inbox; no enquiry backend yet |
| `/legal/terms`, `/legal/privacy` | —                                                            | Placeholders so consent links resolve; not indexed                                      |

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
- **Demo page:** confirm `vesper@himark.co.za` is the right VESPER S enquiry inbox (taken from the
  VESPER Trade design) and that the team can honour "We'll respond within 1 business day".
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

- Dedicated article thumbnails (existing site photography is used for now; the design's
  tablet-in-hand photo is not available).
- Final logo files and favicon (wordmark is rendered in type; icon is an interim SVG).

## 6. Motion and interaction system

No animation library: CSS plus small browser APIs. Tokens and presets live in
`apps/website/src/app/motion.css`; behaviour in `src/components/motion/`.

| Preset            | Where                                                                | Implementation                                                                                  |
| ----------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `pageEnter`       | Every navigation, including between route groups                     | React `<ViewTransition>` in `app/template.tsx` and each group's `template.tsx`; header anchored |
| `fadeUp`          | Section headings, CTA bands, single blocks (`data-reveal`)           | IntersectionObserver + Web Animations API, once only                                            |
| `staggerChildren` | Card grids, lists (`data-reveal-stagger`)                            | 70 ms per item, capped at 5 steps                                                               |
| `softScale`       | Diagonal-cut photography (`data-reveal="soft"`)                      | Image settles from 1.03 → 1                                                                     |
| Hero entrance     | Every hero (`data-hero-step`, `data-hero-media`, `data-hero-device`) | CSS, 80 ms steps, runs at first paint                                                           |
| `hoverLift`       | Buttons, linked cards, pricing cards                                 | 1–2 px rise + shadow, press scale 0.98                                                          |
| `accordionExpand` | Pricing FAQ                                                          | `::details-content` + `interpolate-size` (snaps in older browsers)                              |

Tokens: fast 150 ms · standard 240 ms · reveal 520 ms · stagger 70 ms · ease-out
`cubic-bezier(0.22, 1, 0.36, 1)`.

Safeguards:

- `prefers-reduced-motion: reduce` — nothing is hidden, reveals and page transitions are off.
- Content is only hidden for reveal when JS has flagged `html.js` before paint, and a CSS
  fallback reveals everything after 3 s if scripts fail.
- Reveals use the Web Animations API rather than DOM attributes, so server-rendered markup
  is never modified before React hydrates.
- `data-scroll-behavior="smooth"` lets Next.js jump instantly to the top on navigation while
  in-page anchors scroll smoothly. Focus moves to the visible `#main` after navigation.
- Loading indicators appear only for real requests (auth submit, OAuth hand-off). The site
  has no asynchronously loaded content, so no skeletons are used.
