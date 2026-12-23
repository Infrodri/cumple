import { TextField } from '../ui/Field';
import { moveItem, type SectionProps } from './sectionProps';

export function VenuesSection({ config, mutate, errors }: SectionProps) {
  const venues = config.venues;
  return (
    <fieldset className="cfg-section" data-testid="section-venues">
      <legend>Lugares y mapas</legend>
      {venues.length === 0 && <p className="cfg-empty">Sin lugares: la sección «Dónde» no se muestra.</p>}
      {venues.map((venue, index) => (
        <div className="cfg-card" key={index} data-testid={`venue-card-${index}`}>
          <div className="cfg-card-head">
            <h3 className="cfg-card-title">Lugar {index + 1}</h3>
            <div className="cfg-card-actions">
              <button
                type="button"
                className="cfg-icon-btn"
                disabled={index === 0}
                onClick={() => mutate((draft) => moveItem(draft.venues, index, index - 1))}
                aria-label={`Subir lugar ${index + 1}`}
                data-testid={`venue-${index}-up`}
              >
                ↑
              </button>
              <button
                type="button"
                className="cfg-icon-btn"
                disabled={index === venues.length - 1}
                onClick={() => mutate((draft) => moveItem(draft.venues, index, index + 1))}
                aria-label={`Bajar lugar ${index + 1}`}
                data-testid={`venue-${index}-down`}
              >
                ↓
              </button>
              <button
                type="button"
                className="cfg-btn-ghost"
                onClick={() => mutate((draft) => { draft.venues.splice(index, 1); })}
                aria-label={`Quitar lugar ${index + 1}`}
                data-testid={`venue-${index}-remove`}
              >
                Quitar
              </button>
            </div>
          </div>
          <div className="field-row">
            <TextField
              label="Etiqueta"
              value={venue.label}
              onChange={(value) => mutate((draft) => { draft.venues[index].label = value; })}
              error={errors[`venues.${index}.label`]}
              placeholder="La ceremonia"
              testId={`venue-${index}-label`}
            />
            <TextField
              label="Tipo"
              value={venue.kind}
              onChange={(value) => mutate((draft) => { draft.venues[index].kind = value; })}
              error={errors[`venues.${index}.kind`]}
              hint="Ej.: ceremonia, recepción."
              testId={`venue-${index}-kind`}
            />
          </div>
          <TextField
            label="Nombre del lugar"
            value={venue.name}
            onChange={(value) => mutate((draft) => { draft.venues[index].name = value; })}
            error={errors[`venues.${index}.name`]}
            testId={`venue-${index}-name`}
          />
          <TextField
            label="Dirección"
            value={venue.address}
            onChange={(value) => mutate((draft) => { draft.venues[index].address = value; })}
            error={errors[`venues.${index}.address`]}
            testId={`venue-${index}-address`}
          />
          <div className="field-row">
            <TextField
              label="Hora (opcional)"
              value={venue.time ?? ''}
              onChange={(value) =>
                mutate((draft) => {
                  if (value.trim()) draft.venues[index].time = value;
                  else delete draft.venues[index].time;
                })
              }
              error={errors[`venues.${index}.time`]}
              testId={`venue-${index}-time`}
            />
            <TextField
              label="Búsqueda del mapa"
              value={venue.mapQuery}
              onChange={(value) => mutate((draft) => { draft.venues[index].mapQuery = value; })}
              error={errors[`venues.${index}.mapQuery`]}
              hint="Nombre y dirección tal como los busca Google Maps."
              testId={`venue-${index}-mapQuery`}
            />
          </div>
          <TextField
            label="Link de «Cómo llegar» (opcional)"
            type="url"
            value={venue.mapUrl ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (value.trim()) draft.venues[index].mapUrl = value;
                else delete draft.venues[index].mapUrl;
              })
            }
            error={errors[`venues.${index}.mapUrl`]}
            hint="Si lo dejas vacío se usa la búsqueda del mapa."
            testId={`venue-${index}-mapUrl`}
          />
        </div>
      ))}
      <button
        type="button"
        className="cfg-btn-add"
        onClick={() =>
          mutate((draft) => {
            draft.venues.push({ kind: 'recepcion', label: '', name: '', address: '', mapQuery: '' });
          })
        }
        data-testid="add-venue"
      >
        + Agregar lugar
      </button>
    </fieldset>
  );
}
