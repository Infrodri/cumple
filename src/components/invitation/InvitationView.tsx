import { useEffect, useRef, useState } from 'react';
import { useInvitation } from '../../hooks/useInvitation';
import { useReveal } from '../../hooks/useReveal';
import { applyDocumentMeta } from '../../lib/meta';
import { resolveEnvelope, resolvePaperTexture, resolveTemplate, toCssVars } from '../../lib/theme';
import type { InvitationConfig } from '../../types/invitation';
import { Album } from './Album';
import { AccessPass } from './AccessPass';
import { Cover } from './Cover';
import { Dedication } from './Dedication';
import { DressCode } from './DressCode';
import { Family } from './Family';
import { Footer } from './Footer';
import { Gallery } from './Gallery';
import { Gifts } from './Gifts';
import { InvitationEnvelope } from './InvitationEnvelope';
import { Itinerary } from './Itinerary';
import { MusicToggle } from './MusicToggle';
import { Rsvp } from './Rsvp';
import { When } from './When';
import { Where } from './Where';
import { Words } from './Words';

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

type ExperienceProps = {
  config: InvitationConfig;
  preview?: boolean;
  replayToken?: number;
};

export function InvitationExperience({ config, preview = false, replayToken = 0 }: ExperienceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const openingTimer = useRef<number | null>(null);
  const envelopeMode = resolveEnvelope(config.theme);
  const [envelopeOpen, setEnvelopeOpen] = useState(envelopeMode !== 'con-sobre');
  const [envelopeOpening, setEnvelopeOpening] = useState(false);

  useEffect(() => {
    if (!preview) applyDocumentMeta(config);
  }, [config, preview]);

  useReveal([config, preview], !preview);

  useEffect(() => {
    if (openingTimer.current !== null) {
      window.clearTimeout(openingTimer.current);
      openingTimer.current = null;
    }
    setEnvelopeOpening(false);
    setEnvelopeOpen(envelopeMode !== 'con-sobre');
    if (preview) {
      rootRef.current?.closest<HTMLElement>('.bld-phone-screen')?.scrollTo({ top: 0 });
    }
  }, [envelopeMode, replayToken, preview]);

  useEffect(
    () => () => {
      if (openingTimer.current !== null) window.clearTimeout(openingTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (preview) return;
    const previous = document.documentElement.style.overflow;
    if (!envelopeOpen) document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [envelopeOpen, preview]);

  const handleOpenEnvelope = () => {
    if (envelopeOpening) return;
    setEnvelopeOpening(true);
    const delay = prefersReducedMotion() ? 0 : 960;
    openingTimer.current = window.setTimeout(() => {
      openingTimer.current = null;
      setEnvelopeOpen(true);
      setEnvelopeOpening(false);
      window.requestAnimationFrame(() => {
        rootRef.current?.querySelector<HTMLElement>('.inv-name')?.focus({ preventScroll: true });
      });
    }, delay);
  };

  const handleContinue = () => {
    if (!preview && config.music?.autoplayOnContinue) {
      audioRef.current?.play().catch(() => undefined);
    }
    const target = rootRef.current?.querySelector<HTMLElement>('#inv-after-cover');
    if (!target) return;
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    const scroller = preview ? rootRef.current?.closest<HTMLElement>('.bld-phone-screen') : null;
    if (scroller) {
      const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      scroller.scrollTo({ top, behavior });
    } else {
      target.scrollIntoView({ behavior, block: 'start' });
    }
  };

  const hasFamily = config.family.parents.length > 0 || config.family.padrinos.length > 0;
  const hasGifts = Boolean(config.gifts.table || (config.gifts.bank && config.gifts.bank.rows.length > 0));
  const template = resolveTemplate(config.theme);
  const paper = resolvePaperTexture(config.theme);

  return (
    <div
      ref={rootRef}
      className={`inv-root inv-template-${template} inv-paper-${paper}${preview ? ' inv-root--preview' : ''}`}
      style={toCssVars(config.theme.tokens)}
      data-template={template}
      data-paper={paper}
    >
      {!envelopeOpen && (
        <InvitationEnvelope config={config} opening={envelopeOpening} onOpen={handleOpenEnvelope} preview={preview} />
      )}
      <div className="inv-canvas" data-invitation-canvas>
        <main>
          <Cover config={config} onContinue={handleContinue} />
          <div id="inv-after-cover" />
          {config.event.dedication && <Dedication dedication={config.event.dedication} />}
          {hasFamily && <Family family={config.family} />}
          <When config={config} />
          {config.venues.length > 0 && <Where venues={config.venues} preview={preview} />}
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
        {!preview && config.music && <MusicToggle music={config.music} audioRef={audioRef} />}
      </div>
    </div>
  );
}

export function InvitationView() {
  const { config } = useInvitation();
  return <InvitationExperience config={config} />;
}
