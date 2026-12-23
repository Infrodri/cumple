import { describe, expect, it } from 'vitest';
import { seedInvitation } from '../../src/data/seed';
import {
  MAX_COVER_PHOTOS,
  isHexColor,
  isStructurallyValid,
  isValidImageSource,
  isValidStoredConfig,
  isValidUrlLike,
  validateInvitation,
} from '../../src/lib/validate';

describe('isHexColor', () => {
  it('accepts 3 and 6 digit hex colors', () => {
    expect(isHexColor('#fff')).toBe(true);
    expect(isHexColor('#C9A961')).toBe(true);
    expect(isHexColor(' #c9a961 ')).toBe(true);
  });

  it('rejects invalid colors', () => {
    expect(isHexColor('C9A961')).toBe(false);
    expect(isHexColor('#12345')).toBe(false);
    expect(isHexColor('red')).toBe(false);
  });
});

describe('isValidUrlLike', () => {
  it('accepts http, https and root-relative paths', () => {
    expect(isValidUrlLike('https://photos.google.com/share/abc')).toBe(true);
    expect(isValidUrlLike('http://example.com')).toBe(true);
    expect(isValidUrlLike('/gallery/gallery-1.svg')).toBe(true);
  });

  it('rejects empty values, protocol-relative paths and other schemes', () => {
    expect(isValidUrlLike('')).toBe(false);
    expect(isValidUrlLike('//evil.example')).toBe(false);
    expect(isValidUrlLike('javascript:alert(1)')).toBe(false);
    expect(isValidUrlLike('photos.google.com')).toBe(false);
  });
});

describe('isValidImageSource', () => {
  it('accepts base64 raster data URLs and regular image URLs', () => {
    expect(isValidImageSource('data:image/png;base64,AAAA')).toBe(true);
    expect(isValidImageSource('data:image/jpeg;base64,AAAA')).toBe(true);
    expect(isValidImageSource('data:image/webp;base64,AAAA')).toBe(true);
    expect(isValidImageSource('https://cdn.example.com/foto.jpg')).toBe(true);
    expect(isValidImageSource('/gallery/gallery-1.svg')).toBe(true);
  });

  it('rejects svg data URLs, empty values and other schemes', () => {
    expect(isValidImageSource('data:image/svg+xml;base64,AAAA')).toBe(false);
    expect(isValidImageSource('')).toBe(false);
    expect(isValidImageSource('javascript:alert(1)')).toBe(false);
    expect(isValidImageSource('data:text/html;base64,AAAA')).toBe(false);
  });
});

describe('cover photos and optional fields', () => {
  it('accepts up to ten valid cover photos', () => {
    const config = structuredClone(seedInvitation);
    config.event.coverPhotos = Array.from({ length: MAX_COVER_PHOTOS }, (_, index) => ({
      src: `data:image/png;base64,AAAA${index}`,
      alt: `Foto ${index + 1}`,
    }));
    expect(validateInvitation(config)).toEqual({});
  });

  it('rejects too many cover photos and invalid photo sources', () => {
    const config = structuredClone(seedInvitation);
    config.event.coverPhotos = Array.from({ length: MAX_COVER_PHOTOS + 1 }, () => ({
      src: 'data:image/png;base64,AAAA',
      alt: 'Foto',
    }));
    expect(validateInvitation(config)['event.coverPhotos']).toBe(
      `Puedes subir hasta ${MAX_COVER_PHOTOS} fotos de portada.`,
    );

    config.event.coverPhotos = [
      { src: 'not-a-url', alt: 'Mala' },
      { src: '  ', alt: 'Vacía' },
    ];
    const errors = validateInvitation(config);
    expect(errors['event.coverPhotos.0.src']).toBe('La foto debe ser una imagen válida.');
    expect(errors['event.coverPhotos.1.src']).toBe('La foto es obligatoria.');
  });

  it('treats the venue address as optional', () => {
    const config = structuredClone(seedInvitation);
    config.venues[0].address = '';
    const errors = validateInvitation(config);
    expect(errors['venues.0.address']).toBeUndefined();
    expect(errors).toEqual({});
  });
});

