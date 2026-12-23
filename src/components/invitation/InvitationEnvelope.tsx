import type { InvitationConfig } from '../../types/invitation';

type Props = {
  config: InvitationConfig;
  opening: boolean;
  onOpen: () => void;
  preview?: boolean;
};

export function InvitationEnvelope({ config, opening, onOpen, preview = false }: Props) {
  const name = config.event.honoreeName.trim() || 'Tu invitación';
  const monogram = config.event.monogram.trim().slice(0, 2) || name.charAt(0).toUpperCase() || 'I';
  const subtitle = config.event.motive.trim();

  return (
    <div
      className={`inv-envelope${opening ? ' is-opening' : ''}`}
      role={preview ? 'group' : 'dialog'}
      aria-modal={preview ? undefined : true}
      aria-label={`Sobre de invitación de ${name}`}
      data-testid={preview ? 'preview-envelope' : 'invitation-envelope'}
    >
      <div className="inv-envelope-scene">
        <div className="inv-envelope-back" aria-hidden="true" />
        <div className="inv-envelope-letter" aria-hidden="true">
          <span className="inv-envelope-letter-mark">{monogram}</span>
          <span className="inv-envelope-letter-name">{name}</span>
          {subtitle && <span className="inv-envelope-letter-sub">{subtitle}</span>}
        </div>
        <div className="inv-envelope-pocket" aria-hidden="true" />
        <div className="inv-envelope-flap" aria-hidden="true" />
        <button
          type="button"
          className="inv-wax-seal"
          onClick={onOpen}
          disabled={opening}
          data-testid={preview ? 'preview-open-envelope' : 'open-envelope'}
          aria-label={`Abrir invitación de ${name}`}
        >
          <span className="inv-wax-seal-letter" aria-hidden="true">
            {monogram}
          </span>
        </button>
      </div>
      <p className="inv-envelope-hint">{opening ? 'Abriendo…' : 'Toca el sello para abrir tu invitación'}</p>
    </div>
  );
}
