import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveEnvelope } from '../../lib/theme';
import type { InvitationConfig } from '../../types/invitation';
import { InvitationExperience } from '../invitation/InvitationView';
import { IconEye, IconRotate, IconX } from './icons';

type Props = {
  config: InvitationConfig;
  replayToken: number;
  onReplay: () => void;
  onClose?: () => void;
};

function previewSignature(config: InvitationConfig): string {
  const { theme, event } = config;
  const photos = event.coverPhotos ?? [];
  return [
    theme.template ?? 'clasica',
    theme.preset,
    theme.typography ?? 'clasica',
    theme.paperTexture ?? 'ninguna',
    theme.envelope ?? 'sin-sobre',
    theme.tokens.bg,
    theme.tokens.bgWarm,
    theme.tokens.primary,
    theme.tokens.accent,
    theme.tokens.text,
    theme.tokens.gold,
    photos.length,
    photos[0]?.src.slice(0, 96) ?? '',
  ].join('|');
}

function missingDetails(config: InvitationConfig): string[] {
  const { event } = config;
  const missing: string[] = [];
  if (!event.honoreeName.trim()) missing.push('El nombre del evento');
  if (!event.motive.trim()) missing.push('El título de la invitación');
  if (!event.dateTime.trim() || !Number.isFinite(new Date(event.dateTime).getTime())) {
    missing.push('La fecha del evento');
  }
  return missing;
}

export function PhonePreview({ config, replayToken, onReplay, onClose }: Props) {
  const signature = useMemo(() => previewSignature(config), [config]);
  const signatureRef = useRef(signature);
  const [flashKey, setFlashKey] = useState(0);
  const missing = missingDetails(config);
  const ready = missing.length === 0;
  const envelope = resolveEnvelope(config.theme);
  const showReplay = ready && envelope === 'con-sobre';

  useEffect(() => {
    if (signatureRef.current === signature) return;
    signatureRef.current = signature;
    setFlashKey((key) => key + 1);
  }, [signature]);

  return (
    <div className="bld-preview" data-testid="phone-preview">
      <div className="bld-preview-head">
        <div className="bld-preview-heading">
          <p className="bld-preview-eyebrow">Vista previa en vivo</p>
          <p className="bld-preview-title">Tu invitación</p>
        </div>
        <div className="bld-preview-head-actions">
          {showReplay && (
            <button type="button" className="bld-replay" data-testid="replay-envelope" onClick={onReplay}>
              <IconRotate />
              <span>Reproducir sobre</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              className="bld-sheet-close"
              data-testid="close-preview"
              aria-label="Cerrar vista previa"
              onClick={onClose}
            >
              <IconX />
            </button>
          )}
        </div>
      </div>

      <div className="bld-phone-frame">
        <span className="bld-phone-island" aria-hidden="true" />
        {flashKey > 0 && <span key={flashKey} className="bld-phone-flash" aria-hidden="true" />}
        <div
          className="bld-phone-screen"
          data-testid="phone-screen"
          tabIndex={0}
          role="region"
          aria-label="Vista previa de la invitación"
        >
          {ready ? (
            <InvitationExperience config={config} preview replayToken={replayToken} />
          ) : (
            <div className="bld-preview-empty" data-testid="preview-empty">
              <span className="bld-preview-empty-icon" aria-hidden="true">
                <IconEye />
              </span>
              <p className="bld-preview-empty-title">Completa los detalles del evento…</p>
              <p className="bld-preview-empty-desc">
                En cuanto tengas lo básico, aquí verás tu invitación tomar forma.
              </p>
              <ul className="bld-preview-empty-list">
                {missing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="bld-preview-notes">
        <p>Cada invitado verá su propio nombre aquí. Esta es una vista previa en vivo de tu invitación.</p>
        <p>Vista previa · La invitación final puede variar ligeramente.</p>
      </div>
    </div>
  );
}
