import { describe, expect, it } from 'vitest';
import { seedInvitation } from '../../src/data/seed';
import {
  isHexColor,
  isStructurallyValid,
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
});
