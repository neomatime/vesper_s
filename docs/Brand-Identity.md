# VESPER S — Brand Identity

Status: **v0.1** — derived from the approved VESPER S UI reference designs
(`../public/ui-reference/` beside this repository).

## 1. Visual direction

- Emerald-green accents; white and mineral-white backgrounds; charcoal typography.
- Lightweight (300) headings; generous whitespace.
- Floating navigation (rounded, bordered, softly shadowed bars and sidebars).
- Subtle borders and shadows; minimalist enterprise components.
- **Blue is not a VESPER S colour.** Informational states use charcoal neutrals.

## 2. Tokens (implemented)

Single source of truth: `packages/design-tokens/src/index.ts`.

| Token                           | Value     | Use                                |
| ------------------------------- | --------- | ---------------------------------- |
| `brand.700` / `semantic.accent` | `#0C6235` | Primary actions, active navigation |
| `brand.50` / `accentSurface`    | `#ECF6F0` | Active item backgrounds            |
| `mineral.50` / `background`     | `#F7F8F6` | App background                     |
| `mineral.0` / `surface`         | `#FFFFFF` | Cards, bars                        |
| `mineral.200` / `border`        | `#E4E7E3` | Borders                            |
| `charcoal.900` / `text`         | `#171A18` | Body text                          |
| `charcoal.500` / `textMuted`    | `#6B716D` | Secondary text                     |

- Web: Tailwind v4 theme generated to `@vesper-s/design-tokens/theme.css` (utilities such as
  `bg-accent`, `text-text-muted`, `border-border`, `shadow-floating`).
- Mobile: imported directly from `@vesper-s/design-tokens` and `@vesper-s/ui-mobile`.
- A unit test fails if a blue-dominant colour is added to the palette.

## 3. Logo

Wordmark lock-up: spaced "VESPER" + emerald square "S", optionally followed by
"Mining Service Providers". Currently rendered in type (`Wordmark` in `@vesper-s/ui-web`).

Web icon (approved): the emerald V on a mineral-white rounded square —
`public/assets/VESPER S Web Icon.webp`. `node scripts/generate-icons.mjs` produces the
browser icon (512px), Apple touch icon (180px, opaque) and `favicon.ico` (16/32/48px) for
the website and web app.

_To be specified:_ final vector logo files, mobile app icon and splash artwork (the mobile app still
uses Expo placeholder icons), typography decision — the website uses Figtree (light headings) to match the approved designs; the web app still uses Inter and should be aligned once the brand font is confirmed.
