import { useEffect, useRef } from 'react';
import type { ValidationErrors } from '../../lib/validate';
import type { InvitationConfig } from '../../types/invitation';
import { CoverPhotoUploader } from './CoverPhotoUploader';
import { EventDetailsFields, EventNameField, GuestMessageField } from './CoreFields';
import { DesignControls } from './DesignControls';
import { IconArrowLeft, IconArrowRight, IconCheck, IconX } from './icons';
import type { Mutate } from './sectionProps';

const STEPS = [
  {
    label: 'Lo esencial',
    title: 'Empecemos por lo esencial',
    description: 'El nombre, la fecha y el lugar. Puedes ajustar todo más tarde.',
  },
  {
    label: 'Diseño',
    title: 'Elige el estilo',
    description: 'Plantilla, colores, tipografía, papel y sobre. Cada cambio aparece en la vista previa.',
  },
  {
    label: 'Fotos y mensaje',
    title: 'Las últimas pinceladas',
    description: 'Agrega hasta 10 fotos de portada y escribe unas palabras para tus invitados.',
  },
] as const;

type Props = {
  config: InvitationConfig;
  mutate: Mutate;
  errors: ValidationErrors;
  warnings: string[];
  step: number;
  onStepChange: (step: number) => void;
  onExit: () => void;
  onFinish: () => void;
};

export function GuidedMode({ config, mutate, errors, warnings, step, onStepChange, onExit, onFinish }: Props) {
  const safeStep = Math.min(Math.max(step, 0), STEPS.length - 1);
  const current = STEPS[safeStep];
  const sectionRef = useRef<HTMLElement | null>(null);
  const previousStep = useRef(safeStep);

  useEffect(() => {
    if (previousStep.current === safeStep) return;
    previousStep.current = safeStep;
    const node = sectionRef.current;
    if (!node) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const top = node.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(top, 0), behavior: reduce ? 'auto' : 'smooth' });
  }, [safeStep]);

  const progress = Math.round(((safeStep + 1) / STEPS.length) * 100);

  return (
    <section className="bld-guided" data-testid="guided-mode" ref={sectionRef} aria-labelledby="bld-guide-title">
      <header className="bld-guide-head">
        <div>
          <p className="bld-eyebrow">Guía paso a paso</p>
          <ol className="bld-guide-steps" aria-label="Pasos de la guía">
            {STEPS.map((item, index) => (
              <li
                key={item.label}
                className={`bld-guide-step${index === safeStep ? ' is-current' : ''}${index < safeStep ? ' is-done' : ''}`}
                aria-current={index === safeStep ? 'step' : undefined}
              >
                <span className="bld-guide-step-num" aria-hidden="true">
                  {index < safeStep ? <IconCheck /> : index + 1}
                </span>
                <span className="bld-guide-step-label">{item.label}</span>
              </li>
            ))}
          </ol>
        </div>
        <button type="button" className="bld-guide-exit" data-testid="guide-exit" onClick={onExit}>
          <IconX />
          <span>Salir de la guía</span>
        </button>
      </header>

      <div
        className="bld-guide-progress"
        role="progressbar"
        aria-label="Progreso de la guía"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={safeStep + 1}
        aria-valuetext={`Paso ${safeStep + 1} de ${STEPS.length}: ${current.label}`}
      >
        <span className="bld-guide-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="bld-guide-panel" key={safeStep}>
        <div className="bld-guide-heading">
          <p className="bld-guide-count">
            Paso {safeStep + 1} de {STEPS.length}
          </p>
          <h2 id="bld-guide-title" className="bld-guide-title">
            {current.title}
          </h2>
          <p className="bld-guide-desc">{current.description}</p>
        </div>

        <div className="bld-guide-body">
          {safeStep === 0 && (
            <>
              <EventNameField config={config} mutate={mutate} errors={errors} />
              <EventDetailsFields config={config} mutate={mutate} errors={errors} />
            </>
          )}
          {safeStep === 1 && <DesignControls config={config} mutate={mutate} warnings={warnings} />}
          {safeStep === 2 && (
            <>
              <CoverPhotoUploader
                photos={config.event.coverPhotos ?? []}
                errors={errors}
                onChange={(photos) =>
                  mutate((draft) => {
                    draft.event.coverPhotos = photos;
                  })
                }
              />
              <GuestMessageField config={config} mutate={mutate} errors={errors} />
            </>
          )}
        </div>
      </div>

      <footer className="bld-guide-nav">
        {safeStep > 0 ? (
          <button
            type="button"
            className="bld-btn bld-btn-quiet"
            data-testid="guide-back"
            onClick={() => onStepChange(safeStep - 1)}
          >
            <IconArrowLeft />
            <span>Atrás</span>
          </button>
        ) : (
          <span className="bld-guide-nav-hint">Todo se guarda al finalizar</span>
        )}
        <button
          type="button"
          className="bld-btn bld-btn-primary"
          data-testid="guide-next"
          onClick={() => {
            if (safeStep === STEPS.length - 1) onFinish();
            else onStepChange(safeStep + 1);
          }}
        >
          <span>{safeStep === STEPS.length - 1 ? 'Finalizar y ver todo' : 'Siguiente'}</span>
          <IconArrowRight />
        </button>
      </footer>
    </section>
  );
}
