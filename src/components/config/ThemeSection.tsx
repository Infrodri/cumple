import { useRef } from 'react';
import {
  THEME_COLOR_TOKEN_KEYS,
  THEME_FONT_TOKEN_KEYS,
  THEME_TOKEN_HINTS,
  THEME_TOKEN_LABELS,
} from '../../data/themePresets';
import { applyPalettePreset } from '../../lib/theme';
import type { InvitationConfig, ThemeTokens } from '../../types/invitation';
import { TextField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

const FONT_TOKENS: Array<keyof ThemeTokens> = ['fontDisplay', 'fontBody', 'fontMono'];
type NamedPalette = Exclude<InvitationConfig['theme']['preset'], 'custom'>;

export function ThemeSection({ config, mutate, errors }: SectionProps) {
  const { theme } = config;
  // Recuerda la última paleta con nombre elegida: al editar un token el preset
  // pasa a "custom" y sin esto se perdería a qué paleta volver con el reset.
  const lastPaletteRef = useRef<NamedPalette>(theme.preset === 'custom' ? 'ivory-gold' : theme.preset);
  if (theme.preset !== 'custom') lastPaletteRef.current = theme.preset;

  const onToken = (token: keyof ThemeTokens, value: string) =>
    mutate((draft) => {
      draft.theme.tokens[token] = value;
      if (draft.theme.preset !== 'custom') draft.theme.preset = 'custom';
      if (FONT_TOKENS.includes(token)) draft.theme.typography = 'custom';
    });

  const restorePalette = () =>
    mutate((draft) => {
      const source = lastPaletteRef.current;
      draft.theme.tokens = applyPalettePreset(draft.theme.tokens, source);
      draft.theme.preset = source;
    });

  return (
    <fieldset className="cfg-section" data-testid="section-theme">
      <legend>Tokens del tema</legend>
      <div className="cfg-token-head">
        <p className="cfg-help">
          Ajuste fino de los valores CSS de la invitación. Cada cambio se refleja en la vista previa; para volver a
          los colores de la última paleta elegida usa «Restaurar paleta».
        </p>
        <button
          type="button"
          className="cfg-btn cfg-btn-outline cfg-token-reset"
          data-testid="theme-tokens-reset"
          onClick={restorePalette}
        >
          Restaurar paleta
        </button>
      </div>

      <h3 className="cfg-subtitle">Colores</h3>
      <div className="cfg-token-grid cfg-token-grid--colors">
        {THEME_COLOR_TOKEN_KEYS.map((token) => (
          <div className="cfg-token cfg-token--color" key={token} data-testid={`theme-token-item-${token}`}>
            <span className="cfg-token-swatch-frame" aria-hidden="true">
              <span className="cfg-token-swatch" style={{ backgroundColor: theme.tokens[token] }} />
            </span>
            <TextField
              label={THEME_TOKEN_LABELS[token]}
              value={theme.tokens[token]}
              onChange={(value) => onToken(token, value)}
              error={errors[`theme.tokens.${token}`]}
              hint={THEME_TOKEN_HINTS[token]}
              testId={`theme-token-${token}`}
            />
          </div>
        ))}
      </div>

      <h3 className="cfg-subtitle">Tipografía</h3>
      <div className="cfg-token-grid cfg-token-grid--fonts">
        {THEME_FONT_TOKEN_KEYS.map((token) => (
          <div className="cfg-token cfg-token--font" key={token} data-testid={`theme-token-item-${token}`}>
            <span className="cfg-token-sample" style={{ fontFamily: theme.tokens[token] }} aria-hidden="true">
              {token === 'fontMono' ? 'Aa 123' : 'Aa'}
            </span>
            <TextField
              label={THEME_TOKEN_LABELS[token]}
              value={theme.tokens[token]}
              onChange={(value) => onToken(token, value)}
              error={errors[`theme.tokens.${token}`]}
              hint={THEME_TOKEN_HINTS[token]}
              testId={`theme-token-${token}`}
            />
          </div>
        ))}
      </div>
    </fieldset>
  );
}
