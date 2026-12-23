import { TextAreaField, TextField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

function toInputDateTime(iso: string): string {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso) ? iso.slice(0, 16) : '';
}

function fromInputDateTime(value: string): string {
  return value ? `${value.slice(0, 16)}:00` : '';
}

export function EventSection({ config, mutate, errors }: SectionProps) {
  const event = config.event;
  return (
    <fieldset className="cfg-section" data-testid="section-event">
      <legend>Evento</legend>
      <TextField
        label="Texto de apertura"
        value={event.kicker}
        onChange={(value) => mutate((draft) => { draft.event.kicker = value; })}
        error={errors['event.kicker']}
        testId="event-kicker"
      />
      <div className="field-row">
        <TextField
          label="Monograma"
          value={event.monogram}
          onChange={(value) => mutate((draft) => { draft.event.monogram = value; })}
          error={errors['event.monogram']}
          hint="Letra o inicial que aparece en la portada."
          testId="event-monogram"
        />
        <TextField
          label="Nombre de la festejada/o"
          value={event.honoreeName}
          onChange={(value) => mutate((draft) => { draft.event.honoreeName = value; })}
          error={errors['event.honoreeName']}
          testId="event-name"
        />
      </div>
      <TextField
        label="Motivo"
        value={event.motive}
        onChange={(value) => mutate((draft) => { draft.event.motive = value; })}
        error={errors['event.motive']}
        placeholder="Mis 30 años"
        testId="event-motive"
      />
      <div className="field-row">
        <TextField
          label="Fecha y hora de inicio"
          type="datetime-local"
          value={toInputDateTime(event.dateTime)}
          onChange={(value) => mutate((draft) => { draft.event.dateTime = fromInputDateTime(value); })}
          error={errors['event.dateTime']}
          testId="event-datetime"
        />
        <TextField
          label="Fecha y hora de fin (opcional)"
          type="datetime-local"
          value={toInputDateTime(event.endDateTime ?? '')}
          onChange={(value) =>
            mutate((draft) => {
              if (value) draft.event.endDateTime = fromInputDateTime(value);
              else delete draft.event.endDateTime;
            })
          }
          error={errors['event.endDateTime']}
          testId="event-end-datetime"
        />
      </div>
      <TextAreaField
        label="Mensaje de portada"
        value={event.coverMessage}
        onChange={(value) => mutate((draft) => { draft.event.coverMessage = value; })}
        error={errors['event.coverMessage']}
        testId="event-cover-message"
      />
      <TextAreaField
        label="Palabras de cierre (opcional)"
        value={event.closingMessage ?? ''}
        onChange={(value) =>
          mutate((draft) => {
            if (value.trim()) draft.event.closingMessage = value;
            else delete draft.event.closingMessage;
          })
        }
        error={errors['event.closingMessage']}
        testId="event-closing-message"
      />
      <ToggleField
        label="Mostrar dedicatoria (Para ti / Invitado especial)"
        checked={Boolean(event.dedication)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.event.dedication = { kicker: 'Para ti', label: 'Invitado especial' };
            else delete draft.event.dedication;
          })
        }
        testId="event-dedication-toggle"
      />
      {event.dedication && (
        <div className="field-row">
          <TextField
            label="Texto superior de la dedicatoria"
            value={event.dedication.kicker}
            onChange={(value) =>
              mutate((draft) => {
                if (draft.event.dedication) draft.event.dedication.kicker = value;
              })
            }
            error={errors['event.dedication.kicker']}
            testId="event-dedication-kicker"
          />
          <TextField
            label="Dedicatoria"
            value={event.dedication.label}
            onChange={(value) =>
              mutate((draft) => {
                if (draft.event.dedication) draft.event.dedication.label = value;
              })
            }
            error={errors['event.dedication.label']}
            testId="event-dedication-label"
          />
        </div>
      )}
    </fieldset>
  );
}
