import { TextField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function PassSection({ config, mutate, errors }: SectionProps) {
  const pass = config.accessPass;
  return (
    <fieldset className="cfg-section" data-testid="section-pass">
      <legend>Pase de acceso</legend>
      <ToggleField
        label="Mostrar pase de acceso con código QR"
        checked={Boolean(pass)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.accessPass = { title: 'Invitación oficial', subtitle: 'Muéstralo al llegar', code: '' };
            else delete draft.accessPass;
          })
        }
        testId="pass-toggle"
      />
      {pass && (
        <>
          <div className="field-row">
            <TextField
              label="Título"
              value={pass.title}
              onChange={(value) => mutate((draft) => { if (draft.accessPass) draft.accessPass.title = value; })}
              error={errors['accessPass.title']}
              testId="pass-title"
            />
            <TextField
              label="Subtítulo"
              value={pass.subtitle}
              onChange={(value) => mutate((draft) => { if (draft.accessPass) draft.accessPass.subtitle = value; })}
              error={errors['accessPass.subtitle']}
              testId="pass-subtitle"
            />
          </div>
          <TextField
            label="Código visible"
            value={pass.code}
            onChange={(value) => mutate((draft) => { if (draft.accessPass) draft.accessPass.code = value; })}
            error={errors['accessPass.code']}
            testId="pass-code"
          />
          <TextField
            label="Contenido del QR (opcional)"
            value={pass.qrValue ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.accessPass) return;
                if (value.trim()) draft.accessPass.qrValue = value;
                else delete draft.accessPass.qrValue;
              })
            }
            error={errors['accessPass.qrValue']}
            hint="Si lo dejas vacío, el QR usa el link público de la invitación."
            testId="pass-qr-value"
          />
        </>
      )}
    </fieldset>
  );
}
