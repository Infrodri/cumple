import { TextField } from '../ui/Field';
import { moveItem, type SectionProps } from './sectionProps';

export function ItinerarySection({ config, mutate, errors }: SectionProps) {
  const items = config.itinerary;
  return (
    <fieldset className="cfg-section" data-testid="section-itinerary">
      <legend>Itinerario</legend>
      {items.length === 0 && <p className="cfg-empty">Sin actividades: la sección «Itinerario» no se muestra.</p>}
      {items.map((item, index) => (
        <div className="cfg-card" key={index} data-testid={`itinerary-card-${index}`}>
          <div className="cfg-card-head">
            <h3 className="cfg-card-title">Actividad {index + 1}</h3>
            <div className="cfg-card-actions">
              <button
                type="button"
                className="cfg-icon-btn"
                disabled={index === 0}
                onClick={() => mutate((draft) => moveItem(draft.itinerary, index, index - 1))}
                aria-label={`Subir actividad ${index + 1}`}
                data-testid={`itinerary-${index}-up`}
              >
                ↑
              </button>
              <button
                type="button"
                className="cfg-icon-btn"
                disabled={index === items.length - 1}
                onClick={() => mutate((draft) => moveItem(draft.itinerary, index, index + 1))}
                aria-label={`Bajar actividad ${index + 1}`}
                data-testid={`itinerary-${index}-down`}
              >
                ↓
              </button>
              <button
                type="button"
                className="cfg-btn-ghost"
                onClick={() => mutate((draft) => { draft.itinerary.splice(index, 1); })}
                aria-label={`Quitar actividad ${index + 1}`}
                data-testid={`itinerary-${index}-remove`}
              >
                Quitar
              </button>
            </div>
          </div>
          <div className="field-row">
            <TextField
              label="Hora"
              value={item.time}
              onChange={(value) => mutate((draft) => { draft.itinerary[index].time = value; })}
              error={errors[`itinerary.${index}.time`]}
              placeholder="21:00"
              testId={`itinerary-${index}-time`}
            />
            <TextField
              label="Icono (opcional)"
              value={item.icon ?? ''}
              onChange={(value) =>
                mutate((draft) => {
                  if (value.trim()) draft.itinerary[index].icon = value;
                  else delete draft.itinerary[index].icon;
                })
              }
              error={errors[`itinerary.${index}.icon`]}
              testId={`itinerary-${index}-icon`}
            />
          </div>
          <TextField
            label="Título"
            value={item.title}
            onChange={(value) => mutate((draft) => { draft.itinerary[index].title = value; })}
            error={errors[`itinerary.${index}.title`]}
            testId={`itinerary-${index}-title`}
          />
          <TextField
            label="Detalle (opcional)"
            value={item.detail ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (value.trim()) draft.itinerary[index].detail = value;
                else delete draft.itinerary[index].detail;
              })
            }
            error={errors[`itinerary.${index}.detail`]}
            testId={`itinerary-${index}-detail`}
          />
        </div>
      ))}
      <button
        type="button"
        className="cfg-btn-add"
        onClick={() => mutate((draft) => { draft.itinerary.push({ time: '', title: '' }); })}
        data-testid="add-itinerary"
      >
        + Agregar actividad
      </button>
    </fieldset>
  );
}
