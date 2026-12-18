import { describe, expect, it } from 'vitest';
import { darkPalette, lightPalette } from './theme';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const READABLE = 4.5; // WCAG AA for normal text

describe.each([
  ['light', lightPalette],
  ['dark', darkPalette],
])('%s colours are readable', (_name, p) => {
  const tones = ['primary', 'success', 'warning', 'error', 'info'] as const;

  it.each(tones)('%s as text and as a button', (tone) => {
    const { main, contrastText } = p[tone];
    expect(contrast(main, p.background.paper)).toBeGreaterThan(READABLE);
    expect(contrast(main, p.background.default)).toBeGreaterThan(READABLE);
    expect(contrast(contrastText, main)).toBeGreaterThan(READABLE);
  });

  it('text on every background, and on amber', () => {
    for (const text of Object.values(p.text)) {
      for (const bg of Object.values(p.background)) {
        expect(contrast(text, bg)).toBeGreaterThan(READABLE);
      }
    }
    const amber = p.secondary;
    expect(contrast(amber.contrastText, amber.main)).toBeGreaterThan(READABLE);
  });
});
