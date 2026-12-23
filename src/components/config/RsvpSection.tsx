import { TextAreaField, TextField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function RsvpSection({ config, mutate, errors }: SectionProps) {
  const rsvp = config.rsvp;
  return (
    <fieldset className="cfg-section" data-testid="section-rsvp">
      <legend>Confirmación de asistencia (informativa)</legend>
      <ToggleField
        label="Mostrar bloque de confirmación (solo texto, sin botones)"
        checked={Boolean(rsvp)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.rsvp = { message: '', deadlineText: '', note: '' };
            else delete draft.rsvp;
          })
        }
        testId="rsvp-toggle"
      />
      {rsvp && (
        <>
          <TextAreaField
            label="Mensaje (opcional)"
            value={rsvp.message ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.rsvp) return;
                if (value.trim()) draft.rsvp.message = value;
                else delete draft.rsvp.message;
              })
            }
            error={errors['rsvp.message']}
            rows={2}
            testId="rsvp-message"
          />
          <TextField
            label="Fecha límite o texto destacado"
            value={rsvp.deadlineText}
            onChange={(value) => mutate((draft) => { if (draft.rsvp) draft.rsvp.deadlineText = value; })}
            error={errors['rsvp.deadlineText']}
            placeholder="15 de marzo de 2027"
            testId="rsvp-deadline"
          />
          <TextField
            label="Nota (opcional)"
            value={rsvp.note ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.rsvp) return;
                if (value.trim()) draft.rsvp.note = value;
                else delete draft.rsvp.note;
              })
            }
            error={errors['rsvp.note']}
            testId="rsvp-note"
          />
        </>
      )}
    </fieldset>
  );
}
