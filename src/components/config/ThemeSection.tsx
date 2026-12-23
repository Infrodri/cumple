import { THEME_TOKEN_KEYS, THEME_TOKEN_LABELS } from '../../data/themePresets';
import type { ThemeTokens } from '../../types/invitation';
import { TextField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

const FONT_TOKENS: Array<keyof ThemeTokens> = ['fontDisplay', 'fontBody', 'fontMono'];

export function ThemeSection({ config, mutate, errors }: SectionProps) {
  const { theme } = config;

  const onToken = (token: keyof ThemeTokens, value: string) =>
    mutate((draft) => {
      draft.theme.tokens[token] = value;
      if (draft.theme.preset !== 'custom') draft.theme.preset = 'custom';
      if (FONT_TOKENS.includes(token)) draft.theme.typography = 'custom';
    });

  return (
    <fieldset className="cfg-section" data-testid="section-theme">
      <legend>Tokens del tema</legend>
      <p className="cfg-help">
        Ajuste fino de los valores CSS de la invitación. Para cambios de color habituales usa los selectores de
        diseño de arriba.
      </p>
      <div className="cfg-token-grid">
        {THEME_TOKEN_KEYS.map((token) => (
          <TextField
            key={token}
            label={THEME_TOKEN_LABELS[token]}
            value={theme.tokens[token]}
            onChange={(value) => onToken(token, value)}
            error={errors[`theme.tokens.${token}`]}
            testId={`theme-token-${token}`}
          />
        ))}
      </div>
    </fieldset>
  );
}
