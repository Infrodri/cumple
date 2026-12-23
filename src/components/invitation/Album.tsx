import type { InvitationConfig } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';
import { QRCode } from '../ui/QRCode';

type Props = {
  album: NonNullable<InvitationConfig['album']>;
};

export function Album({ album }: Props) {
  return (
    <section className="inv-section inv-album" data-section="album" data-reveal>
      <p className="inv-kicker">Álbum en vivo</p>
      <h2 className="inv-heading">{album.caption?.trim() || 'Álbum del evento'}</h2>
      <a className="inv-btn inv-btn-outline" href={album.url} target="_blank" rel="noopener noreferrer" data-testid="album-link">
        Ver álbum del evento
      </a>
      <QRCode value={album.url} title="Código QR del álbum del evento" testId="qr-album" />
      <p className="inv-hint">Escanea para ver y subir tus fotos</p>
      <Ornament variant="divider" />
    </section>
  );
}
