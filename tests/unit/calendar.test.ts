import { describe, expect, it } from 'vitest';
import { buildGoogleCalendarUrl } from '../../src/lib/calendar';
import { seedInvitation } from '../../src/data/seed';
import type { InvitationConfig } from '../../src/types/invitation';

function makeConfig(overrides: Partial<InvitationConfig['event']> = {}): InvitationConfig {
  const config = structuredClone(seedInvitation);
  config.event.dateTime = '2027-04-17T19:00:00Z';
  config.event.endDateTime = '2027-04-17T22:30:00Z';
  config.event.motive = 'Mis 30 años';
  config.event.honoreeName = 'Valentina';
  config.venues = [
    {
      kind: 'recepcion',
      label: 'La recepción',
      name: 'Hacienda',
      address: 'Calle 1, CDMX',
      mapQuery: 'Hacienda, CDMX',
    },
  ];
  Object.assign(config.event, overrides);
  return config;
}

describe('buildGoogleCalendarUrl', () => {
  it('builds a TEMPLATE link with UTC dates, title, details and location', () => {
    const url = new URL(buildGoogleCalendarUrl(makeConfig()));
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(url.searchParams.get('action')).toBe('TEMPLATE');
    expect(url.searchParams.get('text')).toBe('Mis 30 años · Valentina');
    expect(url.searchParams.get('dates')).toBe('20270417T190000Z/20270417T223000Z');
    expect(url.searchParams.get('details')).toBe(seedInvitation.event.coverMessage);
    expect(url.searchParams.get('location')).toBe('Hacienda, Calle 1, CDMX');
  });

  it('defaults to a three-hour duration when no end date is provided', () => {
    const config = makeConfig();
    delete config.event.endDateTime;
    const url = new URL(buildGoogleCalendarUrl(config));
    expect(url.searchParams.get('dates')).toBe('20270417T190000Z/20270417T220000Z');
  });

  it('ignores an end date that is not after the start and falls back to three hours', () => {
    const url = new URL(buildGoogleCalendarUrl(makeConfig({ endDateTime: '2027-04-17T18:00:00Z' })));
    expect(url.searchParams.get('dates')).toBe('20270417T190000Z/20270417T220000Z');
  });

  it('handles an empty venue list', () => {
    const config = makeConfig();
    config.venues = [];
    const url = new URL(buildGoogleCalendarUrl(config));
    expect(url.searchParams.get('location')).toBe('');
  });
});
