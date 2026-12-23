import { TextField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function AlbumSection({ config, mutate, errors }: SectionProps) {
  const album = config.album;
  return (
    <fieldset className="cfg-section" data-testid="section-album">
      <legend>Álbum colaborativo</legend>
      <ToggleField
        label="Mostrar álbum en vivo con link y código QR"
        checked={Boolean(album)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.album = { url: '', caption: 'Comparte tus fotos de la noche' };
            else delete draft.album;
          })
        }
        testId="album-toggle"
      />
      {album && (
        <>
          <TextField
            label="Link del álbum (Google Photos / Drive compartido)"
            type="url"
            value={album.url}
            onChange={(value) => mutate((draft) => { if (draft.album) draft.album.url = value; })}
            error={errors['album.url']}
            hint="El QR de la invitación codifica exactamente este link. Debe ser accesible para tus invitados."
            testId="album-url"
          />
          <TextField
            label="Título o caption (opcional)"
            value={album.caption ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.album) return;
                if (value.trim()) draft.album.caption = value;
                else delete draft.album.caption;
              })
            }
            error={errors['album.caption']}
            testId="album-caption"
          />
        </>
      )}
    </fieldset>
  );
}
