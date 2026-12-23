import type { CSSProperties } from 'react';
import { THEME_PRESETS } from '../data/themePresets';
import type { ThemePreset, ThemeTokens } from '../types/invitation';

const VAR_MAP: Record<keyof ThemeTokens, string> = {
  primary: '--inv-primary',
  accent: '--inv-accent',
  gold: '--inv-gold',
  bg: '--inv-bg',
  bgWarm: '--inv-bg-warm',
  surface: '--inv-surface',
  surfaceStrong: '--inv-surface-strong',
  border: '--inv-border',
  borderStrong: '--inv-border-strong',
  text: '--inv-text',
  textMuted: '--inv-text-muted',
  textSubtle: '--inv-text-subtle',
  glowPrimary: '--inv-glow-primary',
  glowAccent: '--inv-glow-accent',
  fontDisplay: '--inv-font-display',
  fontBody: '--inv-font-body',
  fontMono: '--inv-font-mono',
};

export function toCssVars(tokens: ThemeTokens): CSSProperties {
  const style: Record<string, string> = { '--inv-canvas-max': '560px' };
  for (const key of Object.keys(VAR_MAP) as (keyof ThemeTokens)[]) {
    style[VAR_MAP[key]] = tokens[key];
  }
  return style as CSSProperties;
}

export function tokensForPreset(preset: ThemePreset, current: ThemeTokens): ThemeTokens {
  if (preset === 'custom') return { ...current };
  return { ...THEME_PRESETS[preset].tokens };
}

type Rgba = { r: number; g: number; b: number; a: number };

function parseColor(input: string): Rgba | null {
  const value = input.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16),
        a: 1,
      };
    }
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: 1,
    };
  }
  const rgbMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(value);
  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
      a: rgbMatch[4] === undefined ? 1 : Number(rgbMatch[4]),
    };
  }
  return null;
}

function relativeLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG contrast ratio between a foreground color (hex / rgb / rgba) and an
 * opaque background. Returns null when either color cannot be parsed.
 */
export function contrastRatio(foreground: string, background: string): number | null {
  const bg = parseColor(background);
  const fg = parseColor(foreground);
  if (!bg || !fg || bg.a < 1) return null;
  const blended = {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
  };
  const l1 = relativeLuminance(blended);
  const l2 = relativeLuminance({ r: bg.r, g: bg.g, b: bg.b });
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 100) / 100;
}

export function themeWarnings(tokens: ThemeTokens): string[] {
  const pairs: Array<[string, string, string]> = [
    ['texto sobre fondo', tokens.text, tokens.bg],
    ['texto atenuado sobre fondo', tokens.textMuted, tokens.bg],
    ['texto sobre fondo cálido', tokens.text, tokens.bgWarm],
  ];
  const warnings: string[] = [];
  for (const [label, fg, bg] of pairs) {
    const ratio = contrastRatio(fg, bg);
    if (ratio !== null && ratio < 4.5) {
      warnings.push(`Contraste insuficiente (${label}): ${ratio.toFixed(1)}:1. Se recomienda al menos 4.5:1.`);
    }
  }
  return warnings;
}
