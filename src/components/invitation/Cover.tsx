import { useEffect, useState } from 'react';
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
  const photos = event.coverPhotos ?? [];
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    if (photoIndex >= photos.length) setPhotoIndex(0);
  }, [photoIndex, photos.length]);

  const currentPhoto = photos.length > 0 ? photos[Math.min(photoIndex, photos.length - 1)] : null;
  const goTo = (next: number) => setPhotoIndex(((next % photos.length) + photos.length) % photos.length);

  return (
    <section className="inv-section inv-cover" data-section="cover" data-reveal>
      <Ornament variant="top" />
      <p className="inv-kicker">{event.kicker}</p>
      {currentPhoto ? (
        <div className="inv-cover-photo-wrap">
          <figure className="inv-cover-photo">
            <img
              key={currentPhoto.src.slice(0, 48) + photoIndex}
              className="inv-cover-photo-img"
              src={currentPhoto.src}
              alt={currentPhoto.alt || 'Foto de portada'}
              data-testid="cover-photo"
              decoding="async"
            />
          </figure>
          {photos.length > 1 && (
            <div className="inv-cover-photo-nav">
              <button
                type="button"
                className="inv-cover-photo-btn"
                onClick={() => goTo(photoIndex - 1)}
                aria-label="Foto de portada anterior"
                data-testid="cover-photo-prev"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="inv-cover-photo-dots" aria-hidden="true">
                {photos.map((_, index) => (
                  <i key={index} className={index === photoIndex ? 'is-active' : ''} />
                ))}
              </span>
              <button
                type="button"
                className="inv-cover-photo-btn"
                onClick={() => goTo(photoIndex + 1)}
                aria-label="Foto de portada siguiente"
                data-testid="cover-photo-next"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="m9.5 5.5 6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="inv-monogram" aria-hidden="true">
          {event.monogram}
        </div>
      )}
      <h1 className="inv-name" tabIndex={-1}>
        {event.honoreeName}
      </h1>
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
