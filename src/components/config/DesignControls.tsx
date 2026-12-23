import { useRef, type ReactNode } from 'react';
import {
  CUSTOM_COLOR_FIELDS,
  ENVELOPE_OPTIONS,
  PALETTE_OPTIONS,
  PAPER_TEXTURE_OPTIONS,
  TEMPLATE_OPTIONS,
  THEME_PRESETS,
  TYPOGRAPHY_OPTIONS,
  TYPOGRAPHY_PRESETS,
} from '../../data/themePresets';
import {
  applyCustomColor,
  applyPalettePreset,
  applyTypographyPreset,
  resolveEnvelope,
  resolvePaperTexture,
  resolveTemplate,
  resolveTypography,
  toSafeHex,
} from '../../lib/theme';
import type { InvitationConfig } from '../../types/invitation';
import { IconCheck, IconSparkles } from './icons';
import type { Mutate } from './sectionProps';

type DesignControlsProps = {
  config: InvitationConfig;
  mutate: Mutate;
  warnings: string[];
};

type PickerOption = {
  id: string;
  content: ReactNode;
  testId: string;
};

type PickerGroupProps = {
  label: string;
  value: string;
  options: PickerOption[];
  onSelect: (id: string) => void;
  className?: string;
};

function PickerGroup({ label, value, options, onSelect, className }: PickerGroupProps) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = options.findIndex((option) => option.id === value);
  const hasSelection = selectedIndex >= 0;

  const move = (direction: 1 | -1) => {
    const start = hasSelection ? selectedIndex : 0;
    const next = (start + direction + options.length) % options.length;
    onSelect(options[next].id);
    buttons.current[next]?.focus();
  };

  return (
    <div
      className={`bld-picker${className ? ` ${className}` : ''}`}
      role="radiogroup"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          move(1);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      {options.map((option, index) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (!hasSelection && index === 0) ? 0 : -1}
            className={`bld-option${selected ? ' is-selected' : ''}`}
            data-testid={option.testId}
            onClick={() => onSelect(option.id)}
          >
            <span className="bld-option-check" aria-hidden="true">
              <IconCheck />
            </span>
            {option.content}
          </button>
        );
      })}
    </div>
  );
}

function EnvelopeIllustration({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg className="bld-envelope-svg" viewBox="0 0 120 76" aria-hidden="true" focusable="false">
        <rect x="30" y="10" width="60" height="56" rx="4" className="bld-env-letter" />
        <path d="M44 24h32M48 33h24M52 42h16" className="bld-env-line" />
        <path
          d="M60 50l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5-3.6-3.5 5-.7L60 50Z"
          className="bld-env-star"
        />
      </svg>
    );
  }
  return (
    <svg className="bld-envelope-svg" viewBox="0 0 120 76" aria-hidden="true" focusable="false">
      <rect x="14" y="18" width="92" height="52" rx="6" className="bld-env-body" />
      <path d="M17 22 60 50l43-28" className="bld-env-line" />
      <path d="M16 67 46 43M104 67 74 43" className="bld-env-line bld-env-line--soft" />
      <circle cx="60" cy="50" r="10" className="bld-env-seal" />
      <path
        d="M60 44.5l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L60 44.5Z"
        className="bld-env-seal-star"
      />
    </svg>
  );
}

