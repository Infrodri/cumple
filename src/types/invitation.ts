export type ThemePreset =
  | 'ivory-gold'
  | 'burgundy-gold'
  | 'sage-gold'
  | 'midnight-gold'
  | 'blush-gold'
  | 'terracotta-gold'
  | 'custom';

export type TemplateId = 'clasica' | 'editorial' | 'minimal';
export type TypographyId = 'clasica' | 'editorial' | 'moderna' | 'custom';
export type PaperTextureId = 'ninguna' | 'ruido' | 'puntos' | 'acuarela' | 'glitter';
export type EnvelopeOption = 'con-sobre' | 'sin-sobre';
export type EventType = 'cumpleanos' | 'boda' | 'xv' | 'bautizo' | 'aniversario' | 'graduacion' | 'otro';

export type ThemeTokens = {
  primary: string;
  accent: string;
  gold: string;
  bg: string;
  bgWarm: string;
  surface: string;
  surfaceStrong: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  glowPrimary: string;
  glowAccent: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
};

export type FamilyEntry = { role: string; name: string };

export type Venue = {
  kind: string;
  label: string;
  name: string;
  address: string;
  time?: string;
  mapQuery: string;
  mapUrl?: string;
};

export type ItineraryItem = { time: string; title: string; detail?: string; icon?: string };

export type GalleryItem = { src: string; alt: string };

export type BankRow = { label: string; value: string };

export type InvitationConfig = {
  event: {
    kicker: string;
    monogram: string;
    honoreeName: string;
    motive: string;
    eventType?: EventType;
    dateTime: string;
    endDateTime?: string;
    coverMessage: string;
    closingMessage?: string;
    coverPhotos?: GalleryItem[];
    dedication?: { kicker: string; label: string };
  };
  theme: {
    preset: ThemePreset;
    tokens: ThemeTokens;
    template?: TemplateId;
    typography?: TypographyId;
    paperTexture?: PaperTextureId;
    envelope?: EnvelopeOption;
  };
  family: { parents: FamilyEntry[]; padrinos: FamilyEntry[] };
  venues: Venue[];
  itinerary: ItineraryItem[];
  dressCode?: { text: string; palette: string[]; note?: string };
  gallery: GalleryItem[];
  rsvp?: { message?: string; deadlineText: string; note?: string };
  gifts: {
    table?: { storeName?: string; url: string; note?: string };
    bank?: { intro?: string; rows: BankRow[] };
  };
  album?: { url: string; caption?: string };
  accessPass?: { title: string; subtitle: string; code: string; qrValue?: string };
  music?: { audioUrl: string; title?: string; autoplayOnContinue: boolean };
};

export type InvitationSource = 'seed' | 'local' | 'postgres';
