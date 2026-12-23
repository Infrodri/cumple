import type { InvitationConfig } from '../../types/invitation';
import { formatLongDate, parseLocal } from '../../lib/format';

type Props = {
  config: InvitationConfig;
};

export function Footer({ config }: Props) {
  const date = parseLocal(config.event.dateTime);
  const valid = Number.isFinite(date.getTime());
  return (
    <footer className="inv-footer" data-section="footer" data-inv-footer data-reveal>
      <p>Con cariño, {config.event.honoreeName}</p>
      {valid && <p>{formatLongDate(date)}</p>}
    </footer>
  );
}
