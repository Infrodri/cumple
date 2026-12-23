import type { InvitationConfig } from '../../types/invitation';
import { formatCoverDate, parseLocal } from '../../lib/format';
import { Ornament } from '../ui/Ornament';

type Props = {
  config: InvitationConfig;
  onContinue: () => void;
};

export function Cover({ config, onContinue }: Props) {
  const { event } = config;
  const date = parseLocal(event.dateTime);
  const coverDate = Number.isFinite(date.getTime()) ? formatCoverDate(date) : null;

  return (
    <section className="inv-section inv-cover" data-section="cover" data-reveal>
      <Ornament variant="top" />
      <p className="inv-kicker">{event.kicker}</p>
      <div className="inv-monogram" aria-hidden="true">
        {event.monogram}
      </div>
      <h1 className="inv-name">{event.honoreeName}</h1>
      <p className="inv-motive">{event.motive}</p>
      {coverDate && (
        <p className="inv-cover-date" aria-label="Fecha del evento" data-testid="cover-date">
          <span>{coverDate.month}</span>
          <span>{coverDate.day}</span>
          <span>{coverDate.year}</span>
        </p>
      )}
      <p className="inv-cover-message">{event.coverMessage}</p>
      <button type="button" className="inv-btn" onClick={onContinue} data-testid="continue-button">
        Continúa
      </button>
    </section>
  );
}
