import { describe, expect, it } from 'vitest';
import { BURGUNDY_GOLD, IVORY_GOLD, THEME_TOKEN_KEYS, TYPOGRAPHY_PRESETS } from '../../src/data/themePresets';
import {
  applyCustomColor,
  applyPalettePreset,
  applyTypographyPreset,
  contrastRatio,
  resolveEnvelope,
  resolvePaperTexture,
  resolveTemplate,
  resolveTypography,
  themeWarnings,
  toCssVars,
  toSafeHex,
  tokensForPreset,
} from '../../src/lib/theme';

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

describe('design resolvers', () => {
  it('falls back to the classic defaults when fields are missing or unknown', () => {
    expect(resolveTemplate({})).toBe('clasica');
    expect(resolveTemplate({ template: 'editorial' })).toBe('editorial');
    expect(resolveTemplate({ template: 'nope' as never })).toBe('clasica');

    expect(resolvePaperTexture({})).toBe('ninguna');
    expect(resolvePaperTexture({ paperTexture: 'glitter' })).toBe('glitter');
    expect(resolvePaperTexture({ paperTexture: 'nope' as never })).toBe('ninguna');

    expect(resolveEnvelope({})).toBe('sin-sobre');
    expect(resolveEnvelope({ envelope: 'con-sobre' })).toBe('con-sobre');
    expect(resolveEnvelope({ envelope: 'nope' as never })).toBe('sin-sobre');

    expect(resolveTypography({})).toBe('clasica');
    expect(resolveTypography({ typography: 'moderna' })).toBe('moderna');
    expect(resolveTypography({ typography: 'custom' })).toBe('custom');
    expect(resolveTypography({ typography: 'nope' as never })).toBe('clasica');
  });
});

describe('palette, typography and custom colors', () => {
  it('changes only colors when switching palette and keeps the chosen typography', () => {
    const editorial = applyTypographyPreset(IVORY_GOLD, 'editorial');
    const next = applyPalettePreset(editorial, 'burgundy-gold');
    expect(next.primary).toBe(BURGUNDY_GOLD.primary);
    expect(next.bg).toBe(BURGUNDY_GOLD.bg);
    expect(next.text).toBe(BURGUNDY_GOLD.text);
    expect(next.fontDisplay).toBe('"Playfair Display", Georgia, serif');
    expect(next.fontBody).toBe('"Jost", "Segoe UI", sans-serif');
    expect(editorial.primary).toBe(IVORY_GOLD.primary);
  });

  it('applies typography fonts without touching colors', () => {
    const next = applyTypographyPreset(IVORY_GOLD, 'moderna');
    expect(next.fontDisplay).toBe(TYPOGRAPHY_PRESETS.moderna.fontDisplay);
    expect(next.fontBody).toBe(TYPOGRAPHY_PRESETS.moderna.fontBody);
    expect(next.bg).toBe(IVORY_GOLD.bg);
    expect(next.primary).toBe(IVORY_GOLD.primary);
  });

  it('converts color inputs to safe hex values', () => {
    expect(toSafeHex('#abc', '#000000')).toBe('#AABBCC');
    expect(toSafeHex(' #8a6a2f ', '#000000')).toBe('#8A6A2F');
    expect(toSafeHex('rgba(43, 33, 24, 0.04)', '#123456')).toBe('#123456');
    expect(toSafeHex('not-a-color', '#abcdef')).toBe('#ABCDEF');
  });

  it('re-derives dependent tokens when the background changes', () => {
    const next = applyCustomColor(IVORY_GOLD, 'bg', '#FFEEDD');
    expect(next.bg).toBe('#FFEEDD');
    expect(next.bgWarm).toBe('#F2E2D1');
    expect(next.text).toBe(IVORY_GOLD.text);
    expect(next.fontDisplay).toBe(IVORY_GOLD.fontDisplay);
    expect(IVORY_GOLD.bg).toBe('#FBF6EC');
  });

  it('re-derives muted text, borders and surfaces when text changes', () => {
    const next = applyCustomColor(IVORY_GOLD, 'text', '#112233');
    expect(next.text).toBe('#112233');
    expect(next.surface).toBe('rgba(17, 34, 51, 0.04)');
    expect(next.surfaceStrong).toBe('rgba(17, 34, 51, 0.075)');
    expect(next.border).toBe('rgba(17, 34, 51, 0.14)');
    expect(next.borderStrong).toBe('rgba(17, 34, 51, 0.26)');
    expect(next.textMuted).toBe('rgba(17, 34, 51, 0.74)');
    expect(next.textSubtle).toBe('rgba(17, 34, 51, 0.52)');
  });

  it('re-derives glow tokens from primary and accent, and falls back on invalid input', () => {
    const primary = applyCustomColor(IVORY_GOLD, 'primary', '#224466');
    expect(primary.primary).toBe('#224466');
    expect(primary.glowPrimary).toBe('rgba(34, 68, 102, 0.22)');

    const accent = applyCustomColor(IVORY_GOLD, 'accent', '#335577');
    expect(accent.accent).toBe('#335577');
    expect(accent.glowAccent).toBe('rgba(51, 85, 119, 0.16)');

    const gold = applyCustomColor(IVORY_GOLD, 'gold', '#AA8800');
    expect(gold.gold).toBe('#AA8800');

    const invalid = applyCustomColor(IVORY_GOLD, 'primary', 'not-a-color');
    expect(invalid.primary).toBe('#8A6A2F');
    expect(invalid.glowPrimary).toBe('rgba(138, 106, 47, 0.22)');
  });
});
