import { TextField, ToggleField } from '../ui/Field';
import type { SectionProps } from './sectionProps';

export function MusicSection({ config, mutate, errors }: SectionProps) {
  const music = config.music;
  return (
    <fieldset className="cfg-section" data-testid="section-music">
      <legend>Música de fondo</legend>
      <ToggleField
        label="Mostrar música de fondo"
        checked={Boolean(music)}
        onChange={(checked) =>
          mutate((draft) => {
            if (checked) draft.music = { audioUrl: '', title: 'Música de fondo', autoplayOnContinue: true };
            else delete draft.music;
          })
        }
        testId="music-enabled-toggle"
      />
      {music && (
        <>
          <TextField
            label="URL del audio"
            type="url"
            value={music.audioUrl}
            onChange={(value) => mutate((draft) => { if (draft.music) draft.music.audioUrl = value; })}
            error={errors['music.audioUrl']}
            hint="Un archivo mp3/wav accesible por https:// o una ruta del sitio como /audio/music.wav."
            testId="music-url"
          />
          <TextField
            label="Título (opcional)"
            value={music.title ?? ''}
            onChange={(value) =>
              mutate((draft) => {
                if (!draft.music) return;
                if (value.trim()) draft.music.title = value;
                else delete draft.music.title;
              })
            }
            error={errors['music.title']}
            testId="music-title"
          />
          <ToggleField
            label="Iniciar la música al pulsar «Continúa»"
            checked={music.autoplayOnContinue}
            onChange={(checked) =>
              mutate((draft) => {
                if (draft.music) draft.music.autoplayOnContinue = checked;
              })
            }
            testId="music-autoplay"
          />
        </>
      )}
    </fieldset>
  );
}
