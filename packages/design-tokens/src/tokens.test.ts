import { describe, expect, it } from 'vitest';
import { buildTailwindTheme } from './css.js';
import { colors, semantic } from './index.js';

const hexToRgb = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

describe('design tokens', () => {
  it('uses an emerald (green-dominant) primary accent, not blue', () => {
    const { r, g, b } = hexToRgb(semantic.accent);
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
  });

  it('keeps every palette colour free of a blue-dominant hue', () => {
    const all = [
      ...Object.values(colors.brand),
      ...Object.values(colors.mineral),
      ...Object.values(colors.charcoal),
      ...Object.values(colors.status),
    ];
    for (const hex of all) {
      const { r, g, b } = hexToRgb(hex);
      const blueDominant = b > r + 24 && b > g + 24;
      expect(blueDominant, `${hex} is blue-dominant`).toBe(false);
    }
  });

  it('generates a Tailwind v4 theme block with brand utilities', () => {
    const css = buildTailwindTheme();
    expect(css).toContain('@theme {');
    expect(css).toContain(`--color-brand-700: ${colors.brand[700]};`);
    expect(css).toContain('--color-accent:');
    expect(css).toContain('--shadow-floating:');
  });
});
