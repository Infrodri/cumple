import { describe, expect, it } from 'vitest';
import { resolveErrorTarget } from '../../src/lib/errorFocus';

describe('resolveErrorTarget', () => {
  it('maps main builder fields', () => {
    expect(resolveErrorTarget('event.honoreeName')).toEqual({ testId: 'event-name', section: 'main' });
    expect(resolveErrorTarget('event.motive')).toEqual({ testId: 'event-motive', section: 'main' });
    expect(resolveErrorTarget('event.dateTime')).toEqual({ testId: 'event-date', section: 'main' });
    expect(resolveErrorTarget('event.coverMessage')).toEqual({ testId: 'event-cover-message', section: 'main' });
    expect(resolveErrorTarget('event.coverPhotos')).toEqual({ testId: 'cover-photo-uploader', section: 'main' });
    expect(resolveErrorTarget('event.coverPhotos.2.src')).toEqual({
      testId: 'cover-photo-uploader',
      section: 'main',
    });
    expect(resolveErrorTarget('venues.0.name')).toEqual({ testId: 'place-name', section: 'main' });
    expect(resolveErrorTarget('venues.0.address')).toEqual({
      testId: 'place-address',
      section: 'main',
      expandAddress: true,
    });
  });

  it('maps advanced sections and indexed items', () => {
    expect(resolveErrorTarget('event.kicker')).toEqual({ testId: 'event-kicker', section: 'advanced' });
    expect(resolveErrorTarget('event.dedication.label')).toEqual({
      testId: 'event-dedication-label',
      section: 'advanced',
    });
    expect(resolveErrorTarget('theme.tokens.bg')).toEqual({ testId: 'theme-token-bg', section: 'advanced' });
    expect(resolveErrorTarget('family.parents.1.role')).toEqual({
      testId: 'parent-1-role',
      section: 'advanced',
    });
    expect(resolveErrorTarget('family.padrinos.0.name')).toEqual({
      testId: 'padrino-0-name',
      section: 'advanced',
    });
    expect(resolveErrorTarget('venues.0.mapUrl')).toEqual({ testId: 'venue-0-mapUrl', section: 'advanced' });
    expect(resolveErrorTarget('venues.2.name')).toEqual({ testId: 'venue-2-name', section: 'advanced' });
    expect(resolveErrorTarget('itinerary.0.title')).toEqual({
      testId: 'itinerary-0-title',
      section: 'advanced',
    });
    expect(resolveErrorTarget('dressCode.text')).toEqual({ testId: 'dresscode-text', section: 'advanced' });
    expect(resolveErrorTarget('dressCode.palette.1')).toEqual({ testId: 'palette-1', section: 'advanced' });
    expect(resolveErrorTarget('gallery.0.alt')).toEqual({ testId: 'gallery-0-alt', section: 'advanced' });
    expect(resolveErrorTarget('rsvp.deadlineText')).toEqual({ testId: 'rsvp-deadline', section: 'advanced' });
    expect(resolveErrorTarget('gifts.table.url')).toEqual({ testId: 'gift-url', section: 'advanced' });
    expect(resolveErrorTarget('gifts.bank.rows.0.value')).toEqual({
      testId: 'bank-row-0-value',
      section: 'advanced',
    });
    expect(resolveErrorTarget('album.url')).toEqual({ testId: 'album-url', section: 'advanced' });
    expect(resolveErrorTarget('accessPass.code')).toEqual({ testId: 'pass-code', section: 'advanced' });
    expect(resolveErrorTarget('music.audioUrl')).toEqual({ testId: 'music-url', section: 'advanced' });
  });

  it('returns null for unknown paths', () => {
    expect(resolveErrorTarget('unknown.path')).toBeNull();
    expect(resolveErrorTarget('')).toBeNull();
  });
});
