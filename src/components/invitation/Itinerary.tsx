import type { ItineraryItem } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';

type Props = {
  items: ItineraryItem[];
};

export function Itinerary({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="inv-section inv-itin" data-section="itinerary" data-reveal>
      <p className="inv-kicker">Acto de la velada</p>
      <h2 className="inv-heading">Itinerario</h2>
      <ol className="inv-timeline">
        {items.map((item, index) => (
          <li className="inv-timeline-item" key={index}>
            <span className="inv-timeline-time">{item.time}</span>
            <span className="inv-timeline-mark" aria-hidden="true">
              {item.icon?.trim() || '✦'}
            </span>
            <div className="inv-timeline-body">
              <h3 className="inv-timeline-title">{item.title}</h3>
              {item.detail?.trim() && <p className="inv-timeline-detail">{item.detail}</p>}
            </div>
          </li>
        ))}
      </ol>
      <Ornament variant="divider" />
    </section>
  );
}
