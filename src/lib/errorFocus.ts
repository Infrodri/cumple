export type ErrorTarget = {
  testId: string;
  section: 'main' | 'advanced';
  /** Abre el panel plegable de dirección antes de enfocar. */
  expandAddress?: boolean;
};

const MAIN_TARGETS: Record<string, string> = {
  'event.honoreeName': 'event-name',
  'event.motive': 'event-motive',
  'event.dateTime': 'event-date',
  'event.coverMessage': 'event-cover-message',
  'event.coverPhotos': 'cover-photo-uploader',
  'venues.0.name': 'place-name',
  'venues.0.address': 'place-address',
};

const ADVANCED_EXACT: Record<string, string> = {
  'event.kicker': 'event-kicker',
  'event.monogram': 'event-monogram',
  'event.endDateTime': 'event-end-datetime',
  'event.closingMessage': 'event-closing-message',
  'event.dedication.kicker': 'event-dedication-kicker',
  'event.dedication.label': 'event-dedication-label',
  'theme.tokens': 'section-theme',
  'family.parents': 'parents-list',
  'family.padrinos': 'padrinos-list',
  'venues': 'section-venues',
  'itinerary': 'section-itinerary',
  'dressCode.text': 'dresscode-text',
  'dressCode.note': 'dresscode-note',
  'dressCode.palette': 'section-dresscode',
  'gallery': 'section-gallery',
  'rsvp.message': 'rsvp-message',
  'rsvp.deadlineText': 'rsvp-deadline',
  'rsvp.note': 'rsvp-note',
  'gifts.table': 'gift-table-toggle',
  'gifts.table.storeName': 'gift-store',
  'gifts.table.url': 'gift-url',
  'gifts.table.note': 'gift-note',
  'gifts.bank.intro': 'gift-bank-intro',
  'gifts.bank.rows': 'add-bank-row',
  'album.url': 'album-url',
  'album.caption': 'album-caption',
  'accessPass.title': 'pass-title',
  'accessPass.subtitle': 'pass-subtitle',
  'accessPass.code': 'pass-code',
  'accessPass.qrValue': 'pass-qr-value',
  'music.audioUrl': 'music-url',
  'music.title': 'music-title',
  'music.autoplayOnContinue': 'music-autoplay',
};

function advanced(path: string): ErrorTarget | null {
  if (Object.prototype.hasOwnProperty.call(ADVANCED_EXACT, path)) {
    return { testId: ADVANCED_EXACT[path], section: 'advanced' };
  }
  let match = /^event\.coverPhotos\.\d+\.src$/.exec(path);
  if (match) return { testId: 'cover-photo-uploader', section: 'main' };

  match = /^theme\.tokens\.([A-Za-z]+)$/.exec(path);
  if (match) return { testId: `theme-token-${match[1]}`, section: 'advanced' };

  match = /^family\.parents\.(\d+)\.(role|name)$/.exec(path);
  if (match) return { testId: `parent-${match[1]}-${match[2]}`, section: 'advanced' };

  match = /^family\.padrinos\.(\d+)\.(role|name)$/.exec(path);
  if (match) return { testId: `padrino-${match[1]}-${match[2]}`, section: 'advanced' };

  match = /^venues\.(\d+)\.(label|kind|name|address|time|mapQuery|mapUrl)$/.exec(path);
  if (match) return { testId: `venue-${match[1]}-${match[2]}`, section: 'advanced' };

  match = /^itinerary\.(\d+)\.(time|title|detail|icon)$/.exec(path);
  if (match) return { testId: `itinerary-${match[1]}-${match[2]}`, section: 'advanced' };

  match = /^dressCode\.palette\.(\d+)$/.exec(path);
  if (match) return { testId: `palette-${match[1]}`, section: 'advanced' };

  match = /^gallery\.(\d+)\.(src|alt)$/.exec(path);
  if (match) return { testId: `gallery-${match[1]}-${match[2]}`, section: 'advanced' };

  match = /^gifts\.bank\.rows\.(\d+)\.(label|value)$/.exec(path);
  if (match) return { testId: `bank-row-${match[1]}-${match[2]}`, section: 'advanced' };

  return null;
}

/**
 * Traduce la ruta de un error de validación al campo del builder que lo causa
 * para que la lista de errores pueda llevar el foco directo al input.
 */
export function resolveErrorTarget(path: string): ErrorTarget | null {
  if (path === 'venues.0.address') {
    return { testId: 'place-address', section: 'main', expandAddress: true };
  }
  const main = MAIN_TARGETS[path];
  if (main) return { testId: main, section: 'main' };
  return advanced(path);
}
