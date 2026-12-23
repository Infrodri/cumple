import type { Venue } from '../../types/invitation';
import { pad2 } from '../../lib/format';
import { Ornament } from '../ui/Ornament';

type Props = {
  venues: Venue[];
  preview?: boolean;
};

export function Where({ venues, preview = false }: Props) {
  if (venues.length === 0) return null;

  return (
    <section className="inv-section inv-where" data-section="where" data-reveal>
      <p className="inv-kicker">Dónde</p>
      {venues.map((venue, index) => {
        const fallbackQuery = [venue.name, venue.address].filter((part) => part.trim()).join(', ');
        const mapQuery = venue.mapQuery.trim() || fallbackQuery;
        const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed&z=15`;
        const directionsUrl = venue.mapUrl?.trim()
          ? venue.mapUrl.trim()
          : `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}`;
        return (
          <article className="inv-venue" key={index} data-testid={`venue-${index}`}>
            <span className="inv-venue-index" aria-hidden="true">
              {pad2(index + 1)}
            </span>
            <p className="inv-kicker">{venue.label}</p>
            <h3 className="inv-venue-name">{venue.name}</h3>
            {venue.time?.trim() && <p className="inv-venue-time">{venue.time}</p>}
            {venue.address?.trim() && <p className="inv-venue-address">{venue.address}</p>}
            {preview ? (
              <div className="inv-map inv-map-placeholder" role="img" aria-label={`Mapa de ${venue.name}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <span>El mapa se activa al abrir la invitación</span>
              </div>
            ) : (
              <iframe
                className="inv-map"
                src={embedSrc}
                title={`Mapa de ${venue.name}`}
                loading="lazy"
                height={180}
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
            <a
              className="inv-btn inv-btn-outline inv-btn-sm"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Cómo llegar a ${venue.name}`}
            >
              Cómo llegar
            </a>
          </article>
        );
      })}
      <Ornament variant="divider" />
    </section>
  );
}
