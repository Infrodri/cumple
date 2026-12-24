import type {
  EnvelopeOption,
  EventType,
  PaperTextureId,
  TemplateId,
  ThemePreset,
  ThemeTokens,
  TypographyId,
} from '../types/invitation';

export const IVORY_GOLD: ThemeTokens = {
  primary: '#8A6A2F',
  accent: '#6E5320',
  gold: '#8A6A2F',
  bg: '#FBF6EC',
  bgWarm: '#F4EAD8',
  surface: 'rgba(43, 33, 24, 0.035)',
  surfaceStrong: 'rgba(43, 33, 24, 0.07)',
  border: 'rgba(43, 33, 24, 0.14)',
  borderStrong: 'rgba(43, 33, 24, 0.26)',
  text: '#2B2118',
  textMuted: 'rgba(43, 33, 24, 0.74)',
  textSubtle: 'rgba(43, 33, 24, 0.52)',
  glowPrimary: 'rgba(184, 137, 59, 0.22)',
  glowAccent: 'rgba(138, 106, 47, 0.16)',
  fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
  fontBody: '"Raleway", "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};

export const BURGUNDY_GOLD: ThemeTokens = {
  primary: '#7B1E3A',
  accent: '#5C1226',
  gold: '#C9A961',
  bg: '#1A0B12',
  bgWarm: 'rgb(31, 14, 23)',
  surface: 'rgba(255, 252, 248, 0.035)',
  surfaceStrong: 'rgba(255, 252, 248, 0.075)',
  border: 'rgba(255, 252, 248, 0.10)',
  borderStrong: 'rgba(255, 252, 248, 0.18)',
  text: '#F5E6C8',
  textMuted: 'rgba(245, 230, 200, 0.72)',
  textSubtle: 'rgba(245, 230, 200, 0.45)',
  glowPrimary: 'rgba(123, 30, 58, 0.35)',
  glowAccent: 'rgba(92, 18, 38, 0.30)',
  fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
  fontBody: '"Raleway", "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};

export const SAGE_GOLD: ThemeTokens = {
  primary: '#55705A',
  accent: '#3F5645',
  gold: '#7A6634',
  bg: '#F4F6EF',
  bgWarm: '#E8EDDF',
  surface: 'rgba(34, 44, 36, 0.04)',
  surfaceStrong: 'rgba(34, 44, 36, 0.075)',
  border: 'rgba(34, 44, 36, 0.14)',
  borderStrong: 'rgba(34, 44, 36, 0.26)',
  text: '#243028',
  textMuted: 'rgba(36, 48, 40, 0.74)',
  textSubtle: 'rgba(36, 48, 40, 0.52)',
  glowPrimary: 'rgba(85, 112, 90, 0.22)',
  glowAccent: 'rgba(122, 102, 52, 0.18)',
  fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
  fontBody: '"Raleway", "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};

export const MIDNIGHT_GOLD: ThemeTokens = {
  primary: '#D4B26A',
  accent: '#E3C583',
  gold: '#D4B26A',
  bg: '#0D1522',
  bgWarm: '#131E30',
  surface: 'rgba(246, 239, 225, 0.045)',
  surfaceStrong: 'rgba(246, 239, 225, 0.085)',
  border: 'rgba(246, 239, 225, 0.10)',
  borderStrong: 'rgba(246, 239, 225, 0.20)',
  text: '#F5EDE0',
  textMuted: 'rgba(245, 237, 224, 0.76)',
  textSubtle: 'rgba(245, 237, 224, 0.50)',
  glowPrimary: 'rgba(212, 178, 106, 0.18)',
  glowAccent: 'rgba(80, 110, 170, 0.24)',
  fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
  fontBody: '"Raleway", "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};

export const BLUSH_GOLD: ThemeTokens = {
  primary: '#9B4D5A',
  accent: '#7C3443',
  gold: '#8A5A3C',
  bg: '#FCF2F1',
  bgWarm: '#F5E2E0',
  surface: 'rgba(58, 34, 39, 0.035)',
  surfaceStrong: 'rgba(58, 34, 39, 0.07)',
  border: 'rgba(58, 34, 39, 0.14)',
  borderStrong: 'rgba(58, 34, 39, 0.25)',
  text: '#3A2227',
  textMuted: 'rgba(58, 34, 39, 0.74)',
  textSubtle: 'rgba(58, 34, 39, 0.52)',
  glowPrimary: 'rgba(155, 77, 90, 0.18)',
  glowAccent: 'rgba(138, 90, 60, 0.16)',
  fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
  fontBody: '"Raleway", "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};

export const TERRACOTTA_GOLD: ThemeTokens = {
  primary: '#A24E2C',
  accent: '#7D361D',
  gold: '#8A5524',
  bg: '#FAF1E7',
  bgWarm: '#F2E2D1',
  surface: 'rgba(53, 35, 26, 0.035)',
  surfaceStrong: 'rgba(53, 35, 26, 0.07)',
  border: 'rgba(53, 35, 26, 0.14)',
  borderStrong: 'rgba(53, 35, 26, 0.25)',
  text: '#35231A',
  textMuted: 'rgba(53, 35, 26, 0.74)',
  textSubtle: 'rgba(53, 35, 26, 0.52)',
  glowPrimary: 'rgba(162, 78, 44, 0.20)',
  glowAccent: 'rgba(138, 85, 36, 0.18)',
  fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
  fontBody: '"Raleway", "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};

export const THEME_PRESETS: Record<Exclude<ThemePreset, 'custom'>, { label: string; tokens: ThemeTokens }> = {
  'ivory-gold': { label: 'Marfil y dorado', tokens: IVORY_GOLD },
  'burgundy-gold': { label: 'Borgoña y dorado', tokens: BURGUNDY_GOLD },
  'sage-gold': { label: 'Salvia y oro', tokens: SAGE_GOLD },
  'midnight-gold': { label: 'Noche y oro', tokens: MIDNIGHT_GOLD },
  'blush-gold': { label: 'Rosa empolvado', tokens: BLUSH_GOLD },
  'terracotta-gold': { label: 'Terracota y arena', tokens: TERRACOTTA_GOLD },
};

export const PALETTE_OPTIONS: Array<{
  id: Exclude<ThemePreset, 'custom'>;
  label: string;
  description: string;
}> = [
  { id: 'ivory-gold', label: 'Marfil y oro', description: 'Clásico y luminoso' },
  { id: 'burgundy-gold', label: 'Borgoña y oro', description: 'Íntimo y nocturno' },
  { id: 'sage-gold', label: 'Salvia y oro', description: 'Natural y sereno' },
  { id: 'midnight-gold', label: 'Noche y oro', description: 'Profundo y elegante' },
  { id: 'blush-gold', label: 'Rosa empolvado', description: 'Suave y romántico' },
  { id: 'terracotta-gold', label: 'Terracota y arena', description: 'Cálido y terrenal' },
];

export const TEMPLATE_OPTIONS: Array<{ id: TemplateId; label: string; description: string }> = [
  { id: 'clasica', label: 'Clásica', description: 'Centrada y ceremonial' },
  { id: 'editorial', label: 'Editorial', description: 'Amplia, alineada a la izquierda' },
  { id: 'minimal', label: 'Minimal', description: 'Líneas limpias y aire' },
];

export const TYPOGRAPHY_PRESETS: Record<
  Exclude<TypographyId, 'custom'>,
  { label: string; description: string; fontDisplay: string; fontBody: string }
> = {
  clasica: {
    label: 'Clásica',
    description: 'Cormorant Garamond + Raleway',
    fontDisplay: '"Cormorant Garamond", "Times New Roman", serif',
    fontBody: '"Raleway", "Segoe UI", sans-serif',
  },
  editorial: {
    label: 'Editorial',
    description: 'Playfair Display + Jost',
    fontDisplay: '"Playfair Display", Georgia, serif',
    fontBody: '"Jost", "Segoe UI", sans-serif',
  },
  moderna: {
    label: 'Moderna',
    description: 'DM Serif Display + Manrope',
    fontDisplay: '"DM Serif Display", Georgia, serif',
    fontBody: '"Manrope", "Segoe UI", sans-serif',
  },
};

export const TYPOGRAPHY_OPTIONS: Array<{
  id: Exclude<TypographyId, 'custom'>;
  label: string;
  description: string;
}> = [
  { id: 'clasica', label: 'Clásica', description: 'Cormorant Garamond + Raleway' },
  { id: 'editorial', label: 'Editorial', description: 'Playfair Display + Jost' },
  { id: 'moderna', label: 'Moderna', description: 'DM Serif Display + Manrope' },
];

export const PAPER_TEXTURE_OPTIONS: Array<{
  id: PaperTextureId;
  label: string;
  description: string;
}> = [
  { id: 'ninguna', label: 'Ninguna', description: 'Papel liso' },
  { id: 'ruido', label: 'Ruido sutil', description: 'Grano fino de papel' },
  { id: 'puntos', label: 'Puntos sutiles', description: 'Trama delicada' },
  { id: 'acuarela', label: 'Acuarela', description: 'Veladuras de color' },
  { id: 'glitter', label: 'Glitter', description: 'Destellos dorados' },
];

export const ENVELOPE_OPTIONS: Array<{
  id: EnvelopeOption;
  label: string;
  description: string;
}> = [
  { id: 'con-sobre', label: 'Con sobre', description: 'Se abre con un sello de cera' },
  { id: 'sin-sobre', label: 'Sin sobre', description: 'La invitación se muestra directo' },
];

export const EVENT_TYPE_OPTIONS: Array<{ value: EventType; label: string }> = [
  { value: 'cumpleanos', label: 'Cumpleaños' },
  { value: 'boda', label: 'Boda' },
  { value: 'xv', label: 'XV años' },
  { value: 'bautizo', label: 'Bautizo' },
  { value: 'aniversario', label: 'Aniversario' },
  { value: 'graduacion', label: 'Graduación' },
  { value: 'otro', label: 'Otro' },
];

export const CUSTOM_COLOR_FIELDS: Array<{
  key: 'bg' | 'primary' | 'accent' | 'text' | 'gold';
  label: string;
  fallback: string;
}> = [
  { key: 'bg', label: 'Fondo', fallback: IVORY_GOLD.bg },
  { key: 'primary', label: 'Principal', fallback: IVORY_GOLD.primary },
  { key: 'accent', label: 'Acento', fallback: IVORY_GOLD.accent },
  { key: 'text', label: 'Textos', fallback: IVORY_GOLD.text },
  { key: 'gold', label: 'Detalles', fallback: IVORY_GOLD.gold },
];

export const THEME_TOKEN_KEYS: (keyof ThemeTokens)[] = [
  'bg',
  'bgWarm',
  'surface',
  'surfaceStrong',
  'border',
  'borderStrong',
  'text',
  'textMuted',
  'textSubtle',
  'primary',
  'accent',
  'gold',
  'glowPrimary',
  'glowAccent',
  'fontDisplay',
  'fontBody',
  'fontMono',
];

export const THEME_TOKEN_LABELS: Record<keyof ThemeTokens, string> = {
  bg: 'Fondo',
  bgWarm: 'Fondo cálido',
  surface: 'Superficie',
  surfaceStrong: 'Superficie fuerte',
  border: 'Borde',
  borderStrong: 'Borde fuerte',
  text: 'Texto',
  textMuted: 'Texto atenuado',
  textSubtle: 'Texto sutil',
  primary: 'Primario',
  accent: 'Acento',
  gold: 'Dorado',
  glowPrimary: 'Brillo primario',
  glowAccent: 'Brillo de acento',
  fontDisplay: 'Fuente de títulos',
  fontBody: 'Fuente de texto',
  fontMono: 'Fuente monoespaciada',
};

export const THEME_COLOR_TOKEN_KEYS: Array<keyof ThemeTokens> = [
  'bg',
  'bgWarm',
  'surface',
  'surfaceStrong',
  'border',
  'borderStrong',
  'text',
  'textMuted',
  'textSubtle',
  'primary',
  'accent',
  'gold',
  'glowPrimary',
  'glowAccent',
];

export const THEME_FONT_TOKEN_KEYS: Array<keyof ThemeTokens> = ['fontDisplay', 'fontBody', 'fontMono'];

export const THEME_TOKEN_HINTS: Record<keyof ThemeTokens, string> = {
  bg: 'Color base de la invitación.',
  bgWarm: 'Fondo de secciones y tarjetas.',
  surface: 'Relleno suave de tarjetas.',
  surfaceStrong: 'Relleno de botones y chips.',
  border: 'Líneas y separadores.',
  borderStrong: 'Bordes de campos y tarjetas.',
  text: 'Color principal de lectura.',
  textMuted: 'Texto secundario.',
  textSubtle: 'Texto de apoyo y marcas.',
  primary: 'Botones y acentos fuertes.',
  accent: 'Acento secundario.',
  gold: 'Detalles dorados y bordes finos.',
  glowPrimary: 'Resplandor del color primario.',
  glowAccent: 'Resplandor del color de acento.',
  fontDisplay: 'Títulos, fechas y nombres.',
  fontBody: 'Párrafos, etiquetas y botones.',
  fontMono: 'Códigos y datos cortos.',
};
