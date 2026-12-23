import type { CSSProperties } from 'react';
import { THEME_PRESETS, TYPOGRAPHY_PRESETS } from '../data/themePresets';
import type {
  EnvelopeOption,
  PaperTextureId,
  TemplateId,
  ThemePreset,
  ThemeTokens,
  TypographyId,
} from '../types/invitation';

export type CustomColorKey = 'bg' | 'primary' | 'accent' | 'text' | 'gold';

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

const TEMPLATE_IDS: TemplateId[] = ['clasica', 'editorial', 'minimal'];
const PAPER_TEXTURE_IDS: PaperTextureId[] = ['ninguna', 'ruido', 'puntos', 'acuarela', 'glitter'];

export function resolveTemplate(theme: { template?: TemplateId }): TemplateId {
  return theme.template && TEMPLATE_IDS.includes(theme.template) ? theme.template : 'clasica';
}

export function resolveTypography(theme: { typography?: TypographyId }): TypographyId {
  if (
    theme.typography &&
    theme.typography !== 'custom' &&
    Object.prototype.hasOwnProperty.call(TYPOGRAPHY_PRESETS, theme.typography)
  ) {
    return theme.typography;
  }
  return theme.typography === 'custom' ? 'custom' : 'clasica';
}

export function resolvePaperTexture(theme: { paperTexture?: PaperTextureId }): PaperTextureId {
  return theme.paperTexture && PAPER_TEXTURE_IDS.includes(theme.paperTexture) ? theme.paperTexture : 'ninguna';
}

export function resolveEnvelope(theme: { envelope?: EnvelopeOption }): EnvelopeOption {
  return theme.envelope === 'con-sobre' ? 'con-sobre' : 'sin-sobre';
}

/** Changes only the palette colors and keeps the selected typography. */
export function applyPalettePreset(current: ThemeTokens, preset: Exclude<ThemePreset, 'custom'>): ThemeTokens {
  const next = { ...THEME_PRESETS[preset].tokens };
  return {
    ...next,
    fontDisplay: current.fontDisplay,
    fontBody: current.fontBody,
    fontMono: current.fontMono,
  };
}

export function applyTypographyPreset(
  current: ThemeTokens,
  typography: Exclude<TypographyId, 'custom'>,
): ThemeTokens {
  const preset = TYPOGRAPHY_PRESETS[typography];
  return {
    ...current,
    fontDisplay: preset.fontDisplay,
    fontBody: preset.fontBody,
  };
}

function toRgb(value: string): { r: number; g: number; b: number } | null {
  const trimmed = value.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (!hexMatch) return null;
  const raw = hexMatch[1].length === 3 ? hexMatch[1].split('').map((c) => c + c).join('') : hexMatch[1];
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

function rgbaFromHex(hex: string, alpha: number): string {
  const rgb = toRgb(hex);
  if (!rgb) return `rgba(0, 0, 0, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function mixHex(from: string, to: string, weight: number): string {
  const a = toRgb(from);
  const b = toRgb(to);
  if (!a || !b) return from;
  const mix = (x: number, y: number) => x * (1 - weight) + y * weight;
  return toHex({ r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b) });
}

/** A value safe for a native `<input type="color">`, falling back when a token is rgba or malformed. */
export function toSafeHex(value: string, fallback: string): string {
  const rgb = toRgb(value);
  return rgb ? toHex(rgb) : fallback.toUpperCase();
}

/**
 * Applies one of the five host-facing custom colors and re-derives the
 * dependent surface, border, muted-text, warm-background and glow tokens.
 */
export function applyCustomColor(tokens: ThemeTokens, key: CustomColorKey, value: string): ThemeTokens {
  const fallback = toSafeHex(tokens[key], '#000000');
  const hex = toSafeHex(value, fallback);
  const next: ThemeTokens = { ...tokens, [key]: hex };
  const bg = toSafeHex(next.bg, '#FBF6EC');
  const text = toSafeHex(next.text, '#2B2118');
  const primary = toSafeHex(next.primary, '#8A6A2F');
  const accent = toSafeHex(next.accent, '#6E5320');

  next.bgWarm = mixHex(bg, text, 0.06);
  next.surface = rgbaFromHex(text, 0.04);
  next.surfaceStrong = rgbaFromHex(text, 0.075);
  next.border = rgbaFromHex(text, 0.14);
  next.borderStrong = rgbaFromHex(text, 0.26);
  next.textMuted = rgbaFromHex(text, 0.74);
  next.textSubtle = rgbaFromHex(text, 0.52);
  next.glowPrimary = rgbaFromHex(primary, 0.22);
  next.glowAccent = rgbaFromHex(accent, 0.16);
  return next;
}
