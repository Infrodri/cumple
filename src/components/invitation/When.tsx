import type { InvitationConfig } from '../../types/invitation';
import { buildGoogleCalendarUrl } from '../../lib/calendar';
import { formatLongDate, formatTime24, formatWeekday, pad2, parseLocal } from '../../lib/format';
import { useCountdown } from '../../hooks/useCountdown';
import { Ornament } from '../ui/Ornament';

type Props = {
  config: InvitationConfig;
};

export function When({ config }: Props) {
  const { event } = config;
  const date = parseLocal(event.dateTime);
  const valid = Number.isFinite(date.getTime());
  const remaining = useCountdown(event.dateTime);
  const calendarUrl = buildGoogleCalendarUrl(config);

  const units: Array<[string, number, boolean]> = [
    ['Días', remaining.days, false],
    ['Horas', remaining.hours, true],
    ['Min', remaining.minutes, true],
    ['Seg', remaining.seconds, true],
  ];

  return (
    <section className="inv-section inv-when" data-section="when" data-reveal>
      <p className="inv-kicker">Cuándo</p>
      {valid && (
        <>
          <p className="inv-when-weekday">{formatWeekday(date)}</p>
          <p className="inv-when-time">{formatTime24(date)}</p>
          <p className="inv-when-date">{formatLongDate(date)}</p>
        </>
      )}
      <div className="inv-countdown" data-testid="countdown" role="timer" aria-label="Cuenta regresiva para la celebración">
        {units.map(([label, value, padded]) => (
          <div className="inv-countdown-unit" key={label}>
            <span className="inv-countdown-num" data-testid={`countdown-${label.toLowerCase()}`}>
              {padded ? pad2(value) : String(value)}
            </span>
            <span className="inv-countdown-label">{label}</span>
          </div>
        ))}
      </div>
      <a
        className="inv-btn inv-btn-outline inv-btn-sm"
        href={calendarUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="calendar-link"
      >
        Agregar al calendario
      </a>
      <Ornament variant="divider" />
    </section>
  );
}
