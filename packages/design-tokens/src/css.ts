import { colors, radii, semantic, shadows, typography } from './index.js';

const kebab = (value: string) => value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/**
 * Builds a Tailwind CSS v4 `@theme` block from the design tokens so that the web
 * applications get utilities such as `bg-brand-700`, `text-charcoal-900`,
 * `border-border` and `shadow-floating` without duplicating values.
 */
export function buildTailwindTheme(): string {
  const lines: string[] = [];
  const add = (name: string, value: string | number) => lines.push(`  --${name}: ${value};`);

  for (const [scale, values] of Object.entries({
    brand: colors.brand,
    mineral: colors.mineral,
    charcoal: colors.charcoal,
  })) {
    for (const [step, value] of Object.entries(values)) add(`color-${scale}-${step}`, value);
  }
  for (const [name, value] of Object.entries(colors.status)) add(`color-${kebab(name)}`, value);
  for (const [name, value] of Object.entries(semantic)) add(`color-${kebab(name)}`, value);

  add('font-sans', typography.fontFamily.sans);
  add('font-mono', typography.fontFamily.mono);
  add('font-weight-heading', typography.fontWeight.heading);

  for (const [name, value] of Object.entries(radii)) add(`radius-${name}`, `${value}px`);
  for (const [name, value] of Object.entries(shadows)) add(`shadow-${name}`, value);

  return [
    '/* Generated from @vesper-s/design-tokens — do not edit by hand. */',
    '@theme {',
    ...lines,
    '}',
    '',
  ].join('\n');
}