describe('validateInvitation', () => {
  it('returns no errors for the seed invitation', () => {
    expect(validateInvitation(seedInvitation)).toEqual({});
  });

  it('requires core event fields', () => {
    const config = structuredClone(seedInvitation);
    config.event.kicker = ' ';
    config.event.honoreeName = '';
    config.event.motive = '';
    config.event.coverMessage = '';
    config.event.dateTime = '';
    const errors = validateInvitation(config);
    expect(errors['event.kicker']).toBeDefined();
    expect(errors['event.honoreeName']).toBeDefined();
    expect(errors['event.motive']).toBeDefined();
    expect(errors['event.coverMessage']).toBeDefined();
    expect(errors['event.dateTime']).toBeDefined();
  });

  it('rejects an end date that is not after the start date', () => {
    const config = structuredClone(seedInvitation);
    config.event.endDateTime = config.event.dateTime;
    expect(validateInvitation(config)['event.endDateTime']).toBeDefined();
  });

  it('validates an invalid album URL and palette color', () => {
    const config = structuredClone(seedInvitation);
    config.album = { url: 'not a url' };
    config.dressCode!.palette = ['#fff', 'gold'];
    const errors = validateInvitation(config);
    expect(errors['album.url']).toBeDefined();
    expect(errors['dressCode.palette.1']).toBeDefined();
    expect(errors['dressCode.palette.0']).toBeUndefined();
  });

  it('requires family, venue, itinerary and bank details when present', () => {
    const config = structuredClone(seedInvitation);
    config.family.padrinos = [{ role: '', name: '' }];
    config.venues[0].name = '';
    config.venues[0].mapQuery = '';
    config.itinerary[0].title = '';
    config.gifts.bank!.rows[0].value = '';
    const errors = validateInvitation(config);
    expect(errors['family.padrinos.0.name']).toBeDefined();
    expect(errors['venues.0.name']).toBeDefined();
    expect(errors['venues.0.mapQuery']).toBeDefined();
    expect(errors['itinerary.0.title']).toBeDefined();
    expect(errors['gifts.bank.rows.0.value']).toBeDefined();
  });
});

describe('structural guards', () => {
  it('accepts the seed as a structurally valid stored config', () => {
    expect(isStructurallyValid(seedInvitation)).toBe(true);
    expect(isValidStoredConfig(seedInvitation)).toBe(true);
  });

  it('rejects non-objects and broken shapes', () => {
    expect(isStructurallyValid(null)).toBe(false);
    expect(isStructurallyValid([])).toBe(false);
    expect(isStructurallyValid({})).toBe(false);
    expect(isStructurallyValid({ ...seedInvitation, venues: 'nope' })).toBe(false);
    expect(isStructurallyValid({ ...seedInvitation, theme: { preset: 'neon', tokens: {} } })).toBe(false);
  });

  it('rejects structurally valid data that fails content validation', () => {
    const broken = structuredClone(seedInvitation);
    broken.event.honoreeName = '';
    expect(isStructurallyValid(broken)).toBe(true);
    expect(isValidStoredConfig(broken)).toBe(false);
  });

  it('accepts the new design fields when valid and rejects unknown values', () => {
    expect(isStructurallyValid(seedInvitation)).toBe(true);

    const withDesign = structuredClone(seedInvitation);
    withDesign.theme.template = 'editorial';
    withDesign.theme.typography = 'moderna';
    withDesign.theme.paperTexture = 'glitter';
    withDesign.theme.envelope = 'sin-sobre';
    withDesign.event.eventType = 'boda';
    expect(isStructurallyValid(withDesign)).toBe(true);

    const badTemplate = structuredClone(seedInvitation);
    // @ts-expect-error invalid on purpose
    badTemplate.theme.template = 'neon';
    expect(isStructurallyValid(badTemplate)).toBe(false);

    const badTypography = structuredClone(seedInvitation);
    // @ts-expect-error invalid on purpose
    badTypography.theme.typography = 'comic';
    expect(isStructurallyValid(badTypography)).toBe(false);

    const badPaper = structuredClone(seedInvitation);
    // @ts-expect-error invalid on purpose
    badPaper.theme.paperTexture = 'marmol';
    expect(isStructurallyValid(badPaper)).toBe(false);

    const badEnvelope = structuredClone(seedInvitation);
    // @ts-expect-error invalid on purpose
    badEnvelope.theme.envelope = 'doble';
    expect(isStructurallyValid(badEnvelope)).toBe(false);

    const badEventType = structuredClone(seedInvitation);
    // @ts-expect-error invalid on purpose
    badEventType.event.eventType = 'fiesta';
    expect(isStructurallyValid(badEventType)).toBe(false);
  });

  it('rejects malformed cover photo lists', () => {
    const badPhoto = structuredClone(seedInvitation) as unknown as {
      event: { coverPhotos: unknown };
    };
    badPhoto.event.coverPhotos = [{ src: 'x', alt: 1 }];
    expect(isStructurallyValid(badPhoto)).toBe(false);

    const tooMany = structuredClone(seedInvitation) as unknown as {
      event: { coverPhotos: unknown };
    };
    tooMany.event.coverPhotos = Array.from({ length: MAX_COVER_PHOTOS + 1 }, () => ({
      src: 'data:image/png;base64,AAAA',
      alt: 'Foto',
    }));
    expect(isStructurallyValid(tooMany)).toBe(false);
  });
});