export function DesignControls({ config, mutate, warnings }: DesignControlsProps) {
  const { theme } = config;
  const template = resolveTemplate(theme);
  const paper = resolvePaperTexture(theme);
  const envelope = resolveEnvelope(theme);
  const typography = resolveTypography(theme);

  const selectTemplate = (id: string) =>
    mutate((draft) => {
      draft.theme.template = id as NonNullable<InvitationConfig['theme']['template']>;
    });

  const selectPalette = (id: string) =>
    mutate((draft) => {
      const preset = id as Exclude<InvitationConfig['theme']['preset'], 'custom'>;
      draft.theme.preset = preset;
      draft.theme.tokens = applyPalettePreset(draft.theme.tokens, preset);
    });

  const selectTypography = (id: string) =>
    mutate((draft) => {
      const key = id as Exclude<NonNullable<InvitationConfig['theme']['typography']>, 'custom'>;
      draft.theme.typography = key;
      draft.theme.tokens = applyTypographyPreset(draft.theme.tokens, key);
    });

  const selectPaper = (id: string) =>
    mutate((draft) => {
      draft.theme.paperTexture = id as NonNullable<InvitationConfig['theme']['paperTexture']>;
    });

  const selectEnvelope = (id: string) =>
    mutate((draft) => {
      draft.theme.envelope = id as NonNullable<InvitationConfig['theme']['envelope']>;
    });

  const setCustomColor = (key: (typeof CUSTOM_COLOR_FIELDS)[number]['key'], value: string) =>
    mutate((draft) => {
      draft.theme.tokens = applyCustomColor(draft.theme.tokens, key, value);
      draft.theme.preset = 'custom';
    });

  return (
    <div className="bld-design">
      <section className="bld-block" aria-labelledby="bld-template-title">
        <div className="bld-block-head">
          <h2 id="bld-template-title" className="bld-block-title">
            Plantilla
          </h2>
          <p className="bld-block-desc">Elige cómo se acomodan los textos de tu invitación.</p>
        </div>
        <PickerGroup
          label="Plantilla"
          value={template}
          onSelect={selectTemplate}
          className="bld-picker--templates"
          options={TEMPLATE_OPTIONS.map((option) => ({
            id: option.id,
            testId: `template-${option.id}`,
            content: (
              <>
                <span className={`bld-template-thumb bld-template-thumb--${option.id}`} aria-hidden="true">
                  <span className="bld-thumb-ornament" />
                  <span className="bld-thumb-line bld-thumb-line--title" />
                  <span className="bld-thumb-line bld-thumb-line--sub" />
                  <span className="bld-thumb-line bld-thumb-line--body" />
                </span>
                <span className="bld-option-label">{option.label}</span>
                <span className="bld-option-desc">{option.description}</span>
              </>
            ),
          }))}
        />
      </section>

      <section className="bld-block" aria-labelledby="bld-palette-title">
        <div className="bld-block-head">
          <h2 id="bld-palette-title" className="bld-block-title">
            Paleta de colores
          </h2>
          <p className="bld-block-desc">Un punto de partida; después puedes afinar cada color.</p>
        </div>
        <PickerGroup
          label="Paleta de colores"
          value={theme.preset}
          onSelect={selectPalette}
          className="bld-picker--palettes"
          options={PALETTE_OPTIONS.map((option) => {
            const tokens = THEME_PRESETS[option.id].tokens;
            return {
              id: option.id,
              testId: `palette-${option.id}`,
              content: (
                <>
                  <span className="bld-palette-preview" aria-hidden="true">
                    {[tokens.bg, tokens.primary, tokens.accent, tokens.gold].map((color, index) => (
                      <i key={index} style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <span className="bld-option-label">{option.label}</span>
                  <span className="bld-option-desc">{option.description}</span>
                </>
              ),
            };
          })}
        />

        <div className="bld-colors-wrap">
          <div className="bld-colors-head">
            <p className="bld-label">Colores personalizados</p>
            {theme.preset === 'custom' && <span className="bld-badge">Personalizada</span>}
          </div>
          <div className="bld-colors">
            {CUSTOM_COLOR_FIELDS.map((field) => {
              const value = toSafeHex(theme.tokens[field.key], field.fallback);
              return (
                <label className="bld-color" key={field.key} title={value}>
                  <input
                    type="color"
                    value={value}
                    data-testid={`color-${field.key}`}
                    onChange={(event) => setCustomColor(field.key, event.target.value)}
                  />
                  <span>{field.label}</span>
                </label>
              );
            })}
          </div>
          {warnings.length > 0 && (
            <ul className="cfg-warnings" data-testid="theme-warnings" role="status">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="bld-block" aria-labelledby="bld-typography-title">
        <div className="bld-block-head">
          <h2 id="bld-typography-title" className="bld-block-title">
            Tipografía
          </h2>
          <p className="bld-block-desc">El carácter de los títulos y de los textos.</p>
        </div>
        <PickerGroup
          label="Tipografía"
          value={typography}
          onSelect={selectTypography}
          className="bld-picker--typography"
          options={TYPOGRAPHY_OPTIONS.map((option) => ({
            id: option.id,
            testId: `typography-${option.id}`,
            content: (
              <>
                <span
                  className="bld-type-sample"
                  style={{ fontFamily: TYPOGRAPHY_PRESETS[option.id].fontDisplay }}
                  aria-hidden="true"
                >
                  Aa
                </span>
                <span className="bld-option-label">{option.label}</span>
                <span className="bld-option-desc">{option.description}</span>
              </>
            ),
          }))}
        />
      </section>

      <section className="bld-block" aria-labelledby="bld-paper-title">
        <div className="bld-block-head">
          <h2 id="bld-paper-title" className="bld-block-title">
            Textura del papel
          </h2>
          <p className="bld-block-desc">Un acabado sutil sobre el fondo de la invitación.</p>
        </div>
        <PickerGroup
          label="Textura del papel"
          value={paper}
          onSelect={selectPaper}
          className="bld-picker--papers"
          options={PAPER_TEXTURE_OPTIONS.map((option) => ({
            id: option.id,
            testId: `paper-${option.id}`,
            content: (
              <>
                <span className={`bld-paper-swatch bld-paper-swatch--${option.id}`} aria-hidden="true" />
                <span className="bld-option-label">{option.label}</span>
                <span className="bld-option-desc">{option.description}</span>
              </>
            ),
          }))}
        />
      </section>

      <section className="bld-block" aria-labelledby="bld-envelope-title">
        <div className="bld-block-head">
          <h2 id="bld-envelope-title" className="bld-block-title">
            Sobre de apertura
          </h2>
          <p className="bld-block-desc">Así reciben tus invitados la invitación al abrir el enlace.</p>
        </div>
        <PickerGroup
          label="Sobre de apertura"
          value={envelope}
          onSelect={selectEnvelope}
          className="bld-picker--envelopes"
          options={ENVELOPE_OPTIONS.map((option) => ({
            id: option.id,
            testId: `envelope-${option.id}`,
            content: (
              <>
                <span className="bld-envelope-preview" aria-hidden="true">
                  <EnvelopeIllustration open={option.id === 'sin-sobre'} />
                </span>
                <span className="bld-option-label">{option.label}</span>
                <span className="bld-option-desc">{option.description}</span>
              </>
            ),
          }))}
        />
        <p className="bld-inline-note">
          <IconSparkles className="bld-inline-note-icon" />
          Con sobre, la invitación inicia con un sello de cera que se abre al tocarlo.
        </p>
      </section>
    </div>
  );
}
