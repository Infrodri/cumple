import { TextAreaField, TextField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function GiftsSection({ config, mutate, errors }: SectionProps) {
  const { table, bank } = config.gifts;
  return (
    <fieldset className="cfg-section" data-testid="section-gifts">
      <legend>Regalos</legend>

      <h3 className="cfg-subtitle">Mesa de regalos</h3>
      <ToggleField
        label="Mostrar mesa de regalos"
        checked={Boolean(table)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.gifts.table = { storeName: '', url: '', note: '' };
            else delete draft.gifts.table;
          })
        }
        testId="gift-table-toggle"
      />
      {table && (
        <>
          <div className="field-row">
            <TextField
              label="Tienda"
              value={table.storeName ?? ''}
              onChange={(value) =>
                mutate((draft) => {
                  if (!draft.gifts.table) return;
                  if (value.trim()) draft.gifts.table.storeName = value;
                  else delete draft.gifts.table.storeName;
                })
              }
              error={errors['gifts.table.storeName']}
              testId="gift-store"
            />
            <TextField
              label="Link de la mesa"
              type="url"
              value={table.url}
              onChange={(value) => mutate((draft) => { if (draft.gifts.table) draft.gifts.table.url = value; })}
              error={errors['gifts.table.url']}
              testId="gift-url"
            />
          </div>
          <TextField
            label="Nota (opcional)"
            value={table.note ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.gifts.table) return;
                if (value.trim()) draft.gifts.table.note = value;
                else delete draft.gifts.table.note;
              })
            }
            error={errors['gifts.table.note']}
            testId="gift-note"
          />
        </>
      )}

      <h3 className="cfg-subtitle">Datos bancarios</h3>
      <ToggleField
        label="Mostrar datos bancarios (desplegable)"
        checked={Boolean(bank)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.gifts.bank = { intro: '', rows: [{ label: 'Banco', value: '' }] };
            else delete draft.gifts.bank;
          })
        }
        testId="gift-bank-toggle"
      />
      {bank && (
        <>
          <TextAreaField
            label="Introducción (opcional)"
            value={bank.intro ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.gifts.bank) return;
                if (value.trim()) draft.gifts.bank.intro = value;
                else delete draft.gifts.bank.intro;
              })
            }
            error={errors['gifts.bank.intro']}
            rows={2}
            testId="gift-bank-intro"
          />
          {bank.rows.map((row, index) => (
            <div className="cfg-list-row" key={index}>
              <TextField
                label={`Etiqueta ${index + 1}`}
                value={row.label}
                onChange={(value) =>
                  mutate((draft) => {
                    if (draft.gifts.bank) draft.gifts.bank.rows[index].label = value;
                  })
                }
                error={errors[`gifts.bank.rows.${index}.label`]}
                testId={`bank-row-${index}-label`}
              />
              <TextField
                label={`Valor ${index + 1}`}
                value={row.value}
                onChange={(value) =>
                  mutate((draft) => {
                    if (draft.gifts.bank) draft.gifts.bank.rows[index].value = value;
                  })
                }
                error={errors[`gifts.bank.rows.${index}.value`]}
                testId={`bank-row-${index}-value`}
              />
              <button
                type="button"
                className="cfg-btn-ghost"
                onClick={() =>
                  mutate((draft) => {
                    if (draft.gifts.bank) draft.gifts.bank.rows.splice(index, 1);
                  })
                }
                aria-label={`Quitar dato bancario ${index + 1}`}
                data-testid={`remove-bank-row-${index}`}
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
                if (draft.gifts.bank) draft.gifts.bank.rows.push({ label: '', value: '' });
              })
            }
            data-testid="add-bank-row"
          >
            + Agregar dato bancario
          </button>
        </>
      )}
    </fieldset>
  );
}
