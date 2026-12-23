import { useState, type RefObject } from 'react';
import type { InvitationConfig } from '../../types/invitation';

type Props = {
  music: NonNullable<InvitationConfig['music']>;
  audioRef: RefObject<HTMLAudioElement | null>;
};

export function MusicToggle({ music, audioRef }: Props) {
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  return (
    <div className="inv-music" data-section="music">
      <audio
        ref={audioRef}
        src={music.audioUrl}
        loop
        preload="none"
        data-testid="music-audio"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      <button
        type="button"
        className="inv-music-btn"
        onClick={toggle}
        aria-label={playing ? 'Silenciar música' : 'Activar música'}
        aria-pressed={playing}
        data-testid="music-toggle"
      >
        <span aria-hidden="true" className="inv-music-icon">
          {playing ? '♪' : '♫'}
        </span>
        <span>Música</span>
      </button>
    </div>
  );
}
