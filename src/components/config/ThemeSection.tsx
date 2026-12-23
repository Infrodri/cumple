import { THEME_PRESETS, THEME_TOKEN_KEYS, THEME_TOKEN_LABELS } from '../../data/themePresets';
import type { ThemeTokens } from '../../types/invitation';
import { SelectField, TextField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

type Props = SectionProps & { warnings: string[] };

export function ThemeSection({ config, mutate, warnings }: Props) {
  const { theme } = config;

  const onPreset = (preset: string) =>
    mutate((draft) => {
      if (preset === 'custom') {
        draft.theme.preset = 'custom';
        return;
      }
      const key = preset as keyof typeof THEME_PRESETS;
      draft.theme.preset = key;
      draft.theme.tokens = { ...THEME_PRESETS[key].tokens };
    });

  const onToken = (token: keyof ThemeTokens, value: string) =>
    mutate((draft) => {
      draft.theme.tokens[token] = value;
      if (draft.theme.preset !== 'custom') draft.theme.preset = 'custom';
    });

  return (
    <fieldset className="cfg-section" data-testid="section-theme">
      <legend>Tema</legend>
      <SelectField
        label="Paleta"
        value={theme.preset}
        onChange={onPreset}
        options={[
          { value: 'ivory-gold', label: 'Marfil y dorado' },
          { value: 'burgundy-gold', label: 'Borgoña y dorado' },
          { value: 'custom', label: 'Personalizado' },
        ]}
        testId="theme-preset"
      />
      {warnings.length > 0 && (
        <ul className="cfg-warnings" data-testid="theme-warnings">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
      <details className="cfg-details">
        <summary>Tokens avanzados</summary>
        <div className="cfg-token-grid">
          {THEME_TOKEN_KEYS.map((token) => (
            <TextField
              key={token}
              label={THEME_TOKEN_LABELS[token]}
              value={theme.tokens[token]}
              onChange={(value) => onToken(token, value)}
              testId={`theme-token-${token}`}
            />
          ))}
        </div>
      </details>
    </fieldset>
  );
}
