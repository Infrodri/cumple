import { TextField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function FamilySection({ config, mutate, errors }: SectionProps) {
  const { parents, padrinos } = config.family;
  return (
    <fieldset className="cfg-section" data-testid="section-family">
      <legend>Familia</legend>

      <h3 className="cfg-subtitle">Padres</h3>
      <div className="cfg-list" data-testid="parents-list">
        {parents.map((entry, index) => (
          <div className="cfg-list-row" key={index}>
            <TextField
              label={`Parentesco ${index + 1}`}
              value={entry.role}
              onChange={(value) => mutate((draft) => { draft.family.parents[index].role = value; })}
              error={errors[`family.parents.${index}.role`]}
              testId={`parent-${index}-role`}
            />
            <TextField
              label={`Nombre ${index + 1}`}
              value={entry.name}
              onChange={(value) => mutate((draft) => { draft.family.parents[index].name = value; })}
              error={errors[`family.parents.${index}.name`]}
              testId={`parent-${index}-name`}
            />
            <button
              type="button"
              className="cfg-btn-ghost"
              onClick={() => mutate((draft) => { draft.family.parents.splice(index, 1); })}
              aria-label={`Quitar padre/madre ${index + 1}`}
              data-testid={`remove-parent-${index}`}
            >
              Quitar
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="cfg-btn-add"
        onClick={() => mutate((draft) => { draft.family.parents.push({ role: 'Padre', name: '' }); })}
        data-testid="add-parent"
      >
        + Agregar padre/madre
      </button>

      <h3 className="cfg-subtitle">Padrinos</h3>
      <div className="cfg-list" data-testid="padrinos-list">
        {padrinos.map((entry, index) => (
          <div className="cfg-list-row" key={index}>
            <TextField
              label={`Etiqueta ${index + 1} (opcional)`}
              value={entry.role}
              onChange={(value) => mutate((draft) => { draft.family.padrinos[index].role = value; })}
              error={errors[`family.padrinos.${index}.role`]}
              testId={`padrino-${index}-role`}
            />
            <TextField
              label={`Nombre ${index + 1}`}
              value={entry.name}
              onChange={(value) => mutate((draft) => { draft.family.padrinos[index].name = value; })}
              error={errors[`family.padrinos.${index}.name`]}
              testId={`padrino-${index}-name`}
            />
            <button
              type="button"
              className="cfg-btn-ghost"
              onClick={() => mutate((draft) => { draft.family.padrinos.splice(index, 1); })}
              aria-label={`Quitar padrino ${index + 1}`}
              data-testid={`remove-padrino-${index}`}
            >
              Quitar
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="cfg-btn-add"
        onClick={() => mutate((draft) => { draft.family.padrinos.push({ role: 'Padrinos', name: '' }); })}
        data-testid="add-padrino"
      >
        + Agregar padrino
      </button>
    </fieldset>
  );
}
