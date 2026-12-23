import { useRef, useState } from 'react';
import { coverPhotoAlt, fileToCoverDataUrl } from '../../lib/image';
import { isValidImageSource, MAX_COVER_PHOTOS } from '../../lib/validate';
import type { GalleryItem } from '../../types/invitation';
import type { ValidationErrors } from '../../lib/validate';
import { IconImage, IconUpload, IconX } from './icons';

type Props = {
  photos: GalleryItem[];
  errors?: ValidationErrors;
  onChange: (photos: GalleryItem[]) => void;
};

export function CoverPhotoUploader({ photos, errors = {}, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const full = photos.length >= MAX_COVER_PHOTOS;
  const disabled = uploading || full;

  const handleFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    setUploadError(null);

    const remaining = MAX_COVER_PHOTOS - photos.length;
    if (remaining <= 0) {
      setUploadError(`Ya agregaste el máximo de ${MAX_COVER_PHOTOS} fotos de portada.`);
      return;
    }

    const accepted = files.slice(0, remaining);
    setUploading(true);
    try {
      const converted: GalleryItem[] = [];
      for (let index = 0; index < accepted.length; index += 1) {
        const file = accepted[index];
        const src = await fileToCoverDataUrl(file);
        converted.push({ src, alt: coverPhotoAlt(file.name, photos.length + index) });
      }
      onChange([...photos, ...converted]);
      if (files.length > remaining) {
        setUploadError(`Solo se agregaron ${remaining} fotos: el límite es ${MAX_COVER_PHOTOS}.`);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'No se pudieron procesar las fotos.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="bld-uploader" data-testid="cover-photo-uploader">
      <div className="bld-uploader-head">
        <div className="bld-uploader-intro">
          <span className="bld-uploader-icon" aria-hidden="true">
            <IconImage />
          </span>
          <div>
            <p className="bld-uploader-title">Fotos de portada</p>
            <p className="bld-uploader-desc">Hasta 10 fotos; se optimizan automáticamente para la invitación.</p>
          </div>
        </div>
        <span className="bld-counter" data-testid="cover-photo-count">
          {photos.length}/{MAX_COVER_PHOTOS}
        </span>
      </div>

      {photos.length > 0 && (
        <ul className="bld-thumbs" aria-label="Fotos de portada agregadas">
          {photos.map((photo, index) => (
            <li className="bld-thumb" key={`${index}-${photo.src.slice(0, 32)}`}>
              <img src={photo.src} alt={photo.alt || `Foto de portada ${index + 1}`} />
              {index === 0 && <span className="bld-thumb-badge">Portada</span>}
              <button
                type="button"
                className="bld-thumb-remove"
                aria-label={`Quitar foto ${index + 1}`}
                data-testid={`cover-photo-remove-${index}`}
                onClick={() => {
                  setUploadError(null);
                  onChange(photos.filter((_, photoIndex) => photoIndex !== index));
                }}
              >
                <IconX />
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos.length === 0 && (
        <p className="bld-uploader-empty">
          Aún no hay fotos. La portada usará tu monograma; si agregas fotos, la primera será la principal.
        </p>
      )}

      <div className="bld-uploader-actions">
        <label className={`bld-upload-btn${disabled ? ' is-disabled' : ''}`}>
          <IconUpload />
          <span>{uploading ? 'Preparando fotos…' : full ? 'Límite alcanzado' : 'Elegir fotos'}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            data-testid="cover-photo-input"
            disabled={disabled}
            onChange={(event) => {
              void handleFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </label>
        <span className="bld-uploader-hint">JPG, PNG o WebP</span>
      </div>

      {uploadError && (
        <p className="field-error" role="alert" data-testid="cover-photo-error">
          {uploadError}
        </p>
      )}
      {errors['event.coverPhotos'] && (
        <p className="field-error" role="alert">
          {errors['event.coverPhotos']}
        </p>
      )}
      {photos.some((photo) => !isValidImageSource(photo.src)) && (
        <p className="field-error" role="alert">
          Una de las fotos no tiene un formato válido.
        </p>
      )}
    </div>
  );
}
