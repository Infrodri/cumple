import { useEffect, useRef } from 'react';
import { useInvitation } from '../../hooks/useInvitation';
import { useReveal } from '../../hooks/useReveal';
import { applyDocumentMeta } from '../../lib/meta';
import { toCssVars } from '../../lib/theme';
import { Album } from './Album';
import { AccessPass } from './AccessPass';
import { Cover } from './Cover';
import { Dedication } from './Dedication';
import { DressCode } from './DressCode';
import { Family } from './Family';
import { Footer } from './Footer';
import { Gallery } from './Gallery';
import { Gifts } from './Gifts';
import { Itinerary } from './Itinerary';
import { MusicToggle } from './MusicToggle';
import { Rsvp } from './Rsvp';
import { When } from './When';
import { Where } from './Where';
import { Words } from './Words';

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function InvitationView() {
  const { config } = useInvitation();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    applyDocumentMeta(config);
  }, [config]);

  useReveal([config]);

  const handleContinue = () => {
    if (config.music && config.music.autoplayOnContinue) {
      audioRef.current?.play().catch(() => undefined);
    }
    const target = document.getElementById('inv-after-cover');
    target?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const hasFamily = config.family.parents.length > 0 || config.family.padrinos.length > 0;
  const hasGifts = Boolean(config.gifts.table || (config.gifts.bank && config.gifts.bank.rows.length > 0));

  return (
    <div className="inv-root" style={toCssVars(config.theme.tokens)}>
      <div className="inv-canvas" data-invitation-canvas>
        <main>
          <Cover config={config} onContinue={handleContinue} />
          <div id="inv-after-cover" />
          {config.event.dedication && <Dedication dedication={config.event.dedication} />}
          {hasFamily && <Family family={config.family} />}
          <When config={config} />
          {config.venues.length > 0 && <Where venues={config.venues} />}
          {config.itinerary.length > 0 && <Itinerary items={config.itinerary} />}
          {config.dressCode && <DressCode dressCode={config.dressCode} />}
          {config.event.closingMessage?.trim() && <Words text={config.event.closingMessage} />}
          {config.gallery.length > 0 && <Gallery items={config.gallery} />}
          {config.rsvp && <Rsvp rsvp={config.rsvp} />}
          {config.album && <Album album={config.album} />}
          {hasGifts && <Gifts gifts={config.gifts} />}
          {config.accessPass && <AccessPass pass={config.accessPass} />}
        </main>
        <Footer config={config} />
        {config.music && <MusicToggle music={config.music} audioRef={audioRef} />}
      </div>
    </div>
  );
}
