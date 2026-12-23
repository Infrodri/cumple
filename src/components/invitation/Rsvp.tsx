import type { InvitationConfig } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';

type Props = {
  rsvp: NonNullable<InvitationConfig['rsvp']>;
};

export function Rsvp({ rsvp }: Props) {
  return (
    <section className="inv-section inv-rsvp" data-section="rsvp" data-reveal>
      <p className="inv-kicker">Confirmación</p>
      <h2 className="inv-heading">Confirma tu asistencia</h2>
      {rsvp.message?.trim() && <p className="inv-body-text">{rsvp.message}</p>}
      <p className="inv-rsvp-deadline">{rsvp.deadlineText}</p>
      {rsvp.note?.trim() && <p className="inv-rsvp-note">{rsvp.note}</p>}
      <Ornament variant="divider" />
    </section>
  );
}
