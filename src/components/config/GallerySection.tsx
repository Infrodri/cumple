import { TextField } from '../ui/Field';
import { moveItem, type SectionProps } from './sectionProps';

export function GallerySection({ config, mutate, errors }: SectionProps) {
  const gallery = config.gallery;
  return (
    <fieldset className="cfg-section" data-testid="section-gallery">
      <legend>Galería</legend>
      {gallery.length === 0 && <p className="cfg-empty">Sin fotos: la sección «Galería» no se muestra.</p>}
      {gallery.map((item, index) => (
        <div className="cfg-card" key={index} data-testid={`gallery-card-${index}`}>
          <div className="cfg-card-head">
            <h3 className="cfg-card-title">Foto {index + 1}</h3>
            <div className="cfg-card-actions">
              <button
                type="button"
                className="cfg-icon-btn"
                disabled={index === 0}
                onClick={() => mutate((draft) => moveItem(draft.gallery, index, index - 1))}
                aria-label={`Subir foto ${index + 1}`}
                data-testid={`gallery-${index}-up`}
              >
                ↑
              </button>
              <button
                type="button"
                className="cfg-icon-btn"
                disabled={index === gallery.length - 1}
                onClick={() => mutate((draft) => moveItem(draft.gallery, index, index + 1))}
                aria-label={`Bajar foto ${index + 1}`}
                data-testid={`gallery-${index}-down`}
              >
                ↓
              </button>
              <button
                type="button"
                className="cfg-btn-ghost"
                onClick={() => mutate((draft) => { draft.gallery.splice(index, 1); })}
                aria-label={`Quitar foto ${index + 1}`}
                data-testid={`gallery-${index}-remove`}
              >
                Quitar
              </button>
            </div>
          </div>
          <TextField
            label="URL de la imagen"
            type="url"
            value={item.src}
            onChange={(value) => mutate((draft) => { draft.gallery[index].src = value; })}
            error={errors[`gallery.${index}.src`]}
            hint="Puede ser una URL https:// o una ruta del sitio que empiece con /."
            testId={`gallery-${index}-src`}
          />
          <TextField
            label="Texto alternativo"
            value={item.alt}
            onChange={(value) => mutate((draft) => { draft.gallery[index].alt = value; })}
            error={errors[`gallery.${index}.alt`]}
            testId={`gallery-${index}-alt`}
          />
        </div>
      ))}
      <button
        type="button"
        className="cfg-btn-add"
        onClick={() => mutate((draft) => { draft.gallery.push({ src: '', alt: '' }); })}
        data-testid="add-gallery"
      >
        + Agregar foto
      </button>
    </fieldset>
  );
}
