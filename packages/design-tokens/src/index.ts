/**
 * VESPER S design tokens — the single source of truth for brand values shared by the
 * website, web application and mobile application.
 *
 * Visual direction: emerald-green accents, white and mineral-white surfaces, charcoal
 * typography, lightweight headings, subtle borders and shadows. Blue is intentionally
 * absent from the palette and must not be introduced as a primary colour.
 */

export const colors = {
  /** Emerald — primary brand accent. `brand[700]` is the default action colour. */
  brand: {
    50: '#ECF6F0',
    100: '#D2ECDC',
    200: '#A6D8BA',
    300: '#6FBE91',
    400: '#3A9F67',
    500: '#1B874D',
    600: '#11733F',
    700: '#0C6235',
    800: '#0A4E2B',
    900: '#083D22',
    950: '#042414',
  },
  /** Mineral white — page and surface backgrounds, borders. */
  mineral: {
    0: '#FFFFFF',
    50: '#F7F8F6',
    100: '#F0F2EF',
    200: '#E4E7E3',
    300: '#D0D5CF',
  },
  /** Charcoal — typography and neutral UI. */
  charcoal: {
    300: '#A9AFAA',
    400: '#8A918C',
    500: '#6B716D',
    600: '#4C524E',
    700: '#353A36',
    800: '#242825',
    900: '#171A18',
  },
  /** Semantic status colours. Informational states use charcoal, never blue. */
  status: {
    success: '#11733F',
    successSurface: '#ECF6F0',
    warning: '#A8640F',
    warningSurface: '#FBF3E6',
    danger: '#B4322A',
    dangerSurface: '#FBECEA',
    info: '#4C524E',
    infoSurface: '#F0F2EF',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: 'Inter, "Helvetica Neue", Arial, system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  /** Headings are deliberately lightweight. */
  fontWeight: {
    heading: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
  },
  /** Font sizes in pixels. */
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 22,
    '2xl': 28,
    '3xl': 36,
    '4xl': 48,
  },
  letterSpacing: {
    wordmark: 6,
    eyebrow: 2,
  },
} as const;

/** Spacing scale in pixels (4px base). */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

/** Corner radii in pixels. */
export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
} as const;

/** CSS box-shadow values — subtle by design. */
export const shadows = {
  subtle: '0 1px 2px rgba(23, 26, 24, 0.04)',
  card: '0 1px 3px rgba(23, 26, 24, 0.06), 0 1px 2px rgba(23, 26, 24, 0.04)',
  floating: '0 10px 30px rgba(23, 26, 24, 0.08), 0 2px 6px rgba(23, 26, 24, 0.04)',
} as const;

/** Semantic aliases used by component libraries on both platforms. */
export const semantic = {
  background: colors.mineral[50],
  surface: colors.mineral[0],
  surfaceMuted: colors.mineral[100],
  border: colors.mineral[200],
  borderStrong: colors.mineral[300],
  text: colors.charcoal[900],
  textMuted: colors.charcoal[500],
  textSubtle: colors.charcoal[400],
  accent: colors.brand[700],
  accentHover: colors.brand[800],
  accentSurface: colors.brand[50],
  onAccent: colors.mineral[0],
} as const;

export const tokens = { colors, typography, spacing, radii, shadows, semantic } as const;

export type DesignTokens = typeof tokens;
export type SemanticColor = keyof typeof semantic;
