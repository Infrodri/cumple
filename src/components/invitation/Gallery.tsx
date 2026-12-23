import { useRef, useState } from 'react';
import type { GalleryItem } from '../../types/invitation';
import { pad2 } from '../../lib/format';

type Props = {
  items: GalleryItem[];
};

export function Gallery({ items }: Props) {
  const [index, setIndex] = useState(0);
  const pointerStart = useRef<number | null>(null);
  const total = items.length;
  if (total === 0) return null;

  const current = Math.min(index, total - 1);
  const goTo = (next: number) => setIndex(((next % total) + total) % total);

  return (
    <section className="inv-section inv-gallery" data-section="gallery" data-reveal>
      <p className="inv-kicker">Galería</p>
      <div
        className="inv-carousel"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Galería de fotos"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' && total > 1) goTo(current - 1);
          if (event.key === 'ArrowRight' && total > 1) goTo(current + 1);
        }}
        onPointerDown={(event) => {
          pointerStart.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (pointerStart.current == null) return;
          const deltaX = event.clientX - pointerStart.current;
          pointerStart.current = null;
          if (Math.abs(deltaX) > 40 && total > 1) goTo(current + (deltaX < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
      >
        <figure className="inv-gallery-frame">
          <img
            className="inv-gallery-img"
            src={items[current].src}
            alt={items[current].alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            data-testid="gallery-image"
          />
        </figure>
        <div className="inv-gallery-bar">
          {total > 1 && (
            <button
              type="button"
              className="inv-gallery-nav"
              onClick={() => goTo(current - 1)}
              aria-label="Foto anterior"
              data-testid="gallery-prev"
            >
              ‹
            </button>
          )}
          <span className="inv-gallery-counter" data-testid="gallery-counter" aria-live="polite">
            {pad2(current + 1)} / {pad2(total)}
          </span>
          {total > 1 && (
            <button
              type="button"
              className="inv-gallery-nav"
              onClick={() => goTo(current + 1)}
              aria-label="Foto siguiente"
              data-testid="gallery-next"
            >
              ›
            </button>
          )}
        </div>
        {total > 1 && (
          <div className="inv-gallery-dots" role="tablist" aria-label="Elegir foto">
            {items.map((_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                role="tab"
                aria-selected={dotIndex === current}
                aria-label={`Ir a la foto ${dotIndex + 1}`}
                className={`inv-gallery-dot${dotIndex === current ? ' is-active' : ''}`}
                onClick={() => goTo(dotIndex)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
