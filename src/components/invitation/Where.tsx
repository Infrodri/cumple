import type { Venue } from '../../types/invitation';
import { pad2 } from '../../lib/format';
import { Ornament } from '../ui/Ornament';

type Props = {
  venues: Venue[];
};

export function Where({ venues }: Props) {
  if (venues.length === 0) return null;

  return (
    <section className="inv-section inv-where" data-section="where" data-reveal>
      <p className="inv-kicker">Dónde</p>
      {venues.map((venue, index) => {
        const mapQuery = venue.mapQuery.trim() || `${venue.name}, ${venue.address}`;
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
            <p className="inv-venue-address">{venue.address}</p>
            <iframe
              className="inv-map"
              src={embedSrc}
              title={`Mapa de ${venue.name}`}
              loading="lazy"
              height={180}
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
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
