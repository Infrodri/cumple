import { TextField, TextAreaField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function DressCodeSection({ config, mutate, errors }: SectionProps) {
  const dressCode = config.dressCode;
  return (
    <fieldset className="cfg-section" data-testid="section-dresscode">
      <legend>Dress code</legend>
      <ToggleField
        label="Mostrar dress code y paleta de colores"
        checked={Boolean(dressCode)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.dressCode = { text: 'Formal · Cocktail', note: '', palette: ['#8A6A2F', '#FBF6EC'] };
            else delete draft.dressCode;
          })
        }
        testId="dresscode-toggle"
      />
      {dressCode && (
        <>
          <TextField
            label="Texto"
            value={dressCode.text}
            onChange={(value) => mutate((draft) => { if (draft.dressCode) draft.dressCode.text = value; })}
            error={errors['dressCode.text']}
            testId="dresscode-text"
          />
          <TextAreaField
            label="Nota (opcional)"
            value={dressCode.note ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.dressCode) return;
                if (value.trim()) draft.dressCode.note = value;
                else delete draft.dressCode.note;
              })
            }
            error={errors['dressCode.note']}
            rows={2}
            testId="dresscode-note"
          />
          <p className="cfg-label">Paleta de colores</p>
          {dressCode.palette.map((color, index) => (
            <div className="cfg-list-row" key={index}>
              <span className="cfg-swatch" style={{ backgroundColor: color }} aria-hidden="true" />
              <TextField
                label={`Color ${index + 1}`}
                value={color}
                onChange={(value) =>
                  mutate((draft) => {
                    if (draft.dressCode) draft.dressCode.palette[index] = value;
                  })
                }
                error={errors[`dressCode.palette.${index}`]}
                placeholder="#C9A961"
                testId={`palette-${index}`}
              />
              <button
                type="button"
                className="cfg-btn-ghost"
                onClick={() =>
                  mutate((draft) => {
                    if (draft.dressCode) draft.dressCode.palette.splice(index, 1);
                  })
                }
                aria-label={`Quitar color ${index + 1}`}
                data-testid={`remove-palette-${index}`}
              >
                Quitar
              </button>
            </div>
          ))}
          <button
            type="button"
            className="cfg-btn-add"
            onClick={() =>
              mutate((draft) => {
                if (draft.dressCode) draft.dressCode.palette.push('#C9A961');
              })
            }
            data-testid="add-palette"
          >
            + Agregar color
          </button>
        </>
      )}
    </fieldset>
  );
}
