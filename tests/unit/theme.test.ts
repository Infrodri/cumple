import { describe, expect, it } from 'vitest';
import { BURGUNDY_GOLD, IVORY_GOLD, THEME_TOKEN_KEYS } from '../../src/data/themePresets';
import { contrastRatio, themeWarnings, toCssVars, tokensForPreset } from '../../src/lib/theme';

describe('theme helpers', () => {
  it('maps every token to a --inv-* CSS variable', () => {
    const vars = toCssVars(IVORY_GOLD) as Record<string, string>;
    expect(vars['--inv-canvas-max']).toBe('560px');
    for (const key of THEME_TOKEN_KEYS) {
      expect(vars[`--inv-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`]).toBe(IVORY_GOLD[key]);
    }
  });

  it('switches presets and keeps custom tokens untouched', () => {
    expect(tokensForPreset('burgundy-gold', IVORY_GOLD)).toEqual(BURGUNDY_GOLD);
    const current = { ...IVORY_GOLD, bg: '#FFFFFF' };
    expect(tokensForPreset('custom', current)).toEqual(current);
    expect(tokensForPreset('custom', current)).not.toBe(current);
  });

  it('computes WCAG contrast ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBe(21);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBe(1);
    expect(contrastRatio('rgba(0, 0, 0, 0.5)', '#FFFFFF')).toBeCloseTo(3.95, 1);
    expect(contrastRatio('not-a-color', '#FFFFFF')).toBeNull();
    expect(contrastRatio('#000000', 'rgba(255, 255, 255, 0.5)')).toBeNull();
  });

  it('does not warn on either preset', () => {
    expect(themeWarnings(IVORY_GOLD)).toEqual([]);
    expect(themeWarnings(BURGUNDY_GOLD)).toEqual([]);
  });

  it('warns when custom tokens fail 4.5:1 contrast', () => {
    const warnings = themeWarnings({ ...IVORY_GOLD, text: '#F0E0D0' });
    expect(warnings.length).toBe(2);
    expect(warnings[0]).toContain('Contraste insuficiente');
    expect(warnings[0]).toContain('4.5:1');
    expect(warnings.join(' ')).toContain('texto sobre fondo');
    expect(warnings.join(' ')).toContain('texto sobre fondo cálido');
  });
});
